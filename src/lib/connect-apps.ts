import { createHash } from "node:crypto";
import { buildSignedUrlToken, verifySignedUrlToken } from "@/lib/integrations/state";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateApiKey, patDisplayPrefix, sha256Hex } from "@/lib/supabase/pat";

/**
 * Collegamento avviato da un'altra app di Vertex: l'utente acconsente su
 * `/connect/<app>` e l'app riceve una API key `ack_…` a suo nome, revocabile da /account.
 *
 * Il codice nell'URL è firmato, scade e vale per una sola app; serve anche il
 * `code_verifier` (PKCE S256) rimasto sul server dell'app. L'indirizzo di ritorno
 * è fisso: dalla richiesta arriva solo il nome dell'app, cercato in questo elenco.
 */
const APPS = {
  resumari: { name: "Resumari", url: process.env.RESUMARI_URL || "https://resumari.vercel.app" },
  semplycode: { name: "Semplycode", url: process.env.SEMPLYCODE_URL || "https://semplycode.vercel.app" },
  maxthenics: { name: "Maxthenics", url: process.env.MAXTHENICS_URL || "https://maxthenics.vercel.app" },
  curriculuxe: { name: "Curriculuxe", url: process.env.CURRICULUXE_URL || "https://curriculuxe.vercel.app" },
  captionboost: { name: "CaptionBoost", url: process.env.CAPTIONBOOST_URL || "https://captionboost.vercel.app" },
};
export type ConnectApp = keyof typeof APPS;

export const isConnectApp = (value: unknown): value is ConnectApp =>
  typeof value === "string" && Object.hasOwn(APPS, value);

export const connectAppName = (app: ConnectApp) => APPS[app].name;

const codePurpose = (app: ConnectApp) => `${app}-connect`;
/** Nome della chiave in /account: serve anche a sostituirla quando ci si ricollega. */
const keyName = (app: ConnectApp) => `${APPS[app].name} (connected app)`;
const ALL_APPS = Object.keys(APPS) as ConnectApp[];

export function isValidConnectRequest(state: unknown, challenge: unknown): boolean {
  return (
    typeof state === "string" && state.length > 0 && state.length <= 2000 &&
    typeof challenge === "string" && /^[A-Za-z0-9_-]{43}$/.test(challenge)
  );
}

export function connectCallback(app: ConnectApp, params: Record<string, string>): string {
  return `${APPS[app].url.replace(/\/$/, "")}/api/agentcloud/callback?${new URLSearchParams(params)}`;
}

export function createConnectCode(app: ConnectApp, userId: string, challenge: string): string {
  return buildSignedUrlToken(userId, codePurpose(app), { challenge });
}

/** App e utente che ha dato il consenso, o null se codice e verifier non combaciano. */
export function redeemConnectCode(code: string, verifier: string): { app: ConnectApp; userId: string } | null {
  const payload = verifySignedUrlToken(code);
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const app = ALL_APPS.find((a) => payload?.p === codePurpose(a));
  return app && payload?.x?.challenge === challenge ? { app, userId: payload.t } : null;
}

/** Crea la chiave per l'app e revoca quella precedente della stessa app. */
export async function issueConnectKey(
  app: ConnectApp,
  userId: string,
): Promise<{ key: string; email: string | null } | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data } = await admin.auth.admin.getUserById(userId);
  if (!data?.user) return null;
  const key = generateApiKey();
  const { data: created, error } = await admin
    .from("api_keys")
    .insert({
      user_id: userId,
      name: keyName(app),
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
    .eq("name", keyName(app))
    .neq("id", created.id)
    .is("revoked_at", null);
  return { key, email: data.user.email ?? null };
}

/** Revoca la chiave presentata, solo se è di un'app collegata. `false` se non esiste o è già revocata. */
export async function revokeConnectKey(key: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) throw new Error("db_unavailable");
  const { data, error } = await admin
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("key_hash", await sha256Hex(key))
    .in("name", ALL_APPS.map(keyName))
    .is("revoked_at", null)
    .select("id");
  if (error) throw new Error("store_failed");
  return Boolean(data?.length);
}
