/**
 * Occhi sul materiale: node media.mjs list | look <file> <uscita.jpg> [secondi…]
 * `list` elenca foto, video e audio di uploads/ e videos/; `look` ne fa un provino.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { FFMPEG, createCanvas, loadImage, probe, writeSheet } from "./kit.mjs";

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const [command, file, out, ...times] = process.argv.slice(2);

if (command === "list") {
  for (const dir of ["uploads", "videos"]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((n) => !/\.(mjs|json|srt)$/.test(n)).slice(0, 60)) {
      const path = `${dir}/${name}`;
      try {
        if (IMAGE.test(name)) {
          const img = await loadImage(path);
          console.log(`${path}: image ${img.width}x${img.height}`);
        } else {
          const i = probe(path);
          const what = i.hasVideo ? `video ${i.width}x${i.height} ${i.fps}fps` : "audio";
          console.log(`${path}: ${what}, ${i.duration.toFixed(1)}s, ${i.hasVideo ? (i.hasAudio ? "with sound" : "no sound") : ""} ${(statSync(path).size / 1e6).toFixed(1)}MB`);
        }
      } catch (e) {
        console.log(`${path}: not readable (${String(e.message).slice(0, 80)})`);
      }
    }
  }
} else if (command === "check") {
  console.log(JSON.stringify({ ...probe(file), bytes: statSync(file).size }));
} else if (command === "look") {
  const cells = [];
  const fit = (img, label) => {
    const s = Math.min(480 / img.width, 480 / img.height);
    const canvas = createCanvas(Math.round(img.width * s), Math.round(img.height * s));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    cells.push({ canvas, label });
  };
  if (IMAGE.test(file)) fit(await loadImage(file), file);
  else {
    const info = probe(file);
    if (!info.hasVideo) throw new Error(`${file} has no picture: it is an audio file (${info.duration.toFixed(1)}s).`);
    const at = times.length ? times.map(Number) : [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((p) => p * info.duration);
    for (const t of at.slice(0, 9)) {
      const sec = Math.min(Math.max(0, t), Math.max(0, info.duration - 0.1));
      const png = execFileSync(FFMPEG, ["-v", "error", "-ss", String(sec), "-i", file, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1 << 28 });
      if (png.length) fit(await loadImage(png), `${sec.toFixed(1)}s`);
    }
  }
  writeSheet(out, cells, Math.min(4, cells.length));
  console.log(`${cells.length} frames of ${file}`);
} else throw new Error("Usage: node media.mjs list | check <file> | look <file> <out.jpg> [seconds…]");
