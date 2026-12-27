import { createHash } from "node:crypto";
import { buildSignedUrlToken, verifySignedUrlToken } from "@/lib/integrations/state";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateApiKey, patDisplayPrefix, sha256Hex } from "@/lib/supabase/pat";

/**
 * Collegamento avviato da Resumari: l'utente acconsente su `/connect/resumari` e
 * Resumari riceve una API key `ack_…` a suo nome, revocabile da /account.
 *
 * Il codice nell'URL è firmato e scade; vale solo insieme al `code_verifier` (PKCE
 * S256) rimasto sul server di Resumari. L'indirizzo di ritorno è fisso: non si
 * legge mai dalla richiesta.
 */
const RESUMARI_URL = (process.env.RESUMARI_URL || "https://resumari.vercel.app").replace(/\/$/, "");
const CODE_PURPOSE = "resumari-connect";
/** Nome della chiave in /account: serve anche a sostituirla quando ci si ricollega. */
export const RESUMARI_KEY_NAME = "Resumari (connected app)";

export function isValidConnectRequest(state: unknown, challenge: unknown): boolean {
  return (
    typeof state === "string" && state.length > 0 && state.length <= 2000 &&
    typeof challenge === "string" && /^[A-Za-z0-9_-]{43}$/.test(challenge)
  );
}

export function resumariCallback(params: Record<string, string>): string {
  return `${RESUMARI_URL}/api/agentcloud/callback?${new URLSearchParams(params)}`;
}

export function createConnectCode(userId: string, challenge: string): string {
  return buildSignedUrlToken(userId, CODE_PURPOSE, { challenge });
}

/** Id dell'utente che ha dato il consenso, o null se codice e verifier non combaciano. */
export function redeemConnectCode(code: string, verifier: string): string | null {
  const payload = verifySignedUrlToken(code);
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return payload?.p === CODE_PURPOSE && payload.x?.challenge === challenge ? payload.t : null;
}

/** Crea la chiave per Resumari e revoca quella precedente. */
export async function issueResumariKey(userId: string): Promise<{ key: string; email: string | null } | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data } = await admin.auth.admin.getUserById(userId);
  if (!data?.user) return null;
  const key = generateApiKey();
  const { data: created, error } = await admin
    .from("api_keys")
    .insert({
      user_id: userId,
      name: RESUMARI_KEY_NAME,
      key_hash: await sha256Hex(key),
      prefix: patDisplayPrefix(key),
      agent_slug: null,
    })
    .select("id")
    .single();
  if (error || !created) return null;
  await admin
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("name", RESUMARI_KEY_NAME)
    .neq("id", created.id)
    .is("revoked_at", null);
  return { key, email: data.user.email ?? null };
}

/** Revoca la chiave presentata, solo se è quella di Resumari. `false` se non esiste o è già revocata. */
export async function revokeResumariKey(key: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) throw new Error("db_unavailable");
  const { data, error } = await admin
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("key_hash", await sha256Hex(key))
    .eq("name", RESUMARI_KEY_NAME)
    .is("revoked_at", null)
    .select("id");
  if (error) throw new Error("store_failed");
  return Boolean(data?.length);
}
