/**
 * Motore video di AgentCloud: gira nella sandbox della chat, non sul server.
 * L'agente scrive una scena in JavaScript (canvas 2D), questo file la disegna
 * fotogramma per fotogramma e la codifica con ffmpeg. Guida per l'agente:
 * GUIDE.md. Installazione: src/lib/agents/video-tools.ts.
 */
import { spawn, execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
export const { createCanvas, loadImage, GlobalFonts, Path2D } = require("@napi-rs/canvas");
export const FFMPEG = process.env.FFMPEG || require("ffmpeg-static");

export const MAX_SECONDS = 180;
const SIZES = { "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350], "16:9": [1920, 1080] };

// ── Font ─────────────────────────────────────────────────────────────────────
// fontsource divide ogni font per alfabeto: ogni pezzo è una famiglia a sé e
// `fontStack` le mette in fila, così accenti, greco, cirillico e emoji escono giusti.

const FONTS = {
  Inter: ["@fontsource/inter", [400, 600, 800, 900]],
  Anton: ["@fontsource/anton", [400]],
  Poppins: ["@fontsource/poppins", [500, 700, 900]],
  "Playfair Display": ["@fontsource/playfair-display", [500, 800]],
  "Space Grotesk": ["@fontsource/space-grotesk", [500, 700]],
  Caveat: ["@fontsource/caveat", [700]],
};
const FALLBACKS = { "Noto Sans Arabic": ["@fontsource/noto-sans-arabic", [400, 700]], Emoji: ["@fontsource/noto-color-emoji", [400]] };
const families = new Map();

function registerFont(name, pkg, weights) {
  let dir;
  try {
    dir = join(dirname(require.resolve(`${pkg}/package.json`)), "files");
  } catch {
    return;
  }
  const parts = new Set();
  for (const file of readdirSync(dir)) {
    const m = file.match(/-([a-z-]+)-(\d+)-normal\.woff2$/);
    if (!m || !weights.includes(Number(m[2]))) continue;
    const subset = m[1].match(/(latin-ext|latin|cyrillic-ext|cyrillic|greek-ext|greek|vietnamese|arabic|emoji)$/)?.[1];
    if (!subset) continue;
    const family = subset === "latin" ? name : `${name} ${subset}`;
    if (GlobalFonts.registerFromPath(join(dir, file), family)) parts.add(family);
  }
  families.set(name, [...parts].sort((a, b) => (a === name ? -1 : b === name ? 1 : 0)));
}
for (const [name, [pkg, weights]] of Object.entries({ ...FONTS, ...FALLBACKS })) registerFont(name, pkg, weights);

/** Font dell'utente (logo/brand), da un file .ttf/.otf/.woff2 caricato. */
export function useFont(name, path) {
  if (!GlobalFonts.registerFromPath(path, name)) throw new Error(`Font not readable: ${path}`);
  families.set(name, [name]);
}

let cjkReady = false;
/** Cinese, giapponese, coreano: `await useCjk("ja")` prima di render(). */
export async function useCjk(lang = "zh") {
  const [dir, id] = { zh: ["SimplifiedChinese", "sc"], ja: ["Japanese", "jp"], ko: ["Korean", "kr"] }[lang] ?? ["SimplifiedChinese", "sc"];
  const url = `https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/OTF/${dir}/NotoSansCJK${id}-Bold.otf`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CJK font download failed (${res.status})`);
  GlobalFonts.register(Buffer.from(await res.arrayBuffer()), "CJK");
  cjkReady = true;
}

function fontStack(name) {
  const own = families.get(name);
  if (!own) throw new Error(`Unknown font "${name}". Available: ${Object.keys(FONTS).join(", ")} (or useFont()).`);
  const rest = ["Inter", "Noto Sans Arabic", "Emoji"].filter((n) => n !== name).flatMap((n) => families.get(n) ?? []);
  return [...own, ...(cjkReady ? ["CJK"] : []), ...rest].map((f) => `"${f}"`).join(", ");
}

// ── Tempo e movimento ────────────────────────────────────────────────────────

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const ease = {
  linear: (p) => p,
  in: (p) => p * p * p,
  out: (p) => 1 - (1 - p) ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  expo: (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  back: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  spring: (p) => (p >= 1 ? 1 : 1 - Math.cos(p * 9) * Math.exp(-6 * p)),
};
const easing = (e) => (typeof e === "function" ? e : (ease[e] ?? ease.out));

// ── Media ────────────────────────────────────────────────────────────────────

/** Durata, dimensioni (già ruotate) e presenza dell'audio di un file. */
export function probe(path) {
  if (!existsSync(path)) throw new Error(`File not found: ${path}`);
  let log = "";
  try {
    execFileSync(FFMPEG, ["-hide_banner", "-i", path], { stdio: ["ignore", "ignore", "pipe"] });
  } catch (e) {
    log = String(e.stderr ?? "");
  }
  const d = log.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const v = log.match(/Video:.*?[ ,](\d{2,5})x(\d{2,5})/);
  const fps = log.match(/([\d.]+) fps/);
  const turned = /rotation of -?(90|270)/.test(log);
  const [w, h] = v ? [Number(v[1]), Number(v[2])] : [0, 0];
  return {
    duration: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0,
    width: turned ? h : w,
    height: turned ? w : h,
    fps: fps ? Number(fps[1]) : 0,
    hasVideo: Boolean(v),
    hasAudio: /Audio:/.test(log),
  };
}

/** Apre una clip: i fotogrammi arrivano in ordine alla cadenza del video finale. */
export function clip(path, { start = 0, end, speed = 1 } = {}) {
  const info = probe(path);
  if (!info.hasVideo) throw new Error(`No video track in ${path}`);
  const stop = Math.min(end ?? info.duration, info.duration);
  // Lato corto al massimo 1080: basta per riempire lo schermo, il 4K sarebbe lento.
  const scale = Math.min(1, 1080 / Math.min(info.width, info.height));
  const w = Math.round((info.width * scale) / 2) * 2;
  const h = Math.round((info.height * scale) / 2) * 2;
  return { path, start, end: stop, speed, w, h, info, duration: Math.max(0, (stop - start) / speed), canvas: null, index: -1, proc: null, last: false };
}

/** Versione minuscola della clip, letta dai pixel: riallargata fa da sfondo sfocato. */
function tiny(c) {
  const w = 48;
  const h = Math.max(2, Math.round((w * c.h) / c.w));
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext("2d");
  const out = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sum = [0, 0, 0];
      for (let k = 0; k < 16; k++) {
        const px = Math.floor(((x + ((k % 4) + 0.5) / 4) / w) * c.w);
        const py = Math.floor(((y + (Math.floor(k / 4) + 0.5) / 4) / h) * c.h);
        for (let ch = 0; ch < 3; ch++) sum[ch] += c.pixels[(py * c.w + px) * 4 + ch];
      }
      out.data.set([sum[0] / 16, sum[1] / 16, sum[2] / 16, 255], (y * w + x) * 4);
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas;
}

/** Dalle pause di transcribe.mjs ai tratti da tenere: [[inizio, fine], …]. */
export function keepSpeech(duration, pauses, pad = 0.12) {
  const keep = [];
  let from = 0;
  for (const [a, b] of [...pauses, [duration, duration]]) {
    const end = Math.min(duration, a + (a > 0 && a < duration ? pad : 0));
    if (end - from > 0.15) keep.push([from, end]);
    from = Math.max(end, b - pad);
  }
  return keep;
}

/**
 * Un montaggio: solo i tratti `keep` del file, uno dopo l'altro. Si disegna con
 * f.clip() come una clip; audio() e captions() seguono gli stessi tagli.
 */
export function edit(path, keep, { speed = 1 } = {}) {
  let at = 0;
  const parts = keep.map(([start, end]) => {
    const part = { ...clip(path, { start, end, speed }), at };
    at += part.duration;
    return part;
  });
  return {
    parts,
    duration: at,
    audio: (offset = 0, options = {}) =>
      parts.map((p) => ({ src: path, from: p.start, to: p.end, speed, at: offset + p.at, fadeIn: 0.02, fadeOut: 0.02, ...options })),
    captions: (cues, offset = 0) =>
      parts.flatMap((p) =>
        cues
          .filter((c) => Math.min(c.end, p.end) - Math.max(c.start, p.start) > 0.08)
          .map((c) => ({
            text: c.text,
            start: offset + p.at + (Math.max(c.start, p.start) - p.start) / speed,
            end: offset + p.at + (Math.min(c.end, p.end) - p.start) / speed,
          })),
      ),
  };
}

function openClip(c, fps, from) {
  closeClip(c);
  const seek = c.start + (from / fps) * c.speed;
  c.proc = spawn(FFMPEG, [
    "-v", "error", "-ss", String(seek), "-t", String(Math.max(0.05, c.end - seek)), "-i", c.path,
    "-vf", `setpts=PTS/${c.speed},fps=${fps},scale=${c.w}:${c.h}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-",
  ], { stdio: ["ignore", "pipe", "ignore"] });
  c.proc.on("error", () => {});
  c.canvas ??= createCanvas(c.w, c.h);
  c.index = from - 1;
  c.last = false;
  c.reader = c.proc.stdout[Symbol.asyncIterator]();
  c.rest = [];
  c.restSize = 0;
}
function closeClip(c) {
  c.proc?.kill("SIGKILL");
  c.proc = null;
}
async function seekClip(c, fps, index) {
  if (!c.proc || index < c.index || index > c.index + fps * 2) openClip(c, fps, index);
  const size = c.w * c.h * 4;
  while (c.index < index && !c.last) {
    while (c.restSize < size) {
      const { value, done } = await c.reader.next();
      if (done) {
        c.last = true; // finita: resta l'ultimo fotogramma
        return;
      }
      c.rest.push(value);
      c.restSize += value.length;
    }
    const all = Buffer.concat(c.rest);
    const ctx = c.canvas.getContext("2d");
    const img = ctx.createImageData(c.w, c.h);
    img.data.set(all.subarray(0, size));
    ctx.putImageData(img, 0, 0);
    c.pixels = img.data;
    c.rest = [all.subarray(size)];
    c.restSize = all.length - size;
    c.index += 1;
  }
}

