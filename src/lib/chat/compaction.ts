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
