/**
 * Trascrizione dentro la sandbox: node kit/transcribe.mjs clip.mp4 captions.json [lingua]
 * L'audio non va a servizi esterni. Le lingue europee usano Parakeet v3 (tempi
 * parola per parola), le altre Whisper base (tempi frase per frase).
 * Scrive [{ start, end, text }] e stampa le pause, utili per tagliare.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const sherpa = require("sherpa-onnx-node");
const FFMPEG = process.env.FFMPEG || require("ffmpeg-static");
const MODELS = join(dirname(fileURLToPath(import.meta.url)), "models");
const RELEASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models";
const PARAKEET = "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8";
const WHISPER = "sherpa-onnx-whisper-base";
const WHISPER_ONLY = new Set(["zh", "ja", "ko", "ar", "hi", "tr", "vi", "th", "id", "he"]);
const RATE = 16000;

function fetchTo(cmd) {
  const r = spawnSync("bash", ["-c", `set -o pipefail; ${cmd}`], { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error("Download of the speech model failed: ask the user for the text instead.");
}
function model(name) {
  const dir = join(MODELS, name);
  if (!existsSync(dir)) {
    console.log("Downloading the speech model (first time only, 1-2 minutes)…");
    const tmp = join(MODELS, "tmp");
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    fetchTo(`curl -fsSL '${RELEASE}/${name}.tar.bz2' | tar xj -C '${tmp}'`);
    renameSync(join(tmp, name), dir);
    rmSync(tmp, { recursive: true, force: true });
    // Restano solo i file usati: lo spazio finisce nell'istantanea della sandbox.
    for (const f of readdirSync(dir)) {
      if (f === "test_wavs" || (f.endsWith(".onnx") && !f.includes("int8"))) rmSync(join(dir, f), { recursive: true });
    }
  }
  return dir;
}
function vadModel() {
  const path = join(MODELS, "silero_vad.onnx");
  if (!existsSync(path)) {
    mkdirSync(MODELS, { recursive: true });
    fetchTo(`curl -fsSL -o '${path}.part' '${RELEASE}/silero_vad.onnx' && mv '${path}.part' '${path}'`);
  }
  return path;
}

/** Token (spazio iniziale = nuova parola) in { text, start, end }. */
function words(tokens, times, end) {
  const out = [];
  tokens.forEach((token, i) => {
    if (/^[\u2581 ]/.test(token) || !out.length) out.push({ text: token.replace(/^[\u2581 ]+/, ""), start: times[i], end });
    else out.at(-1).text += token;
  });
  out.forEach((w, i) => { if (out[i + 1]) w.end = out[i + 1].start; });
  return out.filter((w) => w.text);
}

const [source, target, lang = ""] = process.argv.slice(2);
if (!source || !target) throw new Error("Usage: node kit/transcribe.mjs <media> <captions.json> [language code]");
const pcm = spawnSync(FFMPEG, ["-v", "error", "-i", source, "-vn", "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
if (pcm.status !== 0 || !pcm.stdout.length) throw new Error(`No audio in ${source}`);
const audio = new Float32Array(pcm.stdout.buffer.slice(pcm.stdout.byteOffset, pcm.stdout.byteOffset + (pcm.stdout.length & ~3)));

const whisper = WHISPER_ONLY.has(lang);
const dir = model(whisper ? WHISPER : PARAKEET);
const asr = new sherpa.OfflineRecognizer({
  featConfig: { sampleRate: RATE, featureDim: 80 },
  modelConfig: whisper
    ? { whisper: { encoder: `${dir}/base-encoder.int8.onnx`, decoder: `${dir}/base-decoder.int8.onnx`, language: lang, task: "transcribe" }, tokens: `${dir}/base-tokens.txt`, numThreads: 2 }
    : { transducer: { encoder: `${dir}/encoder.int8.onnx`, decoder: `${dir}/decoder.int8.onnx`, joiner: `${dir}/joiner.int8.onnx` }, tokens: `${dir}/tokens.txt`, modelType: "nemo_transducer", numThreads: 2 },
});
const vad = new sherpa.Vad({ sileroVad: { model: vadModel(), threshold: 0.5, minSilenceDuration: 0.35, minSpeechDuration: 0.2, maxSpeechDuration: 20, windowSize: 512 }, sampleRate: RATE, numThreads: 1 }, 60);

const cues = [];
const pauses = [];
let last = 0;
const r2 = (n) => Math.round(n * 100) / 100;
function drain() {
  while (!vad.isEmpty()) {
    const seg = vad.front();
    vad.pop();
    const start = seg.start / RATE;
    const length = seg.samples.length / RATE;
    if (start - last > 0.4) pauses.push([r2(last), r2(start)]);
    last = start + length;
    const stream = asr.createStream();
    stream.acceptWaveform({ sampleRate: RATE, samples: seg.samples });
    asr.decode(stream);
    const result = asr.getResult(stream);
    if (whisper) {
      if (result.text.trim()) cues.push({ start: r2(start), end: r2(last), text: result.text.trim() });
      continue;
    }
    const list = words(result.tokens, result.timestamps, length);
    let line = [];
    list.forEach((w, i) => {
      line.push(w);
      const next = list[i + 1];
      // Una riga per volta: fine frase, 5 parole o una pausa.
      if (!next || line.length >= 5 || /[.!?…]$/.test(w.text) || next.start - w.start > 0.9) {
        cues.push({ start: r2(start + line[0].start), end: r2(start + Math.min(w.end, w.start + 0.9)), text: line.map((x) => x.text).join(" ") });
        line = [];
      }
    });
  }
}
for (let i = 0; i + 512 <= audio.length; i += 512) {
  vad.acceptWaveform(audio.subarray(i, i + 512));
  drain();
}
vad.flush();
drain();
const total = audio.length / RATE;
if (total - last > 0.4) pauses.push([r2(last), r2(total)]);
writeFileSync(target, JSON.stringify(cues, null, 1));
console.log(`${cues.length} captions in ${target}. Audio ${r2(total)}s. Pauses in seconds: ${JSON.stringify(pauses)}`);