// ── Disegno ──────────────────────────────────────────────────────────────────

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const raw of String(text).split("\n")) {
    // Senza spazi (cinese, giapponese) si va a capo a ogni carattere.
    const words = /[\u3040-\u30ff\u4e00-\u9fff]/.test(raw) ? [...raw] : raw.split(/\s+/).filter(Boolean);
    const glue = words.length && /[\u3040-\u30ff\u4e00-\u9fff]/.test(raw) ? "" : " ";
    let line = [];
    for (const word of words) {
      if (line.length && ctx.measureText([...line, word].join(glue)).width > maxWidth) {
        lines.push({ words: line, glue });
        line = [];
      }
      line.push(word);
    }
    lines.push({ words: line, glue });
  }
  return lines;
}

function makeFrame(ctx, w, h, fps) {
  const f = { ctx, w, h, fps, t: 0, d: 0, p: 0, T: 0, ease, lerp, clamp, wanted: null };

  /** Valore animato: da `from` a `to`, partendo al secondo `at` per `dur` secondi. */
  f.tween = (from, to, at = 0, dur = 0.6, e = "out") => lerp(from, to, easing(e)(clamp((f.t - at) / dur)));

  /** Sfondo pieno o sfumato: bg("#111") oppure bg(["#ff5f6d", "#ffc371"], 35). */
  f.bg = (colors, angle = 90) => {
    if (typeof colors === "string") ctx.fillStyle = colors;
    else {
      const a = (angle * Math.PI) / 180;
      const r = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2;
      const g = ctx.createLinearGradient(w / 2 - Math.cos(a) * r, h / 2 - Math.sin(a) * r, w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
      colors.forEach((c, i) => g.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c));
      ctx.fillStyle = g;
    }
    ctx.fillRect(0, 0, w, h);
  };

  /** Macchia di luce sfumata, utile per dare profondità allo sfondo. */
  f.glow = (x, y, r, color, alpha = 0.6) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, `${color.slice(0, 7)}00`);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  };

  f.rect = (x, y, rw, rh, { color = "#fff", radius = 0, alpha = 1, shadow = 0 } = {}) => {
    ctx.save();
    ctx.globalAlpha *= alpha;
    if (shadow) Object.assign(ctx, { shadowColor: "rgba(0,0,0,.35)", shadowBlur: shadow, shadowOffsetY: shadow / 3 });
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(0, rw), Math.max(0, rh), Math.min(radius, Math.max(0, rw) / 2, Math.max(0, rh) / 2));
    ctx.fill();
    ctx.restore();
  };

  const picture = (src, sw, sh, { x = 0, y = 0, w: bw = w, h: bh = h, fit = "cover", radius = 0, zoom = 1, focus = [0.5, 0.5], alpha = 1, shadow = 0, rotate = 0, blur = false } = {}) => {
    if (blur) {
      // Sfocatura economica: si rimpicciolisce molto e si riallarga.
      const small = createCanvas(48, Math.max(2, Math.round((48 * sh) / sw)));
      small.getContext("2d").drawImage(src, 0, 0, small.width, small.height);
      [src, sw, sh] = [small, small.width, small.height];
      ctx.imageSmoothingQuality = "high";
    }
    const z = Array.isArray(zoom) ? lerp(zoom[0], zoom[1], f.p) : zoom;
    const s = (fit === "contain" ? Math.min(bw / sw, bh / sh) : Math.max(bw / sw, bh / sh)) * z;
    const dw = sw * s;
    const dh = sh * s;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x + bw / 2, y + bh / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.translate(-bw / 2, -bh / 2);
    if (shadow) f.rect(0, 0, bw, bh, { color: "#000", radius, shadow });
    if (fit === "cover" || radius) {
      ctx.beginPath();
      ctx.roundRect(0, 0, bw, bh, radius);
      ctx.clip();
    }
    ctx.drawImage(src, (bw - dw) * focus[0], (bh - dh) * focus[1], dw, dh);
    ctx.restore();
  };
  f.image = (img, o) => picture(img, img.width, img.height, o);

  /** Fotogramma della clip al tempo della scena (`at` = quando parte). */
  f.clip = (c, { at = 0, ...o } = {}) => {
    if (c.parts) {
      const n = Math.max(0, c.parts.findLastIndex((p) => f.t - at >= p.at - 1e-6));
      if (n > 0) closeClip(c.parts[n - 1]);
      return f.clip(c.parts[n], { at: at + c.parts[n].at, ...o });
    }
    f.wanted?.push([c, Math.max(0, Math.round((f.t - at) * fps))]);
    if (f.wanted || !c.canvas) return; // primo passaggio: serve solo sapere quale fotogramma
    if (o.blur && c.pixels) {
      const small = tiny(c);
      ctx.imageSmoothingQuality = "high";
      picture(small, small.width, small.height, { ...o, blur: false });
    } else picture(c.canvas, c.w, c.h, o);
  };

  /**
   * Testo in un riquadro: va a capo e si rimpicciolisce finché ci sta, quindi
   * non esce mai dallo schermo. Animazioni: up, pop, words, type, fade, none.
   */
  f.text = (text, o = {}) => {
    const {
      x = w * 0.08, y = h * 0.4, w: bw = w * 0.84, h: bh = h * 0.2, size = Math.round(w * 0.09), font = "Inter", weight = 800,
      color = "#fff", align = "center", valign = "middle", leading = 1.12, anim = "up", at = 0, dur = 0.55, out, stagger = 0.06,
      stroke, strokeWidth = size * 0.12, shadow = 0, highlight, box, boxRadius = 18, tracking = 0,
    } = o;
    if (f.t < at) return { height: 0 };
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    let px = size;
    let lines;
    for (;;) {
      ctx.font = `${weight} ${px}px ${fontStack(font)}`;
      ctx.letterSpacing = `${tracking}px`;
      lines = wrap(ctx, text, bw);
      const wide = Math.max(...lines.map((l) => ctx.measureText(l.words.join(l.glue)).width));
      if ((lines.length * px * leading <= bh && wide <= bw) || px <= 12) break;
      px = Math.max(12, Math.floor(px * 0.94));
    }
    const total = lines.length * px * leading;
    const top = y + (valign === "top" ? 0 : valign === "bottom" ? bh - total : (bh - total) / 2);
    const words = lines.reduce((n, l) => n + l.words.length, 0);
    const chars = lines.reduce((n, l) => n + l.words.join(l.glue).length, 0);
    const gone = out === undefined ? 0 : ease.in(clamp((f.t - out) / 0.3));
    ctx.globalAlpha *= 1 - gone;
    const marked = new Set((Array.isArray(highlight?.words) ? highlight.words : []).map((s) => s.toLowerCase()));
    let wi = 0;
    let ci = 0;
    lines.forEach((line, li) => {
      const full = ctx.measureText(line.words.join(line.glue)).width;
      let cx = x + (align === "center" ? (bw - full) / 2 : align === "right" ? bw - full : 0);
      const base = top + li * px * leading + px * (leading / 2 + 0.36);
      if (box) {
        const q = easing("expo")(clamp((f.t - at - li * 0.08) / dur));
        f.rect(cx - px * 0.3, base - px * 0.92, (full + px * 0.6) * q, px * 1.2, { color: box, radius: boxRadius });
      }
      for (const word of line.words) {
        const step = anim === "words" || anim === "pop" ? wi * Math.min(stagger, 1.2 / words) : li * 0.09;
        const q = anim === "none" ? 1 : clamp((f.t - at - step) / dur);
        let shown = word;
        if (anim === "type") shown = word.slice(0, Math.max(0, Math.floor(((f.t - at) / Math.max(dur, chars * 0.035)) * chars) - ci));
        const ww = ctx.measureText(word).width;
        ctx.save();
        if (anim !== "type") ctx.globalAlpha *= clamp(q * 2.2);
        const cy = base - px * 0.35;
        ctx.translate(cx + ww / 2, cy + (anim === "up" || anim === "words" ? (1 - ease.expo(q)) * px * 0.75 : 0));
        if (anim === "pop") {
          const s = Math.max(0.01, ease.back(q));
          ctx.scale(s, s);
        }
        ctx.translate(-ww / 2, base - cy);
        if (shadow) Object.assign(ctx, { shadowColor: "rgba(0,0,0,.45)", shadowBlur: shadow, shadowOffsetY: shadow / 4 });
        if (stroke) {
          Object.assign(ctx, { strokeStyle: stroke, lineWidth: (strokeWidth * px) / size, lineJoin: "round" });
          ctx.strokeText(shown, 0, 0);
          ctx.shadowColor = "transparent";
        }
        const plain = word.toLowerCase().replace(/[^\p{L}\p{N}%€$]/gu, "");
        ctx.fillStyle = marked.has(plain) || highlight?.index === wi ? (highlight.color ?? "#ffe14d") : color;
        ctx.fillText(shown, 0, 0);
        ctx.restore();
        cx += ww + ctx.measureText(line.glue).width;
        wi += 1;
        ci += word.length + line.glue.length;
      }
    });
    ctx.restore();
    return { height: total, size: px, bottom: top + total };
  };
  return f;
}

