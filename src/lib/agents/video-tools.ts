/**
 * Strumenti `video_*`: l'agente monta e anima video nella sandbox della chat.
 * Il motore (src/lib/video/kit) viene copiato nella sandbox alla prima
 * chiamata; l'agente scrive una scena, ne guarda i fotogrammi e la consegna.
 */

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { Sandbox } from "@vercel/sandbox";

import type { LLMMessage, LLMTool, LLMToolResult } from "@/lib/llm";
import { runJob } from "@/lib/sandbox/media";
import { slugify } from "@/lib/sandbox/media-types";
import { SandboxPathError, WORKSPACE_DIR, resolveWorkspacePath, workspaceRelative } from "@/lib/sandbox/paths";
import { SandboxBusyError, SandboxLimitError, openSandbox, quote, readTextFile, shell, writeTextFile } from "@/lib/sandbox/runtime";
import type { Locale } from "@/lib/i18n/constants";
import { skillEvent } from "@/lib/skills/event";
import { catalogBody } from "@/lib/skills/runtime";
import { videoFileEvent, type imageFileEvent } from "@/lib/video/artifact";
import { IMAGE_CONTEXT, IMAGE_TOOL, createImage } from "./image-tool";

/** Agenti del marketplace che montano video; l'assistente li ha sempre. */
export const VIDEO_AGENTS: readonly string[] = ["social-media-agent", "seo-agent"];
/** Una scena completa è lunga: con il tetto normale il codice si troncherebbe. */
export const VIDEO_MAX_TOKENS = 16_000;
export const VIDEO_MAX_ITERATIONS = 16;
const MAX_SECONDS = 180;

/** Skill del plugin Video nel catalogo, con quando usarle (per il modello). */
const VIDEO_SKILLS = [
  { slug: "video-reel-tiktok", when: "Reels, TikToks, stories, short social videos" },
  { slug: "video-product-ad", when: "product, service or offer ads" },
  { slug: "video-captions", when: "captions on a spoken video" },
  { slug: "video-clip-edit", when: "cutting, joining or reformatting uploaded footage" },
];

const TIMES = { type: "array", items: { type: "number" }, description: "Seconds to look at, up to 9." };

export const VIDEO_TOOL_DEFINITIONS: Record<string, LLMTool> = {
  image_create: IMAGE_TOOL,
  video_open: {
    name: "video_open",
    description:
      "Open the video studio of this chat. Always call it first when the user wants to create or edit a video, before asking questions if they attached photos. Returns the guide to write scenes, the procedure of the chosen skill, the uploaded photos, clips and audio, and the current scene file.",
    input_schema: {
      type: "object",
      properties: {
        skill: { type: "string", enum: VIDEO_SKILLS.map((s) => s.slug), description: "The skill that fits the request." },
        restore: { type: "string", description: 'Go back to the scene of an earlier version, e.g. "videos/summer-sale-v1.mp4".' },
      },
      required: ["skill"],
    },
  },
  video_look: {
    name: "video_look",
    description: "Look at frames of an uploaded photo or clip, or of a finished video. Use it before editing footage you have not seen.",
    input_schema: {
      type: "object",
      properties: { file: { type: "string", description: 'e.g. "uploads/talk-1a2b3c4d.mp4"' }, at: TIMES },
      required: ["file"],
    },
  },
  video_transcribe: {
    name: "video_transcribe",
    description:
      "Transcribe the speech of an uploaded clip or audio with timings, for captions and for cutting pauses. Writes uploads/captions.json and returns the text and the pauses. The first time in a chat takes 1-2 minutes.",
    input_schema: {
      type: "object",
      properties: {
        file: { type: "string" },
        language: { type: "string", description: "Two-letter code of the spoken language, e.g. it, en, es." },
      },
      required: ["file", "language"],
    },
  },
  video_preview: {
    name: "video_preview",
    description:
      "Save the scene file and look at some frames without rendering the whole video. Send `script` to write it from scratch, or `edits` to change parts of the current one. Check every scene: cut or tiny text, poor contrast, overlaps, empty areas. Fix and preview again before rendering.",
    input_schema: {
      type: "object",
      properties: {
        script: { type: "string", description: "The complete scene file." },
        edits: {
          type: "array",
          items: {
            type: "object",
            properties: { find: { type: "string", description: "Exact text, present once in the scene file." }, replace: { type: "string" } },
            required: ["find", "replace"],
          },
        },
        at: TIMES,
      },
      required: ["at"],
    },
  },
  video_render: {
    name: "video_render",
    description:
      "Render the current scene file and deliver the MP4: the user gets it as a video artifact to watch, download or save to their linked folder. Every delivery is a new version, earlier ones stay. Takes about 2 seconds per second of video; if it is still running, call it again with the same title to keep waiting.",
    input_schema: {
      type: "object",
      properties: { title: { type: "string", description: "Short title in the user's language. Keep it the same across versions." } },
      required: ["title"],
    },
  },
};

