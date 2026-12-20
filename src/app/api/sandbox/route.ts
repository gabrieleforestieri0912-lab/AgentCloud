import { ephemeralFrom, readJson, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { deleteSandbox } from "@/lib/sandbox/runtime";

/** DELETE /api/sandbox — elimina sandbox e snapshot (chat cancellata). */
export async function DELETE(req: Request) {
  const body = await readJson(req);
  const guard = await requireSandbox(body.conversationId ?? new URL(req.url).searchParams.get("conversationId"), { ephemeral: ephemeralFrom(req, body) });
  if (!guard.ok) return guard.response;
  try {
    await deleteSandbox(guard.userId, guard.conversationId);
    return Response.json({ ok: true });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
