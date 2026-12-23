import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { requireSandbox, sandboxErrorResponse } from "@/lib/sandbox/guard";
import { joinParts, writePart } from "@/lib/sandbox/media";
import { MEDIA_MAX_BYTES, MEDIA_PART_BYTES, mediaType, uploadPath } from "@/lib/sandbox/media-types";
import { openSandbox } from "@/lib/sandbox/runtime";

export const maxDuration = 120;

/**
 * POST /api/sandbox/upload?conversationId=&id=&name=&size=&part= — un pezzo di
 * un video o audio (corpo binario, max 4 MB). Senza `part` unisce i pezzi e
 * restituisce `{ path }`.
 */
export async function POST(req: Request) {
  const params = new URL(req.url).searchParams;
  const guard = await requireSandbox(params.get("conversationId"));
  if (!guard.ok) return guard.response;

  const id = params.get("id") ?? "";
  const name = params.get("name") ?? "";
  const size = Number(params.get("size"));
  const parts = Math.ceil(size / MEDIA_PART_BYTES);
  const part = params.has("part") ? Number(params.get("part")) : null;
  if (
    !/^[a-z0-9]{8}$/.test(id) ||
    !mediaType(name) ||
    !Number.isInteger(size) || size < 1 || size > MEDIA_MAX_BYTES ||
    (part !== null && (!Number.isInteger(part) || part < 0 || part >= parts))
  ) {
    return Response.json({ error: "invalid upload" }, { status: 400 });
  }

  const rl = await rateLimit("sandbox-upload", guard.userId, { limit: 400, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!rl.allowed) return Response.json({ error: "rate", retryAfterSeconds: rl.retryAfterSeconds }, { status: 429 });

  try {
    if (part !== null) {
      const data = Buffer.from(await req.arrayBuffer());
      if (!data.length || data.length > MEDIA_PART_BYTES) return Response.json({ error: "invalid part" }, { status: 400 });
      await writePart(await openSandbox(guard.userId, guard.conversationId), id, part, data);
      return Response.json({ ok: true });
    }
    const path = uploadPath(name, id);
    const joined = await joinParts(await openSandbox(guard.userId, guard.conversationId), id, parts, size, path);
    return joined ? Response.json({ path }) : Response.json({ error: "incomplete" }, { status: 409 });
  } catch (e) {
    return sandboxErrorResponse(e);
  }
}
