import { ephemeralFrom, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { listChanges, openSandbox, peekSandbox } from "@/lib/sandbox/runtime";

/** GET /api/sandbox/changes?conversationId= — file cambiati rispetto alla base. */
export async function GET(req: Request) {
  const guard = await requireSandbox(new URL(req.url).searchParams.get("conversationId"), { ephemeral: ephemeralFrom(req) });
  if (!guard.ok) return guard.response;
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    if (state !== "running") return Response.json({ state, changes: [] });
    const sb = await openSandbox(guard.userId, guard.conversationId);
    return Response.json({ state, changes: await listChanges(sb) });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
