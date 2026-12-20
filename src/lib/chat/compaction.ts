/**
 * Trascrizione da riassumere per la compattazione della chat.
 *
 * La parte vecchia di una conversazione può superare la finestra del
 * modello che la riassume: si tiene il riepilogo precedente (che contiene
 * già la storia più lontana) e i messaggi più recenti che ci stanno,
 * scartando i più vecchi. Un messaggio enorme si taglia tenendo la fine.
 */

import type { MemoryMessage } from "@/lib/memory/types";

/** Lunghezza massima di un singolo messaggio nella trascrizione. */
const MAX_MESSAGE_CHARS = 20_000;

const tail = (text: string, max: number) => (text.length > max ? text.slice(text.length - Math.max(0, max)) : text);

export function fitTranscript(
  previousSummary: string | null,
  messages: { role: "user" | "assistant"; content: string }[],
  maxChars: number,
): MemoryMessage[] {
  const summary = previousSummary?.trim() ? tail(previousSummary.trim(), maxChars) : null;
  let budget = maxChars - (summary?.length ?? 0);
  const kept: MemoryMessage[] = [];
  for (let i = messages.length - 1; i >= 0; i--) {
    const content = tail(messages[i].content, MAX_MESSAGE_CHARS);
    if (content.length > budget) {
      // Nemmeno l'ultimo messaggio ci sta: lo si taglia invece di non
      // mandare niente.
      if (kept.length === 0 && budget > 0) kept.unshift({ role: messages[i].role, content: tail(content, budget) });
      break;
    }
    kept.unshift({ role: messages[i].role, content });
    budget -= content.length;
  }
  return summary ? [{ role: "assistant", content: summary }, ...kept] : kept;
}

/** Messaggi al massimo in una richiesta di compattazione. */
export const MAX_COMPACT_MESSAGES = 400;

/** Caratteri al massimo inviati dal browser (sotto il limite del corpo su Vercel). */
export const MAX_COMPACT_REQUEST_CHARS = 1_000_000;

/** Tetto fisso della trascrizione riassunta, qualunque sia il modello. */
export const MAX_TRANSCRIPT_CHARS = 200_000;

/**
 * Messaggi da mandare a /api/chat/compact: i più recenti, entro un numero e
 * una dimensione massimi. Una chat lunghissima resta compattabile invece di
 * fallire a ogni invio; la parte scartata era comunque la più vecchia.
 */
export function capCompactMessages<T extends { content: string }>(
  messages: T[],
  maxMessages = MAX_COMPACT_MESSAGES,
  maxChars = MAX_COMPACT_REQUEST_CHARS,
): T[] {
  const recent = messages.slice(-maxMessages);
  let size = 0;
  let start = recent.length;
  while (start > 0 && (start === recent.length || size + recent[start - 1].content.length <= maxChars)) {
    size += recent[start - 1].content.length;
    start--;
  }
  return recent.slice(start);
}

/** Caratteri della trascrizione: metà della finestra, con un tetto fisso. */
export function transcriptBudget(window: number): number {
  return Math.min(window * 2, MAX_TRANSCRIPT_CHARS);
}

/**
 * La memoria a breve termine del server (riassunto rifatto a ogni richiesta)
 * si salta solo per la chat di un utente con sessione, che compatta nel
 * browser. Per tutti gli altri resta; e resta comunque come rete di sicurezza
 * quando la cronologia supera il 90% della finestra.
 */
export function serverShortTermMemoryNeeded(input: {
  fromChatCompaction: boolean;
  signedIn: boolean;
  historyTokens: number;
  window: number;
}): boolean {
  if (!input.fromChatCompaction || !input.signedIn) return true;
  return input.historyTokens > input.window * 0.9;
}
