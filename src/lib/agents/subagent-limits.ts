/**
 * Limiti dei subagenti della chat: quanti, quanti passi, quanti crediti.
 *
 * Modulo puro, usato sia dalle route (che applicano passi e crediti) sia
 * dalla pagina (che applica il numero di subagenti). I valori stanno in un
 * posto solo: cambiarli qui li cambia ovunque, prompt compreso.
 */

import type { LLMToolResult, LLMToolUse } from "@/lib/llm";

/** Subagenti al lavoro insieme nella stessa conversazione. */
export const SUBAGENT_MAX_RUNNING = 3;
/** Subagenti avviabili per un messaggio dell'utente. */
export const SUBAGENT_MAX_PER_TURN = 6;
/** Giri di strumenti di un subagente per compito. */
export const SUBAGENT_MAX_STEPS = 8;
/** Crediti di un subagente per compito. */
export const SUBAGENT_CREDIT_BUDGET = 50;
/** 1 credito = 1.000 token (vedi `TOKENS_PER_CREDIT` in billing/plan-change). */
export const SUBAGENT_TOKENS_PER_CREDIT = 1_000;
export const SUBAGENT_TOKEN_BUDGET = SUBAGENT_CREDIT_BUDGET * SUBAGENT_TOKENS_PER_CREDIT;

export type SubagentLimit = "steps" | "credits";

/**
 * Consumo di un compito, portato dentro il token firmato quando la run si
 * ferma (approvazione o strumento del client): alla ripresa il conteggio
 * continua da qui e il client non può azzerarlo.
 */
export type SubagentCarry = {
  /** token in ingresso */
  i: number;
  /** token in uscita */
  o: number;
  /** giri di strumenti */
  s: number;
};

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

/** Legge il consumo da un token: forma sconosciuta = nessun consumo. */
export function parseSubagentCarry(raw: unknown): SubagentCarry | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  return { i: count(v.i), o: count(v.o), s: count(v.s) };
}

export type SubagentMeter = {
  addUsage(usage: { inputTokens: number; outputTokens: number }): void;
  addStep(): void;
  /** Limite raggiunto, o `null` se il subagente può usare altri strumenti. */
  limit(): SubagentLimit | null;
  /** Il subagente è già stato avvisato di chiudere. */
  wrappedUp: boolean;
  tokens(): { input: number; output: number };
  steps(): number;
  carry(): SubagentCarry;
};

export function createSubagentMeter(
  carried?: SubagentCarry | null,
  limits: { maxSteps?: number; tokenBudget?: number } = {},
): SubagentMeter {
  const maxSteps = limits.maxSteps ?? SUBAGENT_MAX_STEPS;
  const tokenBudget = limits.tokenBudget ?? SUBAGENT_TOKEN_BUDGET;
  let input = carried?.i ?? 0;
  let output = carried?.o ?? 0;
  let steps = carried?.s ?? 0;
  return {
    wrappedUp: false,
    addUsage(usage) {
      input += count(usage.inputTokens);
      output += count(usage.outputTokens);
    },
    addStep() {
      steps += 1;
    },
    limit() {
      if (input + output >= tokenBudget) return "credits";
      if (steps >= maxSteps) return "steps";
      return null;
    },
    tokens: () => ({ input, output }),
    steps: () => steps,
    carry: () => ({ i: input, o: output, s: steps }),
  };
}

const WRAP_UP: Record<SubagentLimit, string> = {
  steps:
    "Not executed: you reached the step limit for this task. Do not call any more tools. Write your final report now with what you have, and say clearly what is missing.",
  credits:
    "Not executed: you reached the credit budget for this task. Do not call any more tools. Write your final report now with what you have, and say clearly what is missing.",
};

/** Risposta agli strumenti chiesti oltre il limite: nessuno viene eseguito. */
export function subagentWrapUpResults(uses: Array<Pick<LLMToolUse, "id">>, limit: SubagentLimit): LLMToolResult[] {
  return uses.map((use) => ({ id: use.id, content: WRAP_UP[limit] }));
}
