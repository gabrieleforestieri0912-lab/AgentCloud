/**
 * Competenze abilitate per un agente + registro delle attivazioni.
 *
 * Perché qui e non in `runtime.ts`: questo modulo tocca il DB (lettura delle
 * skill installate, scrittura del log di attivazione), `runtime.ts` resta puro
 * e testabile. La regola che conta è la stessa in entrambi: una skill non
 * esce dai permessi dell'agente, e ogni attivazione lascia una traccia.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingColumnError } from "@/lib/supabase/errors";
import { getEnabledToolsForAgent } from "@/lib/agents/feature-flags";
import { loadConnectedBrands } from "@/lib/connectors/state";
import { missingConnectorsForCatalogSkill } from "@/lib/connectors/domain";
import { catalogPluginsForAgent, getCatalogSkill } from "./catalog";
import { isPublished, isSkillScope, scopeFromOwner } from "./domain";
import {
  applyPermissionCeiling,
  agentAvailablePermissions,
  buildSkillIndex,
  buildSkillTurnMessage,
  selectSkillsToLoad,
  type RuntimeSkill,
} from "./runtime";

/** Colonne della migration agent-target: corpo, stato e assegnazione. */
const PHASE2_SKILL_COLUMNS =
  "id, slug, name, description, risk_level, permissions, owner, scope, status, body_md, agent_target, agent_slug";
/** Colonne della Fase 1: corpo, scope e stato della skill. */
const PHASE1_SKILL_COLUMNS =
  "id, slug, name, description, risk_level, permissions, owner, scope, status, body_md";
/** Colonne disponibili prima della migration: la query deve continuare a funzionare. */
const LEGACY_SKILL_COLUMNS = "id, slug, name, description, risk_level, permissions, owner";

type InstalledSkillRow = {
  slug: string;
  name: string;
  description: string;
  risk_level: string;
  permissions: string[] | null;
  owner: string;
  scope?: string | null;
  status?: string | null;
  body_md?: string | null;
  agent_target?: string | null;
  agent_slug?: string | null;
};

type InstalledRow = { id: string; skills: InstalledSkillRow | null };

/**
 * Legge le installazioni abilitate, provando prima lo schema completo e poi
 * quello pre-migration. Senza il secondo tentativo, una colonna assente
 * farebbe fallire l'intera query e l'utente perderebbe tutte le sue skill
 * installate (si tornerebbe al solo catalogo ufficiale).
 */
async function fetchInstalledRows(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  accountId: string,
  agentSlug: string,
): Promise<InstalledRow[] | null> {
  const run = (columns: string) =>
    admin
      .from("installed_skills")
      .select(`id, enabled, installed_at, skills (${columns})`)
      .eq("account_id", accountId)
      .eq("agent_instance_id", agentSlug)
      .eq("enabled", true);

  const full = await run(PHASE2_SKILL_COLUMNS);
  if (!full.error) return (full.data ?? []) as unknown as InstalledRow[];
  if (!isMissingColumnError(full.error)) return null;

  const phase1 = await run(PHASE1_SKILL_COLUMNS);
  if (!phase1.error) return (phase1.data ?? []) as unknown as InstalledRow[];
  if (!isMissingColumnError(phase1.error)) return null;

  const legacy = await run(LEGACY_SKILL_COLUMNS);
  return legacy.error ? null : ((legacy.data ?? []) as unknown as InstalledRow[]);
}

/**
 * Skill personali assegnate automaticamente a tutti gli agenti o a quello
 * richiesto. Le query sono sempre vincolate all'account della sessione.
 */
async function fetchTargetedRows(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  accountId: string,
  agentSlug: string,
): Promise<InstalledSkillRow[]> {
  const run = (target: "all" | "agent") => {
    let query = admin
      .from("skills")
      .select(PHASE2_SKILL_COLUMNS)
      .eq("account_id", accountId)
      .eq("owner", "user")
      .eq("status", "published")
      .eq("agent_target", target);
    if (target === "agent") query = query.eq("agent_slug", agentSlug);
    return query;
  };

  const [global, specific] = await Promise.all([run("all"), run("agent")]);
  const error = global.error ?? specific.error;
  if (error) {
    if (!isMissingColumnError(error)) {
      console.error("Error fetching targeted skills:", error);
    }
    return [];
  }
  const { data: disabledRows, error: disabledError } = await admin
    .from("installed_skills")
    .select("skills(slug)")
    .eq("account_id", accountId)
    .eq("agent_instance_id", agentSlug)
    .eq("enabled", false);
  if (disabledError) {
    console.error("Error checking disabled targeted skills:", disabledError);
    return [];
  }
  const disabledSlugs = new Set(
    ((disabledRows ?? []) as unknown as Array<{ skills: { slug: string } | null }>)
      .map((row) => row.skills?.slug)
      .filter((slug): slug is string => Boolean(slug)),
  );
  return [
    ...((global.data ?? []) as unknown as InstalledSkillRow[]),
    ...((specific.data ?? []) as unknown as InstalledSkillRow[]),
  ].filter((skill) => !disabledSlugs.has(skill.slug));
}