export function isVideoTool(name: string): boolean {
  return Object.hasOwn(VIDEO_TOOL_DEFINITIONS, name);
}

/** Quello che la chat mostra del passo in corso: mai la scena intera. */
export function videoToolInput(input: unknown): Record<string, unknown> {
  const { file, title } = (input ?? {}) as Record<string, unknown>;
  return { ...(file ? { file } : {}), ...(title ? { title } : {}) };
}

export function buildVideoContext(enabled: boolean): string {
  if (!enabled) return "";
  return [
    "[Video studio]",
    "You can create and edit real videos in this chat with the video_* tools: cut, join, change format and speed, animated titles, captions, logo, transitions, the user's own music and photos. When the user asks for a video, make it; do not answer with a script or tell them to use another app.",
    `Skills: ${VIDEO_SKILLS.map((s) => `${s.slug} (${s.when})`).join("; ")}.`,
    `Steps: video_open, then video_preview until the frames look right, then video_render. Limits: ${MAX_SECONDS / 60} minutes, 1080p. You cannot generate filmed footage, voices or music: say so if asked and offer what you can do with their material or with animated graphics.`,
    "If something small is missing, choose and say what you chose. After delivering, write one or two sentences, never the code. A file block of type \"video\" in the conversation is a delivered video: only video_render creates it, never write it yourself, and never use the artifact or file tools for videos.",
    IMAGE_CONTEXT,
  ].join("\n");
}

// ── Pezzi puri (testati) ─────────────────────────────────────────────────────

/** Applica le modifiche alla scena; il testo cercato deve esserci una volta sola. */
export function applyEdits(source: string, edits: unknown): { script: string } | { error: string } {
  let script = source;
  for (const [i, e] of (Array.isArray(edits) ? edits : []).entries()) {
    const { find, replace } = (e ?? {}) as { find?: unknown; replace?: unknown };
    if (typeof find !== "string" || !find || typeof replace !== "string") return { error: `Edit ${i + 1} needs find and replace.` };
    const count = script.split(find).length - 1;
    if (count !== 1) return { error: `Edit ${i + 1}: the text to find appears ${count} times, it must appear once. Nothing was changed.` };
    script = script.replace(find, () => replace);
  }
  return { script };
}

/** Il prossimo numero di versione per un titolo, dai file già consegnati. */
export function nextVersion(files: string[], slug: string): number {
  const used = files.map((f) => f.match(/^(.+)-v(\d+)\.mp4$/)).flatMap((m) => (m && m[1] === slug ? [Number(m[2])] : []));
  return Math.max(0, ...used) + 1;
}

/** Foto allegate in chat, in ordine: vanno nella sandbox per usarle nel video. */
export function photosFrom(messages: LLMMessage[]): { name: string; data: Buffer }[] {
  const photos = new Map<string, Buffer>();
  for (const m of messages) {
    if (m.role !== "user" || !Array.isArray(m.content)) continue;
    for (const b of m.content as { type?: string; source?: { data: string; media_type: string } }[]) {
      if (b.type !== "image" || !b.source) continue;
      const ext = b.source.media_type.replace("image/", "").replace("jpeg", "jpg");
      if (!/^(jpg|png|webp|gif)$/.test(ext)) continue;
      const data = Buffer.from(b.source.data, "base64");
      photos.set(`uploads/photo-${createHash("sha256").update(data).digest("hex").slice(0, 8)}.${ext}`, data);
    }
  }
  return [...photos].map(([name, data]) => ({ name, data }));
}