// ── Sottotitoli ──────────────────────────────────────────────────────────────

const stamp = (s) => {
  const [h, m, sec] = s.replace(",", ".").split(":").map(Number);
  return h * 3600 + m * 60 + sec;
};

/** Da .srt o dal .json di transcribe.py a [{ start, end, text }]. */
export function loadCaptions(path) {
  const raw = readFileSync(path, "utf8");
  if (path.endsWith(".json")) return JSON.parse(raw);
  return raw
    .replace(/\r/g, "")
    .split(/\n\n+/)
    .map((block) => {
      const m = block.match(/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)[^\n]*\n([\s\S]+)/);
      return m && { start: stamp(m[1]), end: stamp(m[2]), text: m[3].replace(/<[^>]+>/g, "").replace(/\n/g, " ").trim() };
    })
    .filter(Boolean);
}

/** Spezza le frasi in blocchi corti; il tempo si divide in base alla lunghezza. */
export function chunkCaptions(cues, maxWords = 4) {
  return cues.flatMap(({ start, end, text }) => {
    const words = text.split(/\s+/).filter(Boolean);
    const total = words.reduce((n, w) => n + w.length + 1, 0) || 1;
    const chunks = [];
    let used = 0;
    for (let i = 0; i < words.length; i += maxWords) {
      const part = words.slice(i, i + maxWords);
      const size = part.reduce((n, w) => n + w.length + 1, 0);
      chunks.push({ start: start + ((end - start) * used) / total, end: start + ((end - start) * (used + size)) / total, text: part.join(" ") });
      used += size;
    }
    return chunks;
  });
}

