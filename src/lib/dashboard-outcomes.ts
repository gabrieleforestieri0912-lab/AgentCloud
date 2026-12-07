/**
 * Risultati di business della dashboard: tempo risparmiato, azioni
 * completate, prossime esecuzioni e cose da sistemare.
 *
 * Modulo puro (niente DB): la pagina legge le righe e passa qui i dati, così
 * le regole sono testabili e uguali ovunque servano.
 *
 * Il tempo risparmiato è una STIMA dichiarata come tale nell'interfaccia:
 * minuti fissi per richiesta completata e per azione eseguita, valori
 * prudenti rispetto al tempo che la stessa cosa richiede a mano.
 */

export const MINUTES_PER_COMPLETED_RUN = 4;
export const MINUTES_PER_ACTION = 2;

const DONE = new Set(["succeeded", "completed"]);

export type OutcomeRun = {
  id: string;
  agent_slug: string;
  status: string | null;
  tool_calls: number | null;
  started_at: string | null;
  errore?: string | null;
};

export type Outcomes = {
  completedRuns: number;
  actions: number;
  minutesSaved: number;
};

/**
 * Run senza stato (righe legacy della chat, prima della Fase 1) contano come
 * completate: la colonna nasce con default 'running' ma quelle righe sono
 * risposte già consegnate. Una run "running" più vecchia di un giorno è
 * trattata allo stesso modo.
 */
function isCompleted(run: OutcomeRun, now: number): boolean {
  if (!run.status) return true;
  if (DONE.has(run.status)) return true;
  if (run.status === "running" && run.started_at) {
    return now - new Date(run.started_at).getTime() > 24 * 3600 * 1000;
  }
  return false;
}

export function computeOutcomes(runs: readonly OutcomeRun[], now = Date.now()): Outcomes {
  let completedRuns = 0;
  let actions = 0;
  for (const run of runs) {
    if (!isCompleted(run, now)) continue;
    completedRuns += 1;
    actions += Math.max(0, run.tool_calls ?? 0);
  }
  return {
    completedRuns,
    actions,
    minutesSaved: completedRuns * MINUTES_PER_COMPLETED_RUN + actions * MINUTES_PER_ACTION,
  };
}

/** Ore e minuti per il titolo: { hours: 6, minutes: 20 }. */
export function splitMinutes(total: number): { hours: number; minutes: number } {
  const safe = Math.max(0, Math.round(total));
  return { hours: Math.floor(safe / 60), minutes: safe % 60 };
}

export type FixItem =
  | { kind: "failed_run"; runId: string; agentSlug: string; error: string | null; count: number }
  | { kind: "approvals"; count: number }
  | { kind: "integration"; provider: string }
  | { kind: "schedule"; scheduleId: string; name: string; failures: number };

/** Soglia oltre la quale un'automazione che fallisce di fila va segnalata. */
export const SCHEDULE_FAILURE_ALERT = 3;

/**
 * Elenco delle cose da sistemare, dalla più urgente: approvazioni (bloccano
 * lavoro già avviato), automazioni che falliscono di fila, connessioni in
 * errore, poi le run fallite degli ultimi giorni (una riga per agente, con
 * l'errore più recente).
 */
export function buildFixList(input: {
  failedRuns: readonly OutcomeRun[];
  pendingApprovals: number;
  integrationErrors: readonly string[];
  schedules: readonly { id: string; name: string; consecutive_failures: number | null }[];
}): FixItem[] {
  const items: FixItem[] = [];
  if (input.pendingApprovals > 0) items.push({ kind: "approvals", count: input.pendingApprovals });
  for (const s of input.schedules) {
    const failures = s.consecutive_failures ?? 0;
    if (failures >= SCHEDULE_FAILURE_ALERT) {
      items.push({ kind: "schedule", scheduleId: s.id, name: s.name, failures });
    }
  }
  for (const provider of new Set(input.integrationErrors)) items.push({ kind: "integration", provider });
  const byAgent = new Map<string, { run: OutcomeRun; count: number }>();
  for (const run of input.failedRuns) {
    const seen = byAgent.get(run.agent_slug);
    if (!seen) {
      byAgent.set(run.agent_slug, { run, count: 1 });
      continue;
    }
    seen.count += 1;
    if ((run.started_at ?? "") > (seen.run.started_at ?? "")) seen.run = run;
  }
  for (const { run, count } of byAgent.values()) {
    items.push({
      kind: "failed_run",
      runId: run.id,
      agentSlug: run.agent_slug,
      error: run.errore ?? null,
      count,
    });
  }
  return items;
}