// ── Esecuzione ───────────────────────────────────────────────────────────────

const SCENE = "videos/scene.mjs";
const SHEET = ".video/sheet.jpg";
const KIT_DIR = join(process.cwd(), "src/lib/video/kit");
const KIT_FILES = ["kit.mjs", "media.mjs", "transcribe.mjs", "package.json"];

async function ensureKit(sb: Sandbox, waitMs: number, signal?: AbortSignal): Promise<string | null> {
  const files = await Promise.all(KIT_FILES.map(async (name) => ({ name, content: await readFile(join(KIT_DIR, name)) })));
  const version = createHash("sha256").update(Buffer.concat(files.map((f) => f.content))).digest("hex").slice(0, 16);
  const { stdout } = await shell(sb, "cat .video/ready 2>/dev/null");
  if (stdout.trim() === version) return null;
  await shell(sb, "mkdir -p .video uploads videos; for d in .video/ uploads/ videos/; do grep -qxF $d .gitignore 2>/dev/null || echo $d >> .gitignore; done");
  await sb.writeFiles(files.map((f) => ({ path: `${WORKSPACE_DIR}/.video/${f.name}`, content: f.content })));
  const install = await runJob(sb, `install-${version}`, "npm install --prefix .video --omit=dev --no-audit --no-fund --loglevel=error", { waitMs, signal });
  if (!install.done) return "The video studio is still installing. Call video_open again.";
  if (!install.ok) return `Error: the video studio could not be installed.\n${install.log}`;
  await shell(sb, `echo ${version} > .video/ready`);
  return null;
}

async function sheet(sb: Sandbox): Promise<string[]> {
  const image = await sb.readFileToBuffer({ path: `${WORKSPACE_DIR}/${SHEET}` });
  return image ? [image.toString("base64")] : [];
}

const seconds = (v: unknown): number[] =>
  (Array.isArray(v) ? v : []).filter((n): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0).slice(0, 9);
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/** Un file della chat indicato dall'agente, come percorso relativo al workspace. */
const workspaceFile = (v: unknown): string => workspaceRelative(resolveWorkspacePath(str(v)));

export type VideoToolContext = {
  open: () => Promise<Sandbox>;
  conversationId: string;
  photos: { name: string; data: Buffer }[];
  /** Eventi verso la chat: il video consegnato diventa un artefatto. */
  emit: (event: ReturnType<typeof videoFileEvent> | ReturnType<typeof imageFileEvent> | NonNullable<ReturnType<typeof skillEvent>>) => void;
  /** Di chi sono i crediti delle immagini e a quale agente si contano. */
  userId: string;
  agentSlug: string;
  signal?: AbortSignal;
  /** Tempo rimasto alla risposta (ms). */
  timeoutMs: number;
};

/** Gli errori tornano al modello come testo: può correggere o spiegarli. */
export async function executeVideoTool(...args: Parameters<typeof runVideoTool>): ReturnType<typeof runVideoTool> {
  try {
    return await runVideoTool(...args);
  } catch (e) {
    if (e instanceof SandboxPathError) return { content: `Error: ${e.message}` };
    if (e instanceof SandboxBusyError) return { content: "Error: the photo and video service is busy right now. Tell the user to try again in a few minutes." };
    if (e instanceof SandboxLimitError) return { content: "Error: the user reached today's limit. Tell them it resets within 24 hours." };
    console.error("[video]", e);
    return { content: "Error: the video studio is not reachable right now." };
  }
}

/** Margine per chiudere la risposta prima del limite della funzione. */
const REPLY_MARGIN_MS = 45_000;