function drawCaptions(f, { cues, y = f.h * 0.68, size = Math.round(f.w * 0.075), color = "#fff", active = "#ffe14d", font = "Inter", weight = 900, upper = false, stroke = "#000", box }) {
  const cue = cues.find((c) => f.T >= c.start && f.T < c.end);
  if (!cue) return;
  const words = cue.text.split(/\s+/);
  const total = words.reduce((n, w) => n + w.length + 1, 0);
  const pos = ((f.T - cue.start) / (cue.end - cue.start)) * total;
  let sum = 0;
  const index = words.findIndex((w) => (sum += w.length + 1) > pos);
  const saved = f.t;
  f.t = f.T - cue.start;
  f.text(upper ? cue.text.toUpperCase() : cue.text, { y, h: f.h * 0.14, x: f.w * 0.08, w: f.w * 0.84, size, font, weight, color, stroke: box ? undefined : stroke, box, anim: "none", highlight: { index, color: active }, shadow: 12 });
  f.t = saved;
}

/** Provino: i fotogrammi in griglia con il secondo scritto sopra, in JPEG. */
export function writeSheet(file, cells, cols) {
  const tw = Math.max(...cells.map((c) => c.canvas.width));
  const th = Math.max(...cells.map((c) => c.canvas.height));
  const sheet = createCanvas(cols * (tw + 8), Math.ceil(cells.length / cols) * (th + 30));
  const ctx = sheet.getContext("2d");
  ctx.font = `600 18px "Inter"`;
  cells.forEach(({ canvas, label }, n) => {
    const x = (n % cols) * (tw + 8);
    const y = Math.floor(n / cols) * (th + 30);
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x + 4, y + 20);
    ctx.drawImage(canvas, x, y + 28);
  });
  writeFileSync(file, sheet.toBuffer("image/jpeg", 82));
}

