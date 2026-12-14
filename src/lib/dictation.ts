/**
 * Scelte della dettatura, separate dal componente per poterle testare.
 * Client-safe.
 */

export type DictationEngine = "speech" | "record";

/**
 * Motore da usare. Il riconoscimento del browser (Web Speech) è gratuito e
 * mostra il testo mentre parli, ma esiste solo in Chrome/Edge/Safari e
 * nell'app desktop (Electron) c'è l'oggetto senza il servizio di Google:
 * ogni avvio finisce in errore "network". Lì si registra e si trascrive
 * sul server.
 */
export function pickEngine(env: { speech: boolean; recorder: boolean; desktop: boolean }): DictationEngine | null {
  if (env.speech && !env.desktop) return "speech";
  if (env.recorder) return "record";
  return null;
}

/** Cosa fare quando Web Speech si ferma con un errore. */
export function onSpeechError(error: string): "record" | "denied" | "ignore" {
  if (error === "not-allowed") return "denied";
  if (error === "no-speech" || error === "aborted") return "ignore";
  // network, service-not-allowed, language-not-supported, audio-capture…
  return "record";
}

/** Lingua per il riconoscimento: quella del browser se coincide con l'app. */
export function dictationLanguage(locale: string, browserLanguage: string | undefined): string {
  if (browserLanguage?.toLowerCase().startsWith(locale.toLowerCase())) return browserLanguage;
  return locale;
}

/** Primo formato audio che il browser sa registrare (Safari non ha webm). */
export function recorderMimeType(isSupported: (type: string) => boolean): string {
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find(isSupported) ?? "";
}