/**
 * Skill abilitate per un account su un agente.
 *
 * Se `installed_skills` non esiste ancora (migration non applicata) o non
 * ci sono righe, il fallback è il catalogo ufficiale dei plugin consigliati
 * all'agente: la piattaforma resta utilizzabile e il prompt resta coerente,
 * semplicemente senza lo stato "installato per questo account".
 */
export async function getEnabledSkills(
  accountId: string | null,
  agentSlug: string,
): Promise<RuntimeSkill[]> {
  const official = officialSkillsForAgent(agentSlug);
  const available = agentAvailablePermissions(getEnabledToolsForAgent(agentSlug));

  if (!accountId) {
    return official.map((s) => applyPermissionCeiling(s, available));
  }

  const admin = createAdminClient();
  if (!admin) return official.map((s) => applyPermissionCeiling(s, available));

  try {
    const [rows, targetedRows] = await Promise.all([
      fetchInstalledRows(admin, accountId, agentSlug),
      fetchTargetedRows(admin, accountId, agentSlug),
    ]);
    const bySlug = new Map<string, InstalledSkillRow>();
    for (const row of rows ?? []) {
      if (row.skills?.slug) bySlug.set(row.skills.slug, row.skills);
    }
    for (const row of targetedRows) {
      if (row.slug) bySlug.set(row.slug, row);
    }
    const selectedRows = [...bySlug.values()];

    if (selectedRows.length === 0) {
      return official.map((s) => applyPermissionCeiling(s, available));
    }

    // Lo stato dei connettori è per account, non per skill: una query sola.
    const connected = await loadConnectedBrands(accountId);

    const skills: RuntimeSkill[] = [];
    for (const s of selectedRows) {
      // Una skill utente caricata via upload non ha una voce nel catalogo
      // statico: la usiamo comunque (è già validata al caricamento).
      if (!s?.slug) continue;
      // Bozze e archiviate non arrivano all'agente: lo stato editoriale è un
      // cancello, non un'etichetta.
      if (!isPublished(s.status)) continue;

      const scope = isSkillScope(s.scope) ? s.scope : scopeFromOwner(s.owner);
      const missingConnectors = missingConnectorsForCatalogSkill(s.slug, connected);
      const base: RuntimeSkill = {
        slug: s.slug,
        name: s.name,
        description: s.description,
        risk: (["low", "medium", "high"] as const).includes(
          s.risk_level as "low" | "medium" | "high",
        )
          ? (s.risk_level as RuntimeSkill["risk"])
          : "low",
        permissions: s.permissions ?? [],
        body: typeof s.body_md === "string" ? s.body_md : null,
        missingConnectors,
        loaded: false,
        degraded: false,
        source: scope === "official" ? "official" : "user",
      };

      const capped = applyPermissionCeiling(base, available);
      // I due motivi di degradazione sono indipendenti: permessi mancanti
      // dell'agente e connettori mancanti dell'account.
      skills.push(
        missingConnectors.length ? { ...capped, degraded: true } : capped,
      );
    }

    return skills.length > 0 ? skills : official.map((s) => applyPermissionCeiling(s, available));
  } catch {
    return official.map((s) => applyPermissionCeiling(s, available));
  }
}

/**
 * Skill ufficiali consigliate a un agente, dal catalogo statico.
 *
 * È il fallback e anche il contenuto di default: un utente che non ha ancora
 * installato nulla riceve comunque le procedure del plugin consigliato, che è
 * il comportamento atteso ("le competenze ufficiali sono incluse nel prezzo").
 */
function officialSkillsForAgent(agentSlug: string): RuntimeSkill[] {
  const plugins = catalogPluginsForAgent(agentSlug);
  const skills: RuntimeSkill[] = [];
  for (const plugin of plugins) {
    for (const entry of plugin.skills) {
      skills.push({
        slug: entry.slug,
        name: entry.name,
        description: entry.description,
        risk: entry.risk,
        permissions: entry.permissions,
        loaded: false,
        degraded: false,
        source: "official",
      });
    }
  }
  return skills;
}

