/**
 * Limiti a finestra degli abbonati (puro, senza DB): 5 ore e settimana.
 *
 * Stanno DENTRO il budget mensile del piano e servono a non bruciarlo tutto
 * insieme. Le quote sono larghe apposta: 4 settimane da 1/4 coprono il mese,
 * quindi chi ha pagato i crediti li può usare tutti.
 *
 * - 5 ore: parte dal primo messaggio e si azzera 5 ore dopo;
 * - settimana: blocchi di 7 giorni dall'inizio del periodo di abbonamento.
 */

const HOUR_MS = 60 * 60 * 1000;
export const SESSION_MS = 5 * HOUR_MS;
const WEEK_MS = 7 * 24 * HOUR_MS;

export const WEEKLY_SHARE = 1 / 4;
export const SESSION_SHARE = 1 / 8;

export type UsageWindow = {
  used: number;
  limit: number;
  /** Quota consumata, 0..1 (oltre 1 se l'ultima risposta ha sforato). */
  ratio: number;
  /** Null quando la finestra non è ancora partita. */
  resetAt: string | null;
};

export type UsageWindows = { session: UsageWindow; weekly: UsageWindow };

export type TimedUsage = { at: string; tokens: number };

export function weekStart(periodStart: string, now: Date): Date {
  const start = Date.parse(periodStart);
  const weeks = Math.max(0, Math.floor((now.getTime() - start) / WEEK_MS));
  return new Date(start + weeks * WEEK_MS);
}

/** `runs`: consumi da `weekStart` in poi, dal più vecchio al più recente. */
export function computeUsageWindows(input: {
  monthlyLimit: number;
  periodStart: string;
  periodEnd: string | null;
  runs: TimedUsage[];
  now: Date;
}): UsageWindows {
  const now = input.now.getTime();

  let sessionStart: number | null = null;
  let sessionUsed = 0;
  let weeklyUsed = 0;
  for (const run of input.runs) {
    const at = Date.parse(run.at);
    if (sessionStart === null || at >= sessionStart + SESSION_MS) {
      sessionStart = at;
      sessionUsed = 0;
    }
    sessionUsed += run.tokens;
    weeklyUsed += run.tokens;
  }
  const sessionEnd = sessionStart === null ? null : sessionStart + SESSION_MS;
  const sessionActive = sessionEnd !== null && now < sessionEnd;

  // Il rinnovo del piano apre comunque una settimana nuova.
  const weekEnd = weekStart(input.periodStart, input.now).getTime() + WEEK_MS;
  const periodEnd = input.periodEnd ? Date.parse(input.periodEnd) : NaN;
  const weeklyReset = periodEnd > now ? Math.min(weekEnd, periodEnd) : weekEnd;

  const window = (used: number, share: number, resetAt: number | null): UsageWindow => {
    const limit = Math.round(input.monthlyLimit * share);
    return {
      used,
      limit,
      ratio: limit > 0 ? used / limit : 0,
      resetAt: resetAt === null ? null : new Date(resetAt).toISOString(),
    };
  };
  return {
    session: window(sessionActive ? sessionUsed : 0, SESSION_SHARE, sessionActive ? sessionEnd : null),
    weekly: window(weeklyUsed, WEEKLY_SHARE, weeklyReset),
  };
}

/** La finestra che blocca, se c'è: la settimana prima, perché dura di più. */
export function exhaustedWindow(windows: UsageWindows): "weekly" | "session" | null {
  if (windows.weekly.ratio >= 1) return "weekly";
  if (windows.session.ratio >= 1) return "session";
  return null;
}

/** Attesa in parole ("3 ore", "2 giorni"): il server non sa il fuso di chi legge. */
export function formatWait(resetAt: string, locale: string, now: Date): string {
  const ms = Math.max(0, Date.parse(resetAt) - now.getTime());
  const [value, unit] =
    ms > 48 * HOUR_MS
      ? [Math.ceil(ms / (24 * HOUR_MS)), "day"]
      : ms > HOUR_MS
        ? [Math.ceil(ms / HOUR_MS), "hour"]
        : [Math.max(1, Math.ceil(ms / 60_000)), "minute"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(value);
}
