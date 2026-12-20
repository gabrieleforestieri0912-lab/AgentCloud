import { ephemeralFrom, requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { checkCommands, openSandbox, peekSandbox } from "@/lib/sandbox/runtime";

/**
 * GET /api/sandbox/commands?conversationId=&ids=a,b — stato dei comandi
 * lanciati in background: ancora accesi, finiti (con exit code) o persi.
 * Non riaccende mai la sandbox: se è spenta, i suoi processi non ci sono più.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const guard = await requireSandbox(params.get("conversationId"), { ephemeral: ephemeralFrom(req) });
  if (!guard.ok) return guard.response;
  const ids = (params.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[\w-]{1,128}$/.test(s))
    .slice(0, 20);
  if (ids.length === 0) return Response.json({ commands: [] });
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    if (state !== "running") {
      return Response.json({ commands: ids.map((id) => ({ id, status: "interrupted", exitCode: null })) });
    }
    const sb = await openSandbox(guard.userId, guard.conversationId);
    return Response.json({ commands: await checkCommands(sb, ids) });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