// ── Render ───────────────────────────────────────────────────────────────────

const TRANSITIONS = {
  fade: (ctx, a, b, p) => { ctx.drawImage(a, 0, 0); ctx.globalAlpha = p; ctx.drawImage(b, 0, 0); },
  slide: (ctx, a, b, p, w) => { ctx.drawImage(a, -w * p, 0); ctx.drawImage(b, w * (1 - p), 0); },
  up: (ctx, a, b, p, w, h) => { ctx.drawImage(a, 0, -h * p); ctx.drawImage(b, 0, h * (1 - p)); },
  wipe: (ctx, a, b, p, w, h) => { ctx.drawImage(a, 0, 0); ctx.beginPath(); ctx.rect(0, 0, w * p, h); ctx.clip(); ctx.drawImage(b, 0, 0); },
  circle: (ctx, a, b, p, w, h) => { ctx.drawImage(a, 0, 0); ctx.beginPath(); ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.5 * p, 0, 7); ctx.clip(); ctx.drawImage(b, 0, 0); },
  zoom: (ctx, a, b, p, w, h) => {
    const s = 1 + p * 0.5;
    ctx.drawImage(a, (w - w * s) / 2, (h - h * s) / 2, w * s, h * s);
    const z = 1.25 - 0.25 * p;
    ctx.globalAlpha = p;
    ctx.drawImage(b, (w - w * z) / 2, (h - h * z) / 2, w * z, h * z);
  },
};

