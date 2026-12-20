/**
 * Compattazione del contesto della chat: logica pura, senza React.
 *
 * Perché esiste: la cronologia vive nel browser e a ogni messaggio viene
 * rimandata per intero. Quando la stima del prossimo invio supera l'80%
 * della finestra del modello (o con /compatta), i messaggi più vecchi
 * diventano un riepilogo scritto dall'AI, salvato come divisore
 * `systemKind: "compact"` nella conversazione. Da lì in poi le API ricevono
 * solo i messaggi dopo il divisore più il riepilogo (campo
 * `contextSummary`), così la chat non si riempie e il riepilogo si fa una
 * volta sola. I messaggi riassunti restano visibili sopra il divisore.
 */

import { DEFAULT_CONTEXT_WINDOW, type ContextSnapshot } from "@/lib/llm/context-window";
import { estimateTokens } from "@/lib/memory/similarity";
import type { LocalMessage } from "./chat-model";

export { DEFAULT_CONTEXT_WINDOW };

/** Quota della finestra oltre la quale la chat si compatta da sola. */
export const COMPACT_THRESHOLD = 0.8;

/** Messaggi più recenti che restano alla lettera dopo la compattazione. */
export const KEEP_RECENT_MESSAGES = 4;

const isCompactDivider = (m: LocalMessage) => m.role === "system" && m.systemKind === "compact";

/** Cosa riceve l'AI: il riepilogo più recente e i messaggi dopo di lui. */
export function apiView(messages: LocalMessage[]): { summary: string | null; history: LocalMessage[] } {
  let start = 0;
  let summary: string | null = null;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (isCompactDivider(messages[i]) && messages[i].summary) {
      start = i + 1;
      summary = messages[i].summary ?? null;
      break;
    }
  }
  return { summary, history: messages.slice(start).filter((m) => m.role !== "system") };
}

export type ContextUsage = {
  window: number;
  messages: number;
  summary: number;
  system: number;
  tools: number;
  used: number;
  ratio: number;
};

/** Stima del contesto del prossimo invio (4 caratteri ≈ 1 token). */
export function contextUsage(
  messages: LocalMessage[],
  snapshot?: ContextSnapshot,
  pendingText = "",
): ContextUsage {
  const { summary, history } = apiView(messages);
  const messageTokens =
    history.reduce((total, m) => total + estimateTokens(m.content), 0) + estimateTokens(pendingText);
  const summaryTokens = estimateTokens(summary ?? "");
  const system = snapshot?.system ?? 0;
  const tools = snapshot?.tools ?? 0;
  const window = snapshot?.window && snapshot.window > 0 ? snapshot.window : DEFAULT_CONTEXT_WINDOW;
  const used = messageTokens + summaryTokens + system + tools;
  return { window, messages: messageTokens, summary: summaryTokens, system, tools, used, ratio: used / window };
}

/** Compattazione automatica: solo con una misura del server e oltre la soglia. */
export function shouldAutoCompact(usage: ContextUsage, snapshot?: ContextSnapshot): boolean {
  return Boolean(snapshot) && usage.ratio >= COMPACT_THRESHOLD;
}

/** Messaggi da riassumere, o null se la conversazione è ancora corta. */
export function compactionPlan(
  messages: LocalMessage[],
): { previousSummary: string | null; toSummarize: LocalMessage[]; lastId: string } | null {
  const { summary, history } = apiView(messages);
  if (history.length < KEEP_RECENT_MESSAGES + 2) return null;
  const toSummarize = history.slice(0, history.length - KEEP_RECENT_MESSAGES);
  return { previousSummary: summary, toSummarize, lastId: toSummarize[toSummarize.length - 1].id };
}

/** Inserisce il divisore subito dopo l'ultimo messaggio riassunto. */
export function insertCompactDivider(
  messages: LocalMessage[],
  lastId: string,
  divider: LocalMessage,
): LocalMessage[] {
  const index = messages.findIndex((m) => m.id === lastId);
  if (index < 0) return [...messages, divider];
  return [...messages.slice(0, index + 1), divider, ...messages.slice(index + 1)];
}
