import { Readable } from "node:stream";

import { requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { openMedia } from "@/lib/sandbox/media";
import { openSandbox, peekSandbox } from "@/lib/sandbox/runtime";

export const maxDuration = 300;

/**
 * GET /api/sandbox/media?conversationId=&path= — un video della chat, dal
 * proprietario. Una sandbox spenta viene riaccesa; una scaduta è `gone`.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const guard = await requireSandbox(params.get("conversationId"));
  if (!guard.ok) return guard.response;
  const gone = () => Response.json({ error: "gone" }, { status: 404 });
  try {
    const { state } = await peekSandbox(guard.userId, guard.conversationId);
    if (state === "none") return gone();
    const media = await openMedia(await openSandbox(guard.userId, guard.conversationId), params.get("path") ?? "");
    if (!media) return gone();
    return new Response(Readable.toWeb(media.stream as Readable) as ReadableStream, {
      headers: {
        "Content-Type": media.type,
        "Content-Length": String(media.size),
        "Content-Disposition": `inline; filename="${media.name}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