/** L'esecutore usato dalle route: apre la sandbox a ogni passo e rispetta il tempo rimasto. */
export function videoRunner(opts: {
  userId: string;
  conversationId: string;
  agentSlug: string;
  messages: LLMMessage[];
  /** Lingua dell'interfaccia, per il nome della skill mostrato in chat. */
  locale: Locale;
  emit: VideoToolContext["emit"];
  signal?: AbortSignal;
  /** Istante (ms) in cui la funzione viene chiusa. */
  endsAt: number;
}) {
  return (name: string, input: Record<string, unknown>) => {
    const timeoutMs = opts.endsAt - REPLY_MARGIN_MS - Date.now();
    if (timeoutMs < 5_000) {
      return Promise.resolve({
        content: "Error: no time left in this reply. Tell the user what is ready and ask them to send a message to continue.",
      });
    }
    const skill = name === "video_open" ? skillEvent({ slug: str(input.skill) }, opts.locale) : null;
    if (skill) opts.emit(skill);
    return executeVideoTool(name, input, {
      open: () => openSandbox(opts.userId, opts.conversationId),
      conversationId: opts.conversationId,
      userId: opts.userId,
      agentSlug: opts.agentSlug,
      photos: photosFrom(opts.messages),
      emit: opts.emit,
      signal: opts.signal,
      timeoutMs,
    });
  };
}