/** Inizio di ogni scena e durata totale: le transizioni si sovrappongono. */
export function timeline(scenes, fps) {
  let at = 0;
  const items = scenes.map((s, i) => {
    if (!(s.duration > 0)) throw new Error(`Scene ${i + 1} needs a duration in seconds.`);
    const next = scenes[i + 1];
    const tr = next && s.transition !== "none" ? Math.min(s.transitionDuration ?? 0.45, s.duration / 2, next.duration / 2) : 0;
    const type = s.transition ?? "fade";
    if (tr && !TRANSITIONS[type]) throw new Error(`Unknown transition "${type}". Use: none, ${Object.keys(TRANSITIONS).join(", ")}.`);
    const item = { scene: s, start: at, overlap: tr, type };
    at += s.duration - tr;
    return item;
  });
  if (at > MAX_SECONDS) throw new Error(`The video is ${at.toFixed(1)}s long: the limit is ${MAX_SECONDS}s.`);
  return { items, total: at, frames: Math.max(1, Math.round(at * fps)) };
}

/** Argomenti ffmpeg per mescolare le tracce audio sul video. */
export function audioArgs(tracks, total) {
  if (!tracks.length) return { inputs: [], filter: null };
  const inputs = [];
  const labels = tracks.map((a, i) => {
    if (!probe(a.src).hasAudio) throw new Error(`No audio in ${a.src}`);
    inputs.push("-i", a.src);
    const { at = 0, from = 0, to, volume = 1, speed = 1, fadeIn = 0, fadeOut = 0 } = a;
    const length = Math.min(((to ?? probe(a.src).duration) - from) / speed, total - at);
    const chain = [
      `atrim=${from}${to === undefined ? "" : `:${to}`}`, "asetpts=PTS-STARTPTS", speed === 1 ? null : `atempo=${speed}`,
      "aresample=48000", "aformat=channel_layouts=stereo", `volume=${volume}`,
      fadeIn ? `afade=t=in:d=${fadeIn}` : null, fadeOut ? `afade=t=out:st=${Math.max(0, length - fadeOut)}:d=${fadeOut}` : null,
      `adelay=${Math.round(at * 1000)}:all=1`,
    ].filter(Boolean);
    return [`[${i + 1}:a]${chain.join(",")}[a${i}]`, `[a${i}]`];
  });
  return {
    inputs,
    filter: `${labels.map((l) => l[0]).join(";")};${labels.map((l) => l[1]).join("")}amix=inputs=${labels.length}:normalize=0,alimiter=limit=0.95,apad,atrim=0:${total}[aout]`,
  };
}

