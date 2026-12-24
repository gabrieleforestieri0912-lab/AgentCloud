import { createAdminClient } from "@/lib/supabase/admin";
import { decryptToken } from "@/lib/integrations/encryption";
import { upsertTenantIntegration } from "@/lib/integrations/store";
import type { VpsTarget } from "./ssh";

/** Una VPS per account: riga `vps` di `tenant_integrations`, segreto cifrato in access_token. */
const PROVIDER = "vps";

export async function saveVps(userId: string, target: VpsTarget & { fingerprint: string }): Promise<void> {
  const { host, port, username, auth, secret, fingerprint } = target;
  await upsertTenantIntegration({
    tenantId: userId,
    provider: PROVIDER,
    tokens: { accessToken: secret, externalAccountId: `${username}@${host}`, metadata: { host, port, username, auth, fingerprint } },
  });
}

export async function getVps(userId: string): Promise<VpsTarget | null> {
  const db = createAdminClient();
  if (!db) return null;
  const { data } = await db
    .from("tenant_integrations")
    .select("access_token, metadata")
    .eq("tenant_id", userId)
    .eq("provider", PROVIDER)
    .eq("status", "connected")
    .maybeSingle();
  const row = data as { access_token: string | null; metadata: Omit<VpsTarget, "secret"> } | null;
  const secret = row?.access_token ? decryptToken(row.access_token) : null;
  // Senza impronta salvata il server non sarebbe riconoscibile: va ricollegato.
  return row && secret && row.metadata?.fingerprint ? { ...row.metadata, secret } : null;
}

export async function deleteVps(userId: string): Promise<void> {
  const db = createAdminClient();
  if (!db) throw new Error("Supabase admin unavailable");
  const { error } = await db.from("tenant_integrations").delete().eq("tenant_id", userId).eq("provider", PROVIDER);
  if (error) throw new Error(error.message);
}
