// OAuth service: unisce vault cifrato e flow del provider.
//
// Regole:
//  - i token non escono mai da questo modulo verso il client;
//  - il refresh è automatico e trasparente quando il token è scaduto (o sta
//    per scadere), e la connessione aggiornata viene riscritta nel vault;
//  - la revoca prova prima il provider (best-effort) e poi elimina la riga:
//    se il provider non risponde, la connessione locale sparisce comunque.

import {
  getOAuthFlow,
  isExpired,
  type OAuthConnection,
  type OAuthTokenSet,
} from "./oauth";
import { buildConnection, getTokenVault, type TokenVault } from "./token-vault";

export interface OAuthServiceDeps {
  vault?: TokenVault;
  flowFor?: (provider: string) => ReturnType<typeof getOAuthFlow>;
}

function deps(overrides?: OAuthServiceDeps) {
  return {
    vault: overrides?.vault ?? getTokenVault(),
    flowFor: overrides?.flowFor ?? getOAuthFlow,
  };
}

export async function loadConnection(
  tenantId: string,
  agentId: string,
  provider: string,
  overrides?: OAuthServiceDeps,
): Promise<OAuthConnection | null> {
  return deps(overrides).vault.load(tenantId, agentId, provider);
}

/**
 * Carica la connessione e, se il token è scaduto, lo rinfresca e risalva.
 * Ritorna null sia quando la connessione non esiste sia quando il refresh
 * fallisce: chi chiama deve trattare entrambi come "non collegato".
 */
export async function getFreshConnection(
  tenantId: string,
  agentId: string,
  provider: string,
  overrides?: OAuthServiceDeps,
): Promise<OAuthConnection | null> {
  const { vault, flowFor } = deps(overrides);
  const conn = await vault.load(tenantId, agentId, provider);
  if (!conn) return null;
  if (!isExpired(conn.tokens)) return conn;
  if (!conn.tokens.refreshToken) return null;

  const flow = flowFor(provider);
  if (!flow) return null;

  let refreshed: OAuthTokenSet;
  try {
    refreshed = await flow.refresh({ refreshToken: conn.tokens.refreshToken });
  } catch {
    // Nessun dettaglio del provider in errore: può contenere il token.
    return null;
  }

  const updated = buildConnection({
    tenantId,
    agentId,
    provider,
    tokens: {
      ...refreshed,
      // Google può non restituire il refresh token a ogni refresh.
      refreshToken: refreshed.refreshToken ?? conn.tokens.refreshToken,
      scopes:
        refreshed.scopes.length > 0 ? refreshed.scopes : conn.tokens.scopes,
    },
    existing: conn,
  });
  await vault.save(updated);
  return updated;
}

/** Salva una connessione appena autorizzata, preservando createdAt. */
export async function storeConnection(
  params: {
    tenantId: string;
    agentId: string;
    provider: string;
    tokens: OAuthTokenSet;
  },
  overrides?: OAuthServiceDeps,
): Promise<OAuthConnection> {
  const { vault } = deps(overrides);
  const existing = await vault.load(
    params.tenantId,
    params.agentId,
    params.provider,
  );
  const conn = buildConnection({ ...params, existing });
  await vault.save(conn);
  return conn;
}

/** Revoca locale + provider. Ritorna false se non c'era nulla da revocare. */
export async function disconnectConnection(
  tenantId: string,
  agentId: string,
  provider: string,
  overrides?: OAuthServiceDeps,
): Promise<boolean> {
  const { vault, flowFor } = deps(overrides);
  const conn = await vault.load(tenantId, agentId, provider);
  if (!conn) return false;

  const flow = flowFor(provider);
  if (flow?.revoke) {
    const token = conn.tokens.refreshToken || conn.tokens.accessToken;
    await flow.revoke({
      token,
      tokenTypeHint: conn.tokens.refreshToken ? "refresh_token" : "access_token",
    });
  }
  await vault.revoke(tenantId, agentId, provider);
  return true;
}

/** Stato pubblico di una connessione: mai i token. */
export type OAuthConnectionStatus = {
  connected: boolean;
  provider: string;
  scopes: string[];
  expiresAt: string | null;
  updatedAt: string | null;
};

export function connectionStatus(
  provider: string,
  conn: OAuthConnection | null,
): OAuthConnectionStatus {
  return {
    connected: Boolean(conn),
    provider,
    scopes: conn?.tokens.scopes ?? [],
    expiresAt: conn ? new Date(conn.tokens.expiresAt).toISOString() : null,
    updatedAt: conn?.updatedAt ?? null,
  };
}
