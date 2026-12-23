/**
 * Contatori del piano gratuito.
 *
 * Chi è abbonato (user_agents.status = 'active') non passa da qui.
 * Admin e beta_tester/internal_qa bypassano.
 *  - Utente autenticato: prova (vedi trial.ts), dove il consumo è il numero di
 *    `agent_runs` (getMessagesUsedSince); poi piano Free, dove sono i loro
 *    token (getFreeCreditsUsedSince).
 *  - Ospite (demo): 5 messaggi al giorno, reset alla mezzanotte UTC.
 *    Al superamento il server risponde 402 FREE_LIMIT_REACHED.
 *  - Anonimo: conteggio distribuito su `rate_limits` con bucket `free-chat`
 *    chiave `${ip}` e window_start = inizio giorno UTC. Fallback in-memory
 *    se Supabase non è configurato.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { dayStartUTC } from "@/lib/billing/free-window";
import { TOKENS_PER_CREDIT } from "@/lib/billing/plan-change";

export { FREE_MESSAGES_PER_DAY, FREE_MESSAGES_PER_AGENT } from "@/lib/billing/free-window";
export {
  dayStartUTC,
  getNextResetAt,
  getRemainingFreeMessages,
  hasReachedFreeLimit,
} from "@/lib/billing/free-window";

// Fallback in-memory per anonimi quando Supabase non è disponibile.
// Chiave con giorno UTC così il reset giornaliero vale anche in-memory.
const anonMemory = new Map<string, number>();

function anonKey(ip: string) {
  return `${dayStartUTC().toISOString()}::${ip}`;
}

async function getDb() {
  return createAdminClient() ?? (await createClient());
}

/**
 * Conta i messaggi gratuiti già usati OGGI dall'utente (tutti gli agenti).
 * Per anonimi usa ip.
 */
export async function getFreeMessagesUsed(userId: string, ip?: string): Promise<number> {
  const db = await getDb();
  const dayStart = dayStartUTC().toISOString();

  // Utente autenticato: conta le runs di oggi su agent_runs (tutti gli agenti)
  if (userId && userId !== "anonymous") {
    if (!db) return 0;
    const { count } = await db
      .from("agent_runs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("started_at", dayStart);
    return count ?? 0;
  }

  // Anonimo: rate_limits con window = giorno UTC corrente
  if (ip && db) {
    try {
      const { data } = await db
        .from("rate_limits")
        .select("count")
        .eq("bucket", "free-chat")
        .eq("key", ip)
        .eq("window_start", dayStart)
        .maybeSingle();
      if (data && typeof (data as { count: number }).count === "number") {
        return (data as { count: number }).count;
      }
    } catch {
      // fallback memory
    }
  }

  if (ip) return anonMemory.get(anonKey(ip)) ?? 0;
  return 0;
}

/**
 * Messaggi agli agenti inviati da `since` in poi: il consumo della prova
 * gratuita (vedi lib/billing/trial.ts).
 */
export async function getMessagesUsedSince(userId: string, since: Date): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const { count } = await db
    .from("agent_runs")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("started_at", since.toISOString());
  return count ?? 0;
}

/**
 * Crediti del piano Free consumati da `since` in poi. `lastRuns` limita il
 * conto alle run più recenti: quelle prima erano ancora coperte dalla prova.
 */
export async function getFreeCreditsUsedSince(
  userId: string,
  since: Date,
  lastRuns = Infinity,
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const { data } = await db
    .from("agent_runs")
    .select("input_tokens, output_tokens")
    .eq("user_id", userId)
    .gte("started_at", since.toISOString())
    .order("started_at", { ascending: false });
  // Almeno 1 credito a run: senza i token dal provider resterebbe gratis.
  return (data ?? []).slice(0, lastRuns).reduce(
    (sum, run) =>
      sum + Math.max(1, Math.ceil(((run.input_tokens || 0) + (run.output_tokens || 0)) / TOKENS_PER_CREDIT)),
    0,
  );
}

/** Data di registrazione dell'utente (profiles.created_at), o null. */
export async function getSignupDate(userId: string): Promise<Date | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const { data } = await db
      .from("profiles")
      .select("created_at")
      .eq("id", userId)
      .maybeSingle();
    const raw = (data as { created_at?: string | null } | null)?.created_at;
    if (!raw) return null;
    const date = new Date(raw);
    return Number.isFinite(date.getTime()) ? date : null;
  } catch {
    return null;
  }
}

/**
 * Incrementa il contatore anonimo dopo una run riuscita (finestra = giorno UTC).
 * Per utenti autenticati il conteggio avviene via agent_runs, quindi non serve.
 */
export async function incrementAnonymousFreeCount(ip: string): Promise<void> {
  const db = await getDb();
  if (db) {
    try {
      // window_start = mezzanotte UTC: il conteggio si azzera ogni giorno
      const windowStart = dayStartUTC().toISOString();
      await db.rpc("bump_rate_limit", {
        p_bucket: "free-chat",
        p_key: ip,
        p_window_start: windowStart,
      });
      return;
    } catch {
      // fallback
    }
  }
  anonMemory.set(anonKey(ip), (anonMemory.get(anonKey(ip)) ?? 0) + 1);
}
