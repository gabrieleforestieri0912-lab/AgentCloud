import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Stato di installazione delle competenze per un agente.
 *
 * Serve alla pagina agente (e alla dashboard) per non mostrare "Installa" a
 * chi ha già installato. La query va su `installed_skills` filtrata per
 * `account_id`: senza sessione non si legge nulla e la UI mostra la scheda in
 * sola lettura, che è il comportamento giusto per un visitatore.
 */

export type InstalledSkillState = {
  slug: string;
  installed: boolean;
  enabled: boolean;
};

export type AccountSkillForAgent = {
  slug: string;
  name: string;
  description: string;
  risk_level: string;
  agent_target: "all" | "agent";
  agent_slug: string | null;
};

/** Skill personali applicate automaticamente all'agente corrente. */
export async function getAccountSkillsForAgent(
  accountId: string | null,
  agentSlug: string,
): Promise<AccountSkillForAgent[]> {
  if (!accountId) return [];

  const admin = createAdminClient();
  if (!admin) return [];

  const [global, specific] = await Promise.all([
    admin
      .from("skills")
      .select("slug, name, description, risk_level, agent_target, agent_slug")
      .eq("account_id", accountId)
      .eq("owner", "user")
      .eq("status", "published")
      .eq("agent_target", "all"),
    admin
      .from("skills")
      .select("slug, name, description, risk_level, agent_target, agent_slug")
      .eq("account_id", accountId)
      .eq("owner", "user")
      .eq("status", "published")
      .eq("agent_target", "agent")
      .eq("agent_slug", agentSlug),
  ]);
  const error = global.error ?? specific.error;
  if (error) {
    console.error("Error fetching account skills for agent:", error);
    return [];
  }

  const { data: disabledRows, error: disabledError } = await admin
    .from("installed_skills")
    .select("skills(slug)")
    .eq("account_id", accountId)
    .eq("agent_instance_id", agentSlug)
    .eq("enabled", false);
  if (disabledError) {
    console.error("Error checking disabled account skills:", disabledError);
    return [];
  }
  const disabledSlugs = new Set(
    ((disabledRows ?? []) as unknown as Array<{ skills: { slug: string } | null }>)
      .map((row) => row.skills?.slug)
      .filter((slug): slug is string => Boolean(slug)),
  );
  return [
    ...((global.data ?? []) as AccountSkillForAgent[]),
    ...((specific.data ?? []) as AccountSkillForAgent[]),
  ].filter((skill) => !disabledSlugs.has(skill.slug));
}

export async function getInstalledSkillsState(
  accountId: string | null,
  agentSlug: string,
): Promise<Record<string, InstalledSkillState>> {
  const state: Record<string, InstalledSkillState> = {};
  if (!accountId) return state;

  const admin = createAdminClient();
  if (!admin) return state;

  try {
    const { data, error } = await admin
      .from("installed_skills")
      .select("enabled, skills (slug)")
      .eq("account_id", accountId)
      .eq("agent_instance_id", agentSlug);

    if (error || !data) return state;

    for (const row of data as unknown as Array<{
      enabled: boolean;
      skills: { slug: string } | null;
    }>) {
      if (!row.skills?.slug) continue;
      state[row.skills.slug] = {
        slug: row.skills.slug,
        installed: true,
        enabled: row.enabled !== false,
      };
    }
    return state;
  } catch {
    return state;
  }
}