async function runVideoTool(
  name: string,
  input: Record<string, unknown>,
  ctx: VideoToolContext,
): Promise<Omit<LLMToolResult, "id">> {
  const wait = { waitMs: ctx.timeoutMs, signal: ctx.signal };
  const sb = await ctx.open();
  if (name === "image_create") return createImage(input, { ...ctx, sb });
  const pending = await ensureKit(sb, ctx.timeoutMs, ctx.signal);
  if (pending) return { content: pending };

  switch (name) {
    case "video_open": {
      if (ctx.photos.length) await sb.writeFiles(ctx.photos.map((p) => ({ path: `${WORKSPACE_DIR}/${p.name}`, content: p.data })));
      const restore = str(input.restore);
      if (restore) {
        const from = workspaceFile(restore).replace(/\.mp4$/, ".mjs");
        const { exitCode } = await shell(sb, `cp -- ${quote(from)} ${SCENE}`);
        if (exitCode !== 0) return { content: `Error: no saved scene for ${restore}.` };
      }
      const [guide, list, scene] = await Promise.all([
        readFile(join(KIT_DIR, "GUIDE.md"), "utf8"),
        shell(sb, "node .video/media.mjs list 2>&1", 60_000),
        readTextFile(sb, SCENE).catch(() => null),
      ]);
      return {
        content: [
          guide,
          catalogBody(str(input.skill)),
          ctx.photos.length ? `Photos attached in the chat, in order: ${ctx.photos.map((p) => p.name).join(", ")}` : "",
          `Files in this chat:\n${list.stdout.trim() || "(none)"}`,
          scene ? `Current scene file (change it with edits):\n\`\`\`js\n${scene.content}\n\`\`\`` : "No scene file yet: write it with video_preview.",
        ].filter(Boolean).join("\n\n"),
      };
    }
    case "video_look": {
      const file = workspaceFile(input.file);
      const r = await shell(sb, `node .video/media.mjs look ${quote(file)} ${SHEET} ${seconds(input.at).join(" ")} 2>&1`, 60_000);
      if (r.exitCode !== 0) return { content: `Error: ${r.stdout.slice(-1500)}` };
      return { content: r.stdout.trim(), images: await sheet(sb) };
    }
    case "video_transcribe": {
      const file = workspaceFile(input.file);
      const language = str(input.language).toLowerCase().slice(0, 2).replace(/[^a-z]/g, "");
      const key = `text-${createHash("sha256").update(`${file}${language}`).digest("hex").slice(0, 12)}`;
      const job = await runJob(sb, key, `node .video/transcribe.mjs ${quote(file)} uploads/captions.json ${language}`, wait);
      if (!job.done) return { content: "Still transcribing. Call video_transcribe again with the same input; if there is no time left, ask the user to write to you in a minute." };
      if (!job.ok) return { content: `Error: transcription failed. Ask the user for the text or an .srt file.\n${job.log.slice(-1200)}` };
      const captions = await readTextFile(sb, "uploads/captions.json");
      return { content: `${job.log.split("\n").at(-1)}\nSpeech recognition can be wrong on names: fix the text in the scene if needed.\n${captions.content.slice(0, 16_000)}` };
    }
    case "video_preview": {
      let script = typeof input.script === "string" ? input.script : "";
      if (!script) {
        const current = await readTextFile(sb, SCENE).catch(() => null);
        if (!current) return { content: "Error: there is no scene file yet, send the complete script." };
        const edited = applyEdits(current.content, input.edits);
        if ("error" in edited) return { content: `Error: ${edited.error}` };
        script = edited.script;
      }
      await writeTextFile(sb, SCENE, script);
      const at = seconds(input.at);
      const r = await shell(sb, `timeout 80 node ${SCENE} --frames ${(at.length ? at : [0.5]).join(",")} ${SHEET} 2>&1`, 90_000);
      if (r.exitCode !== 0) return { content: `Error in the scene (saved, fix it with edits):\n${r.stdout.slice(-2000) || "it took too long"}` };
      return { content: `${r.stdout.trim()}\nLook at the frames below, then fix or render.`, images: await sheet(sb) };
    }
    case "video_render": {
      const title = str(input.title).slice(0, 80) || "Video";
      const slug = slugify(title) || "video";
      const scene = await readTextFile(sb, SCENE).catch(() => null);
      if (!scene) return { content: "Error: there is no scene file yet, use video_preview first." };
      const captions = await readTextFile(sb, "uploads/captions.json").catch(() => null);
      const key = `render-${createHash("sha256").update(scene.content + (captions?.content ?? "")).digest("hex").slice(0, 12)}`;
      const temp = `.video/${key}.mp4`;
      // Già consegnato (es. risposta interrotta sul più bello): si rimanda quello, senza una versione doppia.
      const { stdout: known } = await shell(sb, `cat .video/delivered/${slug}-${key} 2>/dev/null`);
      let path = known.trim();
      if (!path) {
        const job = await runJob(sb, key, `VIDEO_OUT=${temp} node ${SCENE}`, wait);
        if (!job.done) {
          const progress = job.log.match(/(\d+)% /g)?.at(-1)?.trim() ?? "";
          return { content: `Still rendering ${progress}. Call video_render again with the same title; if there is no time left in this reply, tell the user it is almost ready and to write to you in a minute.` };
        }
        if (!job.ok) return { content: `Error while rendering:\n${job.log.slice(-2000)}` };
      }
      const check = await shell(sb, `node .video/media.mjs check ${path || temp} && ls videos`);
      const [first = "", ...files] = check.stdout.trim().split("\n");
      if (check.exitCode !== 0) return { content: "Error: the video file is missing. The scene must call render() once, without the out option." };
      const info = JSON.parse(first) as { duration: number; width: number; height: number; bytes: number };
      if (!info.width || info.duration > MAX_SECONDS + 1) return { content: `Error: the result is not a valid video of at most ${MAX_SECONDS} seconds.` };
      if (!path) {
        path = `videos/${slug}-v${nextVersion(files, slug)}.mp4`;
        await shell(
          sb,
          `mv ${temp} ${path} && cp ${SCENE} ${path.replace(/\.mp4$/, ".mjs")} && mkdir -p .video/delivered && echo ${path} > .video/delivered/${slug}-${key}`,
        );
      }
      const version = Number(path.match(/-v(\d+)\.mp4$/)?.[1]);
      ctx.emit(videoFileEvent(
        { chat: ctx.conversationId, path, version, seconds: info.duration, width: info.width, height: info.height, bytes: info.bytes },
        title,
      ));
      return { content: `Delivered ${path} (${info.duration.toFixed(1)}s, ${info.width}x${info.height}, ${(info.bytes / 1e6).toFixed(1)}MB). The user already sees the video artifact.` };
    }
    default:
      return { content: `Error: unknown video tool ${name}.` };
  }
}

