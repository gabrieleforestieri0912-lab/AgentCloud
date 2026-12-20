import { sandboxEnabled } from "@/lib/sandbox/access";
import { ephemeralFrom, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { peekSandbox } from "@/lib/sandbox/runtime";

/**
 * GET /api/sandbox/status?conversationId= — se la sandbox è disponibile per
 * l'utente e in che stato è. Non la accende mai.
 */
export async function GET(req: Request) {
  if (!sandboxEnabled()) return Response.json({ enabled: false, allowed: false, state: "none", expiresAt: null });
  const guard = await requireSandbox(new URL(req.url).searchParams.get("conversationId"), { ephemeral: ephemeralFrom(req) });
  if (!guard.ok) {
    if (guard.reason) return Response.json({ enabled: true, allowed: false, reason: guard.reason, state: "none", expiresAt: null });
    return guard.response;
  }
  try {
    const peek = await peekSandbox(guard.userId, guard.conversationId);
    return Response.json({ enabled: true, allowed: true, ...peek });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
