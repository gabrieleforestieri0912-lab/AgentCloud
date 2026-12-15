/**
 * Sessioni di un'azione pianificata: le esecuzioni (`agent_runs`) nate da
 * quello schedule, dal calendario o da "Esegui ora". Servono alla chat
 * (vista Azioni pianificate) e alla pagina Automazioni.
 */
import type { AgentRunRow } from "@/types/agents-db";
import type { createClient } from "@/lib/supabase/server";

export type ScheduleSession = Pick<
  AgentRunRow,
  "id" | "schedule_id" | "status" | "trigger" | "started_at" | "finished_at"
>;

export const SESSIONS_PER_SCHEDULE = 5;

/** Righe già ordinate dalla più recente → al massimo `per` sessioni per schedule. */
export function groupSessions(
  rows: ScheduleSession[],
  per = SESSIONS_PER_SCHEDULE,
): Record<string, ScheduleSession[]> {
  const out: Record<string, ScheduleSession[]> = {};
  for (const row of rows) {
    if (!row.schedule_id) continue;
    const list = (out[row.schedule_id] ??= []);
    if (list.length < per) list.push(row);
  }
  return out;
}

type Client = NonNullable<Awaited<ReturnType<typeof createClient>>>;

/** Client utente (RLS): legge solo le run del tenant. */
export async function loadScheduleSessions(
  client: Client,
  userId: string,
  scheduleIds: string[],
): Promise<Record<string, ScheduleSession[]>> {
  if (scheduleIds.length === 0) return {};
  // shortcut: un'unica query con tetto fisso; uno schedule orario molto attivo
  // può coprire le sessioni vecchie degli altri. Se succede, passare a una RPC
  // con `row_number() over (partition by schedule_id)`.
  const { data } = await client
    .from("agent_runs")
    .select("id, schedule_id, status, trigger, started_at, finished_at")
    .eq("user_id", userId)
    .in("schedule_id", scheduleIds)
    .order("started_at", { ascending: false, nullsFirst: true })
    .limit(300);
  return groupSessions((data ?? []) as ScheduleSession[]);
}