/**
 * Blocco di competenze per il system prompt + le skill da caricare nel turno.
 *
 * Restituisce entrambi perché la route li usa in due punti diversi: il primo
 * nel system prompt (sempre), il secondo come messaggio utente (solo quando
 * qualcosa è stato caricato).
 */
export async function prepareSkillsForRun(options: {
  accountId: string | null;
  agentSlug: string;
  userText: string;
}): Promise<{
  skills: RuntimeSkill[];
  indexBlock: string;
  turnMessage: string | null;
}> {
  const skills = await getEnabledSkills(options.accountId, options.agentSlug);
  const withLoad = selectSkillsToLoad(skills, options.userText);
  return {
    skills: withLoad,
    indexBlock: buildSkillIndex(skills),
    turnMessage: withLoad.length ? buildSkillTurnMessage(withLoad) : null,
  };
}

export type { RuntimeSkill };

/**
 * Registra l'attivazione di una competenza.
 *
 * Va in `skill_runs` (visibile in dashboard) e non è bloccante: se il log
 * fallisce l'esecuzione continua, perché la metrica non vale un errore
 * mostrato all'utente.
 */
export async function logSkillActivations(options: {
  accountId: string | null;
  agentSlug: string;
  runId: string;
  skills: RuntimeSkill[];
  outcome?: "success" | "failure" | "skipped";
  tokens?: number;
}): Promise<void> {
  if (!options.accountId || options.skills.length === 0) return;
  const admin = createAdminClient();
  if (!admin) return;

  try {
    const { data: installed } = await admin
      .from("installed_skills")
      .select("id, skill_id, skills(slug)")
      .eq("account_id", options.accountId)
      .eq("agent_instance_id", options.agentSlug);

    const rows = (installed ?? []) as unknown as Array<{
      id: string;
      skills: { slug: string } | null;
    }>;
    const bySlug = new Map(rows.map((r) => [r.skills?.slug, r.id] as const));
    const missingSlugs = options.skills
      .map((skill) => skill.slug)
      .filter((slug) => !bySlug.has(slug));

    if (missingSlugs.length > 0) {
      const { data: personalSkills, error } = await admin
        .from("skills")
        .select("id, slug, agent_target, agent_slug")
        .eq("account_id", options.accountId)
        .eq("owner", "user")
        .in("slug", missingSlugs);
      if (error && !isMissingColumnError(error)) {
        console.error("Error resolving targeted skill activations:", error);
      }

      const eligible = ((personalSkills ?? []) as Array<{
        id: string;
        slug: string;
        agent_target: string;
        agent_slug: string | null;
      }>).filter(
        (skill) =>
          skill.agent_target === "all" ||
          (skill.agent_target === "agent" && skill.agent_slug === options.agentSlug),
      );
      if (eligible.length > 0) {
        const { data: created, error: createError } = await admin
          .from("installed_skills")
          .upsert(
            eligible.map((skill) => ({
              account_id: options.accountId,
              agent_instance_id: options.agentSlug,
              skill_id: skill.id,
              enabled: true,
            })),
            {
              onConflict: "account_id,agent_instance_id,skill_id",
              ignoreDuplicates: true,
            },
          )
          .select("id, skills(slug)");
        if (createError) {
          console.error("Error recording targeted skill installation:", createError);
        }
        for (const row of (created ?? []) as unknown as Array<{
          id: string;
          skills: { slug: string } | null;
        }>) {
          if (row.skills?.slug) bySlug.set(row.skills.slug, row.id);
        }
      }
    }

    if (bySlug.size === 0) return;

    const payload = options.skills
      .map((skill) => ({ skill, installedId: bySlug.get(skill.slug) }))
      .filter((x): x is { skill: RuntimeSkill; installedId: string } => Boolean(x.installedId))
      .map((x) => ({
        installed_skill_id: x.installedId,
        run_id: options.runId,
        outcome: options.outcome ?? "success",
        tokens: options.tokens ?? null,
      }));

    if (payload.length === 0) return;
    await admin.from("skill_runs").insert(payload);
  } catch {
    // Log best-effort: nessun errore propagato.
  }
}

/** Numero di plugin ufficiali che contengono una data skill (per le card). */
export function skillBelongsToOfficialPlugin(slug: string): boolean {
  return Boolean(getCatalogSkill(slug));
}
