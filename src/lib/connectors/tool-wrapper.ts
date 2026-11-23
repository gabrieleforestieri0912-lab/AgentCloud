import { getValidAccessToken } from "./token";
import { getProvider } from "./providers";
import { ReauthRequired, RateLimited } from "./types";
import { writeAuditLog } from "./connections";

export type ToolResult =
  | { ok: true; accessToken: string; scopes: string[] }
  | { ok: false; code: "reauth_required" | "rate_limited" | "permission_denied" | "unknown"; message: string; retryAfterSeconds?: number };

const TIMEOUT_MS = 30_000;

export function markUntrusted(content: string): string {
  return `<untrusted_content source="connector">\n${content}\n</untrusted_content>`;
}

// Rate limit in-memory per utente+provider (best-effort; in prod usare Redis).
const buckets = new Map<string, { count: number; resetAt: number }>();
const LIMIT_PER_MIN = 30;

function checkRateLimit(userId: string, provider: string): RateLimited | null {
  const key = `${userId}:${provider}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + 60_000 });
    return null;
  }
  if (b.count >= LIMIT_PER_MIN) {
    return new RateLimited(provider, Math.ceil((b.resetAt - now) / 1000));
  }
  b.count++;
  return null;
}

/**
 * Wrapper per i tool dei connettori: risolve un token valido, applica rate
 * limit e converte gli errori in risposte tipizzate per il modello.
 */
export async function runWithConnector<T>(
  userId: string,
  providerId: string,
  toolName: string,
  refreshFn: (refreshToken: string) => Promise<{ accessToken: string; expiresAt: string; refreshToken?: string | null } | null>,
  fn: (accessToken: string) => Promise<T>,
): Promise<T | ToolResult> {
  const conn = await (await import("./connections")).getConnectorConnection(userId, providerId);
  if (conn && !conn.enabledForChat) {
    return { ok: false, code: "permission_denied", message: "Connettore disattivato per questa chat." };
  }
  const rl = checkRateLimit(userId, providerId);
  if (rl) {
    await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "rate_limited" });
    return { ok: false, code: "rate_limited", message: "Troppe richieste, riprova tra poco.", retryAfterSeconds: rl.retryAfterSeconds };
  }

  let token: string;
  try {
    const resolved = await getValidAccessToken(userId, providerId, refreshFn);
    token = resolved.accessToken;
  } catch (e) {
    if (e instanceof ReauthRequired) {
      await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "reauth_required" });
      return { ok: false, code: "reauth_required", message: `Connessione ${providerId} da ricollegare.` };
    }
    await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "error" });
    return { ok: false, code: "unknown", message: "Errore connettore." };
  }

  try {
    const result = await Promise.race([
      fn(token),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS),
      ),
    ]);
    await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "success" });
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/401|403|invalid/i.test(msg)) {
      await markNeedsReauthSafe(userId, providerId, msg);
      await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "permission_denied" });
      return { ok: false, code: "permission_denied", message: "Permessi insufficienti o token non valido." };
    }
    await writeAuditLog({ userId, provider: providerId, action: toolName, toolName, status: "error" });
    return { ok: false, code: "unknown", message: msg };
  }
}

async function markNeedsReauthSafe(userId: string, provider: string, err: string) {
  try {
    const { markNeedsReauth } = await import("./connections");
    await markNeedsReauth(userId, provider, err);
  } catch {
    // ignore
  }
}

export { getProvider };
