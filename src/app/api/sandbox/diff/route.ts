import { ephemeralFrom, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { fileDiff, openSandbox, peekSandbox } from "@/lib/sandbox/runtime";

/** GET /api/sandbox/diff?conversationId=&path= — diff unificato di un file. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const guard = await requireSandbox(params.get("conversationId"), { ephemeral: ephemeralFrom(req) });
  if (!guard.ok) return guard.response;
  const path = params.get("path");
  if (!path) return Response.json({ error: "missing path" }, { status: 400 });
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    if (state !== "running") return Response.json({ state }, { status: 409 });
    const sb = await openSandbox(guard.userId, guard.conversationId);
    return Response.json({ diff: await fileDiff(sb, path) });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
