import { ephemeralFrom, readJson, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { killCommand, openSandbox, peekSandbox } from "@/lib/sandbox/runtime";

/** POST /api/sandbox/kill { conversationId, commandId } — ferma un comando. */
export async function POST(req: Request) {
  const body = await readJson(req);
  const guard = await requireSandbox(body.conversationId, { ephemeral: ephemeralFrom(req, body) });
  if (!guard.ok) return guard.response;
  if (typeof body.commandId !== "string" || !/^[\w-]{1,128}$/.test(body.commandId)) {
    return Response.json({ error: "invalid commandId" }, { status: 400 });
  }
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    // Sandbox spenta: il comando è già finito, niente da riaccendere.
    if (state !== "running") return Response.json({ ok: true });
    const sb = await openSandbox(guard.userId, guard.conversationId);
    await killCommand(sb, body.commandId);
    return Response.json({ ok: true });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
