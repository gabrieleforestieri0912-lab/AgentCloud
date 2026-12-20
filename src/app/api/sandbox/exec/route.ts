import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { ephemeralFrom, readJson, requireSandbox } from "@/lib/sandbox/guard";
import { SandboxBusyError, SandboxLimitError, openSandbox, runCommand } from "@/lib/sandbox/runtime";

export const maxDuration = 300;

/**
 * POST /api/sandbox/exec { conversationId, command, background? } — comando
 * scritto dall'utente nel pannello Terminale. Risponde in SSE con gli stessi
 * eventi della chat (`sandbox_command`, `sandbox_output`), poi `done`.
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  const guard = await requireSandbox(body.conversationId, { ephemeral: ephemeralFrom(req, body) });
  if (!guard.ok) return guard.response;
  const command = typeof body.command === "string" ? body.command.trim() : "";
  if (!command || command.length > 8_000) return Response.json({ error: "invalid command" }, { status: 400 });

  const rl = await rateLimit("sandbox-exec", guard.userId, { limit: 30, windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS });
  if (!rl.allowed) return Response.json({ error: "rate", retryAfterSeconds: rl.retryAfterSeconds }, { status: 429 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {
          // client andato via
        }
      };
      try {
        const sb = await openSandbox(guard.userId, guard.conversationId);
        await runCommand(sb, command, { origin: "user", background: body.background === true, signal: req.signal, emit: send });
      } catch (e) {
        const code = e instanceof SandboxBusyError ? "busy" : e instanceof SandboxLimitError ? "limit" : "failed";
        if (code === "failed") console.error("[sandbox exec]", e);
        send({ type: "error", code });
      }
      send({ type: "done" });
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" },
  });
}
