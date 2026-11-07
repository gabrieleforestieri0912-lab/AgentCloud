// Shared encrypted token vault.
//
// I token OAuth non vivono mai in chiaro nel database: vengono cifrati in
// applicazione con AES-256-GCM (envelope jsonb { data, iv, tag }) prima
// dell'upsert in `oauth_connections`. La chiave è server-only
// (`OAUTH_TOKEN_ENCRYPTION_KEY`, con fallback su `TENANT_STORE_KEY`) e in
// produzione l'assenza della chiave è un errore fail-closed, non un default.
//
// La chiave logica è (tenant_id, agent_id, provider): un tenant non può
// leggere né sovrascrivere la connessione di un altro, e lo stesso provider
// può essere collegato in modo indipendente da agenti diversi.

import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OAuthConnection, OAuthTokenSet } from "./oauth";

export interface TokenVault {
  save(conn: OAuthConnection): Promise<void>;
  load(tenantId: string, agentId: string, provider: string): Promise<OAuthConnection | null>;
  revoke(tenantId: string, agentId: string, provider: string): Promise<void>;
}

const ALGO = "aes-256-gcm";

export type TokenEnvelope = {
  data: string;
  iv: string;
  tag: string;
};

function vaultKey(): Buffer {
  const raw =
    process.env.OAUTH_TOKEN_ENCRYPTION_KEY || process.env.TENANT_STORE_KEY;
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "OAUTH_TOKEN_ENCRYPTION_KEY (or TENANT_STORE_KEY) is not set",
      );
    }
    return crypto.createHash("sha256").update("dev-oauth-vault-key").digest();
  }
  return crypto.createHash("sha256").update(raw).digest();
}

/** Cifra un token. Non loggare mai l'input né l'output di questa funzione. */
export function encryptToken(plain: string): TokenEnvelope {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, vaultKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return {
    data: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
  };
}

/** Decifra un envelope. Ritorna null su envelope malformato o chiave errata. */
export function decryptToken(envelope: TokenEnvelope): string | null {
  try {
    const decipher = crypto.createDecipheriv(
      ALGO,
      vaultKey(),
      Buffer.from(envelope.iv, "base64"),
      { authTagLength: 16 },
    );
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(envelope.data, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

function isEnvelope(value: unknown): value is TokenEnvelope {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.data === "string" &&
    typeof v.iv === "string" &&
    typeof v.tag === "string"
  );
}

/** Vault in memoria per dev/test. NON persistente e NON cifrato a riposo. */
export class InMemoryTokenVault implements TokenVault {
  private store = new Map<string, OAuthConnection>();
  private key(tenantId: string, agentId: string, provider: string) {
    return `${tenantId}|${agentId}|${provider}`;
  }
  async save(conn: OAuthConnection) {
    this.store.set(this.key(conn.tenantId, conn.agentId, conn.provider), conn);
  }
  async load(tenantId: string, agentId: string, provider: string) {
    return this.store.get(this.key(tenantId, agentId, provider)) ?? null;
  }
  async revoke(tenantId: string, agentId: string, provider: string) {
    this.store.delete(this.key(tenantId, agentId, provider));
  }
}

type OAuthConnectionRow = {
  tenant_id: string;
  agent_id: string;
  provider: string;
  access_token: unknown;
  refresh_token: unknown | null;
  scopes: string[] | null;
  expires_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

/**
 * Vault di produzione su Supabase. Scritture/letture passano dal client
 * service-role (RLS attiva comunque in lettura per il client utente), ma il
 * filtro tenant+agent+provider è sempre esplicito: nessuna query "load by id".
 */
export class SupabaseTokenVault implements TokenVault {
  constructor(private readonly db: SupabaseClient) {}

  async save(conn: OAuthConnection): Promise<void> {
    const { error } = await this.db.from("oauth_connections").upsert(
      {
        tenant_id: conn.tenantId,
        agent_id: conn.agentId,
        provider: conn.provider,
        access_token: encryptToken(conn.tokens.accessToken),
        refresh_token: conn.tokens.refreshToken
          ? encryptToken(conn.tokens.refreshToken)
          : null,
        scopes: conn.tokens.scopes,
        expires_at: Number.isFinite(conn.tokens.expiresAt)
          ? new Date(conn.tokens.expiresAt).toISOString()
          : null,
        created_at: conn.createdAt,
        updated_at: conn.updatedAt,
      },
      { onConflict: "tenant_id,agent_id,provider" },
    );
    if (error) {
      // Solo il messaggio del DB: nessun token nell'errore.
      throw new Error(`token vault save failed: ${error.message}`);
    }
  }

  async load(
    tenantId: string,
    agentId: string,
    provider: string,
  ): Promise<OAuthConnection | null> {
    const { data, error } = await this.db
      .from("oauth_connections")
      .select(
        "tenant_id, agent_id, provider, access_token, refresh_token, scopes, expires_at, created_at, updated_at",
      )
      .eq("tenant_id", tenantId)
      .eq("agent_id", agentId)
      .eq("provider", provider)
      .maybeSingle();
    if (error || !data) return null;

    const row = data as OAuthConnectionRow;
    if (!isEnvelope(row.access_token)) return null;
    const accessToken = decryptToken(row.access_token);
    if (!accessToken) return null;
    const refreshToken = isEnvelope(row.refresh_token)
      ? decryptToken(row.refresh_token) ?? undefined
      : undefined;
    const expiresAt = row.expires_at
      ? new Date(row.expires_at).getTime()
      : Date.now();

    return {
      tenantId: row.tenant_id,
      agentId: row.agent_id,
      provider: row.provider,
      tokens: {
        accessToken,
        refreshToken,
        expiresAt,
        scopes: row.scopes ?? [],
      },
      createdAt: row.created_at ?? new Date().toISOString(),
      updatedAt: row.updated_at ?? new Date().toISOString(),
    };
  }

  async revoke(
    tenantId: string,
    agentId: string,
    provider: string,
  ): Promise<void> {
    const { error } = await this.db
      .from("oauth_connections")
      .delete()
      .eq("tenant_id", tenantId)
      .eq("agent_id", agentId)
      .eq("provider", provider);
    if (error) {
      throw new Error(`token vault revoke failed: ${error.message}`);
    }
  }
}

let fallbackVault: InMemoryTokenVault | null = null;

/**
 * Vault predefinito: Supabase quando il service role è configurato, altrimenti
 * un vault in memoria per sviluppo locale. Mai un token in chiaro nel DB.
 */
export function getTokenVault(): TokenVault {
  const db = createAdminClient();
  if (db) return new SupabaseTokenVault(db);
  fallbackVault ??= new InMemoryTokenVault();
  return fallbackVault;
}

/** Helper: costruisce una connessione con timestamp coerenti. */
export function buildConnection(params: {
  tenantId: string;
  agentId: string;
  provider: string;
  tokens: OAuthTokenSet;
  existing?: OAuthConnection | null;
}): OAuthConnection {
  const now = new Date().toISOString();
  return {
    tenantId: params.tenantId,
    agentId: params.agentId,
    provider: params.provider,
    tokens: params.tokens,
    createdAt: params.existing?.createdAt ?? now,
    updatedAt: now,
  };
}
