/**
 * Strumento `image_create`: crea un'immagine da una descrizione o ne modifica
 * una (foto allegate o immagini già consegnate). Il modello gira su Vercel AI
 * Gateway, pagato dal conto Vercel; il file resta nella sandbox della chat.
 */

import { createHash } from "node:crypto";

import { getVercelOidcToken } from "@vercel/oidc";
import type { Sandbox } from "@vercel/sandbox";

import { recordUsage } from "@/lib/billing/usage-tracking";
import { TOKENS_PER_CREDIT } from "@/lib/billing/plan-change";
import type { LLMTool } from "@/lib/llm";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { imageType, slugify } from "@/lib/sandbox/media-types";
import { resolveWorkspacePath, workspaceRelative } from "@/lib/sandbox/paths";
import { imageFileEvent } from "@/lib/video/artifact";

const GATEWAY = "https://ai-gateway.vercel.sh/v1/images";
const MODEL = "openai/gpt-image-2";
/** Un'immagine di qualità media costa pochi centesimi: qui è coperta con margine. */
export const IMAGE_CREDITS = 20;
const DAILY_IMAGES = 50;
const MAX_SOURCES = 4;
const SIZES: Record<string, string> = { square: "1024x1024", portrait: "1024x1536", landscape: "1536x1024" };

export const IMAGE_TOOL: LLMTool = {
  name: "image_create",
  description:
    "Create an image from a description, or edit existing ones, and deliver it in the chat as an image file: product photos, ads, social posts, banners, logos, backgrounds, retouching. For an edit list the images in `sources`. One call makes one image.",
  input_schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "Short title in the user's language." },
      prompt: {
        type: "string",
        description: "Complete description: subject, style, light, background, composition, and the exact text to write in quotes, if any. For an edit say what changes and what must stay the same.",
      },
      format: { type: "string", enum: Object.keys(SIZES), description: "square for posts and products, portrait for stories, landscape for banners." },
      sources: {
        type: "array",
        items: { type: "string" },
        description: `Up to ${MAX_SOURCES} images to edit or combine: "photo-1", "photo-2"… for the photos attached in the chat, in order, or the path of a delivered image, e.g. "uploads/summer-sale-1a2b3c4d.png".`,
      },
    },
    required: ["title", "prompt", "format"],
  },
};

export const IMAGE_CONTEXT = [
  "[Images]",
  `You can create and edit real images with image_create. When the user asks for an image, a logo, a banner, an ad visual or a photo edit, make it; do not answer with only a prompt or tell them to use another app. Each image uses ${IMAGE_CREDITS} credits: make one, then offer variations.`,
  'Never make images that pass off an invented person or result as real (fake reviews, fake before/after), copy another brand\'s logo, or sexualize or degrade a real person. A file block of type "image" is a delivered image: only image_create and browser_screenshot create it, never write it yourself. After delivering, write one or two sentences.',
].join("\n");

function extension(data: Buffer): string | null {
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  return data.subarray(0, 4).toString("latin1") === "RIFF" && data.subarray(8, 12).toString("latin1") === "WEBP" ? "webp" : null;
}

/** Salva l'immagine nella sandbox della chat e prepara l'evento che la mostra. */
export async function deliverImage(sb: Sandbox, chat: string, title: string, data: Buffer) {
  const ext = extension(data);
  if (!ext) throw new Error("Unknown image format");
  const id = createHash("sha256").update(data).digest("hex").slice(0, 8);
  // In uploads/: così gli strumenti video la possono usare.
  const path = `uploads/${slugify(title) || "image"}-${id}.${ext}`;
  await sb.writeFiles([{ path: resolveWorkspacePath(path), content: data }]);
  return imageFileEvent({ chat, path, bytes: data.length }, title);
}

export type ImageContext = {
  sb: Sandbox;
  conversationId: string;
  photos: { name: string; data: Buffer }[];
  emit: (event: ReturnType<typeof imageFileEvent>) => void;
  signal?: AbortSignal;
  timeoutMs: number;
  userId: string;
  agentSlug: string;
};

export async function createImage(input: Record<string, unknown>, ctx: ImageContext): Promise<{ content: string }> {
  const prompt = typeof input.prompt === "string" ? input.prompt.trim().slice(0, 4000) : "";
  if (!prompt) return { content: "Error: the prompt is missing." };
  const title = (typeof input.title === "string" && input.title.trim().slice(0, 80)) || "Image";
  const size = SIZES[String(input.format)] ?? SIZES.square;

  const names = Array.isArray(input.sources) ? input.sources.map(String) : [];
  if (names.length > MAX_SOURCES) return { content: `Error: at most ${MAX_SOURCES} source images.` };
  const sources: { name: string; data: Buffer }[] = [];
  for (const name of names) {
    const attached = name.match(/^photo-(\d+)$/);
    const path = attached ? "" : workspaceRelative(resolveWorkspacePath(name));
    const data = attached
      ? ctx.photos[Number(attached[1]) - 1]?.data
      : path.startsWith("uploads/") && imageType(path)
        ? await ctx.sb.readFileToBuffer({ path: resolveWorkspacePath(path) })
        : null;
    if (!data) {
      return { content: `Error: the image "${name}" was not found (photos attached now: ${ctx.photos.length}). Ask the user to attach it again.` };
    }
    sources.push({ name: attached ? ctx.photos[Number(attached[1]) - 1].name : path, data });
  }

  const limit = await rateLimit("image-create", ctx.userId, { limit: DAILY_IMAGES, windowMs: 24 * RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!limit.allowed) return { content: "Error: the user reached today's image limit. Tell them it resets within 24 hours." };

  const fields = { model: MODEL, prompt, size, quality: "medium" };
  let body: BodyInit = JSON.stringify(fields);
  if (sources.length) {
    body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.append(key, value);
    for (const s of sources) {
      const file = new Blob([new Uint8Array(s.data)], { type: imageType(s.name) ?? "image/jpeg" });
      body.append(sources.length > 1 ? "image[]" : "image", file, s.name.split("/").pop());
    }
  }
  const signals = [AbortSignal.timeout(ctx.timeoutMs), ...(ctx.signal ? [ctx.signal] : [])];
  let res: Response;
  try {
    res = await fetch(`${GATEWAY}/${sources.length ? "edits" : "generations"}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken())}`,
        ...(sources.length ? {} : { "Content-Type": "application/json" }),
      },
      body,
      signal: AbortSignal.any(signals),
    });
  } catch (e) {
    console.error("[image]", e);
    return { content: "Error: the image service did not answer in time. Tell the user to try again in a minute." };
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    console.error("[image]", res.status, detail);
    return {
      content:
        res.status === 400
          ? `Error: the request was refused. Change the prompt or explain why to the user.\n${detail}`
          : "Error: the image service is not available right now. Tell the user no image was created and no credits were used for it.",
    };
  }
  const { data } = (await res.json()) as { data?: { b64_json?: string }[] };
  if (!data?.[0]?.b64_json) return { content: "Error: the image service returned no image. No credits were used for it." };

  const event = await deliverImage(ctx.sb, ctx.conversationId, title, Buffer.from(data[0].b64_json, "base64"));
  ctx.emit(event);
  await recordUsage({
    user_id: ctx.userId,
    agent_slug: ctx.agentSlug,
    tokens_input: 0,
    tokens_output: IMAGE_CREDITS * TOKENS_PER_CREDIT,
    tool_calls: 1,
  });
  return { content: `Delivered uploads/${event.filename}. The user already sees the image file.` };
}
