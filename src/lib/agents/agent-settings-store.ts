/**
 * Lettura e scrittura delle impostazioni per agente (`user_preferences`,
 * chiave `agent_settings:<slug>`). Lato server, client admin con filtro
 * esplicito per utente. Best-effort: se il DB non risponde valgono i default,
 * così un'esecuzione non si blocca per una preferenza illeggibile.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import {
  AGENT_SETTINGS_DEFAULTS,
  agentSettingsKey,
  sanitizeAgentSettings,
  type AgentSettings,
} from "./agent-settings";

export async function readAgentSettings(userId: string, agentSlug: string): Promise<AgentSettings> {
  const db = createAdminClient();
  if (!db) return AGENT_SETTINGS_DEFAULTS;
  try {
    const { data } = await db
      .from("user_preferences")
      .select("value")
      .eq("user_id", userId)
      .eq("key", agentSettingsKey(agentSlug))
      .maybeSingle();
    return sanitizeAgentSettings((data as { value?: unknown } | null)?.value);
  } catch {
    return AGENT_SETTINGS_DEFAULTS;
  }
}

export async function writeAgentSettings(
  userId: string,
  agentSlug: string,
  settings: AgentSettings,
): Promise<boolean> {
  const db = createAdminClient();
  if (!db) return false;
  const { error } = await db.from("user_preferences").upsert(
    {
      user_id: userId,
      key: agentSettingsKey(agentSlug),
      value: sanitizeAgentSettings(settings),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,key" },
  );
  return !error;
}
