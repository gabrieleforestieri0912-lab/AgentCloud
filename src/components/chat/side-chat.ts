/**
 * Chat secondaria: domande a parte su un passaggio selezionato di una
 * risposta, senza toccare la conversazione principale.
 */

export type SideTurn = { role: "user" | "assistant"; content: string };

/** Limiti per non spedire al modello risposte enormi come contesto. */
const MAX_SOURCE = 12_000;
const MAX_QUOTE = 1_500;

/**
 * Messaggi per /api/chat. Il primo turno è sempre dell'utente e porta con
 * sé il contesto (risposta originale + passaggio): i provider rifiutano una
 * conversazione che inizia con l'assistente.
 */
export function sideChatMessages(
  source: string,
  quote: string,
  turns: SideTurn[],
): SideTurn[] {
  if (turns.length === 0 || turns[0].role !== "user") return [];
  // Aperta dal launcher: nessun passaggio citato, al più il contesto.
  if (!quote.trim()) {
    if (!source.trim()) return turns;
    const ctx = source.length > MAX_SOURCE ? `${source.slice(0, MAX_SOURCE)}…` : source;
    return [
      { role: "user", content: `Context: earlier in our conversation you wrote this answer:\n\n<answer>\n${ctx}\n</answer>\n\n${turns[0].content}` },
      ...turns.slice(1),
    ];
  }
  const src = source.length > MAX_SOURCE ? `${source.slice(0, MAX_SOURCE)}…` : source;
  const q = quote.slice(0, MAX_QUOTE);
  const quoted = q
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
  const first =
    `Context: earlier in our conversation you wrote this answer:\n\n<answer>\n${src}\n</answer>\n\n` +
    `I'm asking about this passage of it:\n${quoted}\n\n${turns[0].content}`;
  return [{ role: "user", content: first }, ...turns.slice(1)];
}

/**
 * Legge le righe SSE `data: {...}` di /api/chat e consegna il testo man mano.
 * Restituisce il testo completo; lancia un errore se il server ne segnala uno.
 */
export async function readTextStream(
  body: ReadableStream<Uint8Array>,
  onText: (full: string) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const event = parseDataLine(line);
      if (!event) continue;
      if (event.type === "text" && typeof event.content === "string") {
        text += event.content;
        onText(text);
      } else if (event.type === "error") {
        throw new Error(typeof event.message === "string" ? event.message : "stream error");
      }
    }
  }
  return text;
}

export function parseDataLine(
  line: string,
): { type?: string; content?: unknown; message?: unknown } | null {
  if (!line.startsWith("data: ")) return null;
  try {
    const parsed = JSON.parse(line.slice(6));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
