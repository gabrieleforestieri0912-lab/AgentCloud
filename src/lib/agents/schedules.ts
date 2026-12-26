/**
 * Creazione di un'azione pianificata: le stesse regole per la pagina
 * (`POST /api/agents/schedules`) e per lo strumento `create_schedule` in chat.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { nextRuns, validateScheduleInput } from "@/lib/agents/cron";
import type { AgentScheduleRow } from "@/types/agents-db";

const NAME_MAX = 120;
const MAX_SCHEDULES_PER_USER = 50;

export type CreateScheduleResult =
  | { ok: true; schedule: AgentScheduleRow }
  | { ok: false; status: number; error: string; message?: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function createSchedule(
  client: SupabaseClient,
  userId: string,
  body: Record<string, unknown>,
): Promise<CreateScheduleResult> {
  const name = text(body.name);
  const agentSlug = text(body.agentSlug);
  const instructions = text(body.instructions);
  const cron = text(body.cron);
  const timezone = text(body.timezone) || "Europe/Rome";

  if (!name || name.length > NAME_MAX) return { ok: false, status: 400, error: "name_invalid" };
  if (!instructions) return { ok: false, status: 400, error: "instructions_required" };
  if (instructions.length > 8_000) return { ok: false, status: 400, error: "instructions_too_long" };
  const validation = validateScheduleInput(cron, timezone);
  if (!validation.ok) return { ok: false, status: 400, error: validation.code, message: validation.message };

  // L'agente deve essere davvero dell'utente (con il client utente la RLS fa
  // già metà del lavoro; il filtro esplicito vale anche per la service role).
  const { data: owned, error: ownedError } = await client
    .from("user_agents")
    .select("agent_slug")
    .eq("user_id", userId)
    .eq("agent_slug", agentSlug)
    .eq("status", "active")
    .maybeSingle();
  if (ownedError) return { ok: false, status: 500, error: "db_unavailable" };
  if (!owned) return { ok: false, status: 400, error: "agent_not_owned" };

  // Tetto di difesa: 50 schedule per utente (beta).
  const { count } = await client
    .from("agent_schedules")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", userId);
  if ((count ?? 0) >= MAX_SCHEDULES_PER_USER) return { ok: false, status: 429, error: "schedules_limit" };

  let upcoming: string[];
  try {
    upcoming = nextRuns(cron, timezone, 1);
  } catch {
    return { ok: false, status: 400, error: "cron_invalid" };
  }

  const { data, error } = await client
    .from("agent_schedules")
    .insert({
      tenant_id: userId,
      agent_slug: agentSlug,
      name,
      instructions,
      cron,
      timezone,
      status: "active",
      next_run_at: upcoming[0],
      created_by: userId,
    })
    .select("*")
    .single();
  if (error) return { ok: false, status: 500, error: "db_unavailable" };
  return { ok: true, schedule: data as AgentScheduleRow };
}
