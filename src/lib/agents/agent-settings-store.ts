/**
 * Lettura e scrittura delle impostazioni per agente (`user_preferences`,
 * chiave `agent_settings:<slug>`). Lato server, client admin con filtro
 * esplicito per utente. Best-effort: se il DB non risponde valgono i default,
 * così un'esecuzione non si blocca per una preferenza illeggibile.
 */

import type { AgentNames } from "@/lib/agents";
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

/** Nomi dati dall'utente ai suoi agenti (slug → nome), solo quelli scelti. */
export async function readAgentNames(userId: string): Promise<AgentNames> {
  const db = createAdminClient();
  if (!db) return {};
  try {
    const { data } = await db
      .from("user_preferences")
      .select("key, value")
      .eq("user_id", userId)
      .like("key", `${agentSettingsKey("")}%`);
    const names: AgentNames = {};
    for (const row of (data ?? []) as { key: string; value: unknown }[]) {
      const name = sanitizeAgentSettings(row.value).customName;
      if (name) names[row.key.slice(agentSettingsKey("").length)] = name;
    }
    return names;
  } catch {
    return {};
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
