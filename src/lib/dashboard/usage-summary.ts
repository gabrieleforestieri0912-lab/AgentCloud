/** Riepilogo di tempi e token del mese, dalle righe di `agent_runs`. */

export type UsageRow = {
  trigger?: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  started_at: string;
  finished_at?: string | null;
};

export type UsageSource = "chat" | "background" | "schedule";
export type UsageBucket = {
  runs: number;
  tokens: number;
  ms: number;
  /** Media sulle sole run con una durata: quelle vecchie non l'hanno. */
  avgMs: number | null;
  avgTokens: number | null;
};

/** Durata della run, `null` se in corso o registrata prima che si misurasse. */
export function runDurationMs(row: Pick<UsageRow, "started_at" | "finished_at">): number | null {
  if (!row.finished_at) return null;
  const ms = Date.parse(row.finished_at) - Date.parse(row.started_at);
  return ms > 0 ? ms : null;
}

export function usageSource(trigger: string | null | undefined): UsageSource {
  if (trigger === "delegation") return "background";
  return trigger === "schedule" ? "schedule" : "chat";
}

export function summarizeRuns(rows: UsageRow[]): Record<UsageSource | "all", UsageBucket> {
  const empty = () => ({ runs: 0, tokens: 0, ms: 0, timed: 0 });
  const acc = { all: empty(), chat: empty(), background: empty(), schedule: empty() };
  for (const row of rows) {
    const ms = runDurationMs(row);
    const tokens = (row.input_tokens ?? 0) + (row.output_tokens ?? 0);
    for (const bucket of [acc.all, acc[usageSource(row.trigger)]]) {
      bucket.runs += 1;
      bucket.tokens += tokens;
      if (ms !== null) {
        bucket.ms += ms;
        bucket.timed += 1;
      }
    }
  }
  const close = (b: ReturnType<typeof empty>): UsageBucket => ({
    runs: b.runs,
    tokens: b.tokens,
    ms: b.ms,
    avgMs: b.timed ? b.ms / b.timed : null,
    avgTokens: b.runs ? Math.round(b.tokens / b.runs) : null,
  });
  return {
    all: close(acc.all),
    chat: close(acc.chat),
    background: close(acc.background),
    schedule: close(acc.schedule),
  };
}
