/**
 * Suoni di AgentCloud, sintetizzati sul momento (nessun file da scaricare).
 *
 * Una sola voce per tutti: la lamella di legno di una kalimba, cioè un tono
 * puro con due armoniche lontane che si spengono subito e il colpetto del
 * martelletto. Cambiano solo le note, così i tre suoni restano una famiglia.
 */
import { pushPreference } from "./preferences-sync";

export const SOUND_EVENTS = ["done", "artifact", "notification"] as const;
export type SoundEvent = (typeof SOUND_EVENTS)[number];
export type SoundPrefs = { on: boolean; volume: number } & Record<SoundEvent, boolean>;

const KEY = "agentcloud_sounds";
const LAST_RUNG_KEY = "agentcloud_sounds_last_notification";
export const DEFAULT_SOUNDS: SoundPrefs = { on: true, volume: 50, done: true, artifact: true, notification: true };

export function parseSoundPrefs(raw: string | null): SoundPrefs {
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<SoundPrefs>;
    const flag = (key: "on" | SoundEvent) => (typeof v[key] === "boolean" ? v[key] : DEFAULT_SOUNDS[key]);
    const volume = typeof v.volume === "number" && Number.isFinite(v.volume) ? Math.min(100, Math.max(0, Math.round(v.volume))) : DEFAULT_SOUNDS.volume;
    return { on: flag("on"), volume, done: flag("done"), artifact: flag("artifact"), notification: flag("notification") };
  } catch {
    return DEFAULT_SOUNDS;
  }
}

export function readSoundPrefs(): SoundPrefs {
  try {
    return parseSoundPrefs(window.localStorage.getItem(KEY));
  } catch {
    return DEFAULT_SOUNDS;
  }
}

export function saveSoundPrefs(prefs: SoundPrefs): void {
  const value = JSON.stringify(prefs);
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // Storage non disponibile: resta la copia sul server.
  }
  pushPreference(KEY, value);
}

/** Note di ogni suono: frequenza, ritardo in secondi, forza, durata della coda. */
const NOTES: Record<SoundEvent, [hz: number, at: number, gain: number, tail: number][]> = {
  // Lavoro finito: due note che salgono e si chiudono (sol, do).
  done: [
    [392, 0, 0.7, 0.55],
    [523.25, 0.13, 0.85, 0.9],
  ],
  // Artefatto pronto: un appoggio basso e un arpeggio aperto (do, sol, re, mi).
  artifact: [
    [130.81, 0, 0.6, 0.5],
    [392, 0.05, 0.55, 0.6],
    [587.33, 0.15, 0.6, 0.7],
    [659.25, 0.27, 0.75, 1.2],
  ],
  // Notifica: un tocco solo, alto e breve.
  notification: [[783.99, 0, 0.6, 0.5]],
};

let context: AudioContext | null = null;
let lastPlayedAt = 0;

function pluck(ctx: AudioContext, out: AudioNode, [hz, at, gain, tail]: (typeof NOTES)["done"][number]): void {
  const start = ctx.currentTime + 0.02 + at;
  // Fondamentale, poi le due armoniche inarmoniche della lamella.
  for (const [ratio, level, decay] of [
    [1, 1, 1],
    [3.93, 0.16, 0.28],
    [9.6, 0.05, 0.1],
  ]) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.value = hz * ratio;
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain * level, start + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + tail * decay);
    osc.connect(amp).connect(out);
    osc.start(start);
    osc.stop(start + tail * decay + 0.05);
  }
  // Il colpetto: 12 ms di rumore filtrato, appena percepibile.
  const noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.012), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const tap = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  tap.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  amp.gain.value = gain * 0.18;
  tap.connect(filter).connect(amp).connect(out);
  tap.start(start);
}

function render(event: SoundEvent, volume: number): void {
  if (!context) return;
  const master = context.createGain();
  const warm = context.createBiquadFilter();
  warm.type = "lowpass";
  warm.frequency.value = 5200;
  // L'orecchio sente in scala logaritmica: il quadrato rende il cursore uniforme.
  master.gain.value = (volume / 100) ** 2 * 0.5;
  warm.connect(master).connect(context.destination);
  for (const note of NOTES[event]) pluck(context, warm, note);
  window.setTimeout(() => master.disconnect(), 2500);
}

/** Ascolto dalle impostazioni: è un clic, quindi suona sempre. */
export function previewSound(event: SoundEvent, volume: number): void {
  context ??= new AudioContext();
  void context.resume().then(() => render(event, volume));
}

/** Suona se l'utente lo vuole e se il browser lo permette (serve un gesto sulla pagina). */
export function playSound(event: SoundEvent): void {
  const prefs = readSoundPrefs();
  if (!prefs.on || !prefs[event] || prefs.volume === 0) return;
  if (!navigator.userActivation?.hasBeenActive) return;
  // Un lavoro finito porta spesso con sé una notifica: ne basta uno.
  if (Date.now() - lastPlayedAt < 4000) return;
  lastPlayedAt = Date.now();
  previewSound(event, prefs.volume);
}

/** Notifica in arrivo: con più schede aperte la suona solo la prima che la vede. */
export function playNotificationOnce(id: string): void {
  try {
    if (window.localStorage.getItem(LAST_RUNG_KEY) === id) return;
    window.localStorage.setItem(LAST_RUNG_KEY, id);
  } catch {
    // Storage non disponibile: al massimo suonano due schede.
  }
  playSound("notification");
}
