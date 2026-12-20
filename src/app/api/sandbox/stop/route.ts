import { ephemeralFrom, readJson, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { stopSandbox } from "@/lib/sandbox/runtime";

/** POST /api/sandbox/stop { conversationId } — spegne (i file restano nello snapshot). */
export async function POST(req: Request) {
  const body = await readJson(req);
  const guard = await requireSandbox(body.conversationId, { ephemeral: ephemeralFrom(req, body) });
  if (!guard.ok) return guard.response;
  try {
    await stopSandbox(guard.userId, guard.conversationId);
    return Response.json({ ok: true });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