/**
 * Disegna e codifica il video. Con `--frames 0.5,3` (secondi) produce solo un
 * provino in PNG, molto più veloce: serve a controllare prima del render.
 */
export async function render({ size = "9:16", fps = 30, out = process.env.VIDEO_OUT || "out.mp4", scenes, overlay, captions, audio = [], background = "#000" }) {
  if (!Array.isArray(size) && !SIZES[size]) throw new Error(`Unknown size "${size}". Use ${Object.keys(SIZES).join(", ")} or [width, height].`);
  const [w, h] = (Array.isArray(size) ? size : SIZES[size]).map((n) => Math.round(n / 2) * 2);
  if (!(Math.max(w, h) <= 1920 && Math.min(w, h) >= 240)) throw new Error("Size must be between 240 and 1920 pixels per side.");
  const { items, total, frames } = timeline(scenes, fps);
  const layers = [createCanvas(w, h), createCanvas(w, h)].map((c) => ({ canvas: c, f: makeFrame(c.getContext("2d"), w, h, fps) }));
  const main = createCanvas(w, h);
  const ctx = main.getContext("2d");
  const top = makeFrame(ctx, w, h, fps);

  // Primo passaggio a vuoto per sapere quali clip servono, poi disegno vero.
  const paint = async (f, fn, t, d, T) => {
    Object.assign(f, { t, d, p: clamp(t / d), T });
    for (let pass = 0; pass < 2; pass++) {
      f.wanted = pass === 0 ? [] : null;
      f.ctx.save();
      await fn(f);
      f.ctx.restore();
      if (pass === 1 || f.wanted.length === 0) break;
      for (const [c, i] of f.wanted) await seekClip(c, fps, i);
    }
  };
  const paintScene = async (f, item, T) => {
    f.ctx.fillStyle = background;
    f.ctx.fillRect(0, 0, w, h);
    await paint(f, item.scene.draw, T - item.start, item.scene.duration, T);
  };
  const drawAt = async (T) => {
    let i = items.findIndex((it) => T < it.start + it.scene.duration);
    if (i < 0) i = items.length - 1;
    const item = items[i];
    const into = T - (item.start + item.scene.duration - item.overlap);
    if (item.overlap && into >= 0 && items[i + 1]) {
      await paintScene(layers[0].f, item, T);
      await paintScene(layers[1].f, items[i + 1], T);
      ctx.save();
      TRANSITIONS[item.type](ctx, layers[0].canvas, layers[1].canvas, ease.inOut(clamp(into / item.overlap)), w, h);
      ctx.restore();
    } else await paintScene(top, item, T); // fuori dalle transizioni si disegna diretto: una copia in meno
    if (captions) {
      top.T = T;
      drawCaptions(top, captions);
    }
    if (overlay) await paint(top, overlay, T, total, T);
  };

  const flag = process.argv.indexOf("--frames");
  if (flag > 0) {
    const times = String(process.argv[flag + 1] ?? "").split(",").map(Number).filter((n) => n >= 0).slice(0, 9);
    const file = process.argv[flag + 2] ?? "frames.jpg";
    const cols = Math.min(times.length, w > h ? 2 : 4);
    const tw = w > h ? 640 : 360;
    const th = Math.round((tw * h) / w);
    if (!times.length) throw new Error("--frames needs at least one time in seconds.");
    const cells = [];
    for (const T of times) {
      await drawAt(Math.min(T, total - 1 / fps));
      const cell = createCanvas(tw, th);
      cell.getContext("2d").drawImage(main, 0, 0, tw, th);
      cells.push({ canvas: cell, label: `${T}s` });
    }
    writeSheet(file, cells, cols);
    const scenesAt = items.map((it, i) => `${i + 1}: ${it.start.toFixed(1)}-${(it.start + it.scene.duration).toFixed(1)}s`).join(", ");
    console.log(`The video would last ${total.toFixed(1)}s at ${w}x${h}. Scenes ${scenesAt}`);
    process.exit(0);
  }

  const sound = audioArgs(audio, total);
  const ff = spawn(FFMPEG, [
    "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${w}x${h}`, "-r", String(fps), "-i", "-", ...sound.inputs,
    ...(sound.filter ? ["-filter_complex", sound.filter, "-map", "0:v", "-map", "[aout]", "-c:a", "aac", "-b:a", "192k"] : []),
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-t", String(total), out,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const closed = new Promise((ok, no) => {
    ff.on("error", no);
    ff.on("close", (code) => (code === 0 ? ok() : no(new Error(`ffmpeg failed (${code})`))));
  });
  ff.stdin.on("error", () => {});
  const began = Date.now();
  for (let n = 0; n < frames; n++) {
    await drawAt(n / fps);
    if (!ff.stdin.write(main.data())) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), closed]);
    if (n && n % (fps * 2) === 0) console.log(`${Math.round((n / frames) * 100)}% (${((Date.now() - began) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  await closed;
  console.log(`Done: ${out} ${w}x${h} ${total.toFixed(1)}s in ${((Date.now() - began) / 1000).toFixed(0)}s`);
  process.exit(0); // chiude anche i decoder delle clip ancora aperti
}
