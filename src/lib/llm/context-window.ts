import { estimateTokens } from "@/lib/memory/similarity";

/**
 * Finestra di contesto del modello e misura del contesto di un turno.
 *
 * Perché esiste: la chat compatta la conversazione quando si avvicina al
 * limite del modello (vedi `components/chat/context-compaction.ts`), e
 * l'indicatore del contesto mostra quanto spazio usano prompt di sistema e
 * strumenti. Il gateway non dice quanto è grande la finestra: la si ricava
 * dalla famiglia del modello, con un override facoltativo
 * (`LLM_CONTEXT_WINDOW`) per i modelli che la tabella non conosce.
 */

/** Finestra usata quando il modello non è riconosciuto. */
export const DEFAULT_CONTEXT_WINDOW = 128_000;

/** Famiglie note, dalla più specifica: sottostringa del nome → token. */
const KNOWN_WINDOWS: ReadonlyArray<readonly [string, number]> = [
  ["gemini", 1_000_000],
  ["gpt-4.1", 1_000_000],
  ["claude", 200_000],
];

/** Token di contesto del modello; `override` vince se è un intero positivo. */
export function contextWindowFor(
  model: string,
  override: string | undefined = process.env.LLM_CONTEXT_WINDOW,
): number {
  const forced = Number(override);
  if (override && Number.isInteger(forced) && forced > 0) return forced;
  const name = (model || "").toLowerCase();
  const known = KNOWN_WINDOWS.find(([family]) => name.includes(family));
  return known ? known[1] : DEFAULT_CONTEXT_WINDOW;
}

/** Misura del contesto fisso di un turno, inviata al browser con `done`. */
export type ContextSnapshot = {
  /** Finestra del modello, in token. */
  window: number;
  /** Token stimati del prompt di sistema. */
  system: number;
  /** Token stimati delle definizioni degli strumenti. */
  tools: number;
};

export function contextSnapshot(
  model: string,
  system: string,
  tools: unknown[],
  override?: string,
): ContextSnapshot {
  return {
    window: contextWindowFor(model, override ?? process.env.LLM_CONTEXT_WINDOW),
    system: estimateTokens(system),
    tools: tools.length > 0 ? estimateTokens(JSON.stringify(tools)) : 0,
  };
}
