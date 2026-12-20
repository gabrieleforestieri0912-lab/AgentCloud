import { resolveIsAdmin } from "@/lib/admin-access";
import { getSessionUser } from "@/lib/supabase/server";
import { sandboxAccess, sandboxEnabled, type SandboxDenyReason } from "./access";
import { isValidConversationId } from "./naming";
import { SandboxBusyError, SandboxLimitError } from "./runtime";
import { SandboxPathError } from "./paths";
import { hasActiveSubscription } from "./subscription";

/**
 * Controllo comune degli endpoint `/api/sandbox/*`: funzione accesa, utente
 * dalla sessione (mai dal body), abbonato attivo o admin, id valido.
 */

export type SandboxGuard =
  | { ok: true; userId: string; conversationId: string }
  | { ok: false; response: Response; reason?: SandboxDenyReason };

export type SandboxRequestOptions = { ephemeral?: boolean };

/** `ephemeral` dal body (`true`) o dalla query (`ephemeral=1`): chat Ghost. */
export function ephemeralFrom(req: Request, body?: Record<string, unknown>): boolean {
  return body?.ephemeral === true || new URL(req.url).searchParams.get("ephemeral") === "1";
}

export async function sandboxAccessFor(opts: SandboxRequestOptions = {}): Promise<
  { allowed: true; userId: string } | { allowed: false; reason: SandboxDenyReason }
> {
  const enabled = sandboxEnabled();
  const user = enabled ? await getSessionUser() : null;
  const [isAdmin, activeSubscription] = user
    ? await Promise.all([resolveIsAdmin(user), hasActiveSubscription(user.id)])
    : [false, false];
  const access = sandboxAccess({ enabled, userId: user?.id ?? null, ephemeral: opts.ephemeral === true, demo: false, isAdmin, activeSubscription });
  return access.allowed && user ? { allowed: true, userId: user.id } : { allowed: false, reason: access.allowed ? "anonymous" : access.reason };
}

export async function requireSandbox(conversationId: unknown, opts: SandboxRequestOptions = {}): Promise<SandboxGuard> {
  const access = await sandboxAccessFor(opts);
  if (!access.allowed) {
    const status = access.reason === "disabled" ? 404 : access.reason === "anonymous" ? 401 : 403;
    return { ok: false, reason: access.reason, response: Response.json({ error: access.reason, reason: access.reason }, { status }) };
  }
  if (!isValidConversationId(conversationId)) {
    return { ok: false, response: Response.json({ error: "invalid conversationId" }, { status: 400 }) };
  }
  return { ok: true, userId: access.userId, conversationId };
}

/** Errori della sandbox → risposta JSON con un codice che la UI sa tradurre. */
export function sandboxErrorResponse(e: unknown): Response {
  if (e instanceof SandboxPathError) return Response.json({ error: "path", message: e.message }, { status: 400 });
  if (e instanceof SandboxBusyError) return Response.json({ error: "busy" }, { status: 503 });
  if (e instanceof SandboxLimitError) {
    return Response.json({ error: "limit", retryAfterSeconds: e.retryAfterSeconds }, { status: 429 });
  }
  console.error("[sandbox]", e);
  return Response.json({ error: "failed" }, { status: 500 });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
