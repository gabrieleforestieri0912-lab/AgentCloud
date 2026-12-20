import { ephemeralFrom, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { listFiles, openSandbox, peekSandbox, readTextFile } from "@/lib/sandbox/runtime";

/**
 * GET /api/sandbox/files?conversationId=&path= — contenuto di una cartella;
 * con `&file=` il contenuto di un file (max 200 KB). Solo a sandbox accesa.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const guard = await requireSandbox(params.get("conversationId"), { ephemeral: ephemeralFrom(req) });
  if (!guard.ok) return guard.response;
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    if (state !== "running") return Response.json({ state }, { status: 409 });
    const sb = await openSandbox(guard.userId, guard.conversationId);
    const file = params.get("file");
    if (file) return Response.json(await readTextFile(sb, file));
    return Response.json({ entries: await listFiles(sb, params.get("path") ?? ".") });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
