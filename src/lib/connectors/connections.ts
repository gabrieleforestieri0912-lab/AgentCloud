import { createAdminClient } from "@/lib/supabase/admin";
import { encryptToken, decryptToken, currentKeyVersion } from "./crypto";
import type { ConnectorConnection, ConnectorStatus, TokenEnvelope } from "./types";

function admin() {
  return createAdminClient();
}

export type ConnectorRow = {
  id: string;
  user_id: string;
  tenant_id: string | null;
  provider: string;
  access_token: TokenEnvelope;
  refresh_token: TokenEnvelope | null;
  token_key_version: number;
  expires_at: string | null;
  scopes: string[] | null;
  status: ConnectorStatus;
  enabled_for_chat: boolean;
  last_refreshed_at: string | null;
  last_used_at: string | null;
  last_error: string | null;
  created_at: string | null;
  updated_at: string | null;
};

function rowToConnection(row: ConnectorRow): ConnectorConnection | null {
  const accessToken = decryptToken(row.access_token);
  if (!accessToken) return null;
  const refreshToken = row.refresh_token ? decryptToken(row.refresh_token) : null;
  return {
    id: row.id,
    userId: row.user_id,
    tenantId: row.tenant_id,
    provider: row.provider,
    accessToken,
    refreshToken,
    tokenKeyVersion: row.token_key_version,
    expiresAt: row.expires_at,
    scopes: row.scopes ?? [],
    status: row.status,
    enabledForChat: row.enabled_for_chat,
    lastRefreshedAt: row.last_refreshed_at,
    lastUsedAt: row.last_used_at,
    lastError: row.last_error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getConnectorConnection(
  userId: string,
  provider: string,
): Promise<ConnectorConnection | null> {
  const client = admin();
  if (!client) return null;
  const { data, error } = await client
    .from("connector_connections")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();
  if (error || !data) return null;
  return rowToConnection(data as ConnectorRow);
}

export async function upsertConnectorConnection(opts: {
  userId: string;
  tenantId?: string | null;
  provider: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string | null;
  scopes: string[];
}): Promise<void> {
  const client = admin();
  if (!client) throw new Error("Supabase admin client unavailable");
  const { error } = await client.from("connector_connections").upsert(
    {
      user_id: opts.userId,
      tenant_id: opts.tenantId ?? null,
      provider: opts.provider,
      access_token: encryptToken(opts.accessToken),
      refresh_token: opts.refreshToken ? encryptToken(opts.refreshToken) : null,
      token_key_version: currentKeyVersion(),
      expires_at: opts.expiresAt,
      scopes: opts.scopes,
      status: "active",
      enabled_for_chat: true,
      last_error: null,
    },
    { onConflict: "user_id,provider" },
  );
  if (error) throw new Error(`Failed to store connector connection: ${error.message}`);
}

export async function updateConnectorTokens(opts: {
  userId: string;
  provider: string;
  accessToken: string;
  expiresAt: string;
  refreshToken?: string | null;
}): Promise<void> {
  const client = admin();
  if (!client) return;
  const patch: Record<string, unknown> = {
    access_token: encryptToken(opts.accessToken),
    expires_at: opts.expiresAt,
    last_refreshed_at: new Date().toISOString(),
    status: "active",
    last_error: null,
  };
  if (opts.refreshToken) {
    patch.refresh_token = encryptToken(opts.refreshToken);
  }
  await client
    .from("connector_connections")
    .update(patch)
    .eq("user_id", opts.userId)
    .eq("provider", opts.provider);
}

export async function markNeedsReauth(
  userId: string,
  provider: string,
  lastError: string,
): Promise<void> {
  const client = admin();
  if (!client) return;
  await client
    .from("connector_connections")
    .update({ status: "needs_reauth", last_error: lastError })
    .eq("user_id", userId)
    .eq("provider", provider);
}

export async function deleteConnectorConnection(
  userId: string,
  provider: string,
): Promise<void> {
  const client = admin();
  if (!client) return;
  await client
    .from("connector_connections")
    .delete()
    .eq("user_id", userId)
    .eq("provider", provider);
}

export async function setConnectorEnabled(
  userId: string,
  provider: string,
  enabled: boolean,
): Promise<void> {
  const client = admin();
  if (!client) return;
  await client
    .from("connector_connections")
    .update({ enabled_for_chat: enabled })
    .eq("user_id", userId)
    .eq("provider", provider);
}

export async function listConnectorConnections(userId: string): Promise<ConnectorConnection[]> {
  const client = admin();
  if (!client) return [];
  const { data, error } = await client
    .from("connector_connections")
    .select("*")
    .eq("user_id", userId);
  if (error || !data) return [];
  return (data as ConnectorRow[])
    .map(rowToConnection)
    .filter((c): c is ConnectorConnection => c !== null);
}

export async function acquireConnectorLock(
  userId: string,
  provider: string,
  ttlSeconds = 30,
): Promise<boolean> {
  const client = admin();
  if (!client) return true; // fail-open in dev
  const now = new Date();
  const expires = new Date(now.getTime() + ttlSeconds * 1000).toISOString();
  // Prova a inserire; se esiste ed è scaduto, aggiorna; altrimenti conflitto.
  const { error } = await client.from("connector_locks").insert({
    user_id: userId,
    provider,
    locked_at: now.toISOString(),
    expires_at: expires,
  });
  if (!error) return true;
  // conflitto: prova a prendere il lock se scaduto
  const { data } = await client
    .from("connector_locks")
    .select("expires_at")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();
  if (data && new Date(data.expires_at).getTime() < now.getTime()) {
    const { error: upErr } = await client
      .from("connector_locks")
      .update({ locked_at: now.toISOString(), expires_at: expires })
      .eq("user_id", userId)
      .eq("provider", provider)
      .lt("expires_at", now.toISOString());
    return !upErr;
  }
  return false;
}

export async function releaseConnectorLock(userId: string, provider: string): Promise<void> {
  const client = admin();
  if (!client) return;
  await client
    .from("connector_locks")
    .delete()
    .eq("user_id", userId)
    .eq("provider", provider);
}
export async function writeAuditLog(opts: {
  userId: string;
  tenantId?: string | null;
  provider: string;
  action: string;
  toolName?: string | null;
  status: string;
}): Promise<void> {
  const client = admin();
  if (!client) return;
  await client.from("connector_audit_log").insert({
    user_id: opts.userId,
    tenant_id: opts.tenantId ?? null,
    provider: opts.provider,
    action: opts.action,
    tool_name: opts.toolName ?? null,
    status: opts.status,
  });
}
