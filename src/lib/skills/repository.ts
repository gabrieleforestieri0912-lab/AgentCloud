/**
 * Letture delle competenze con visibilità applicata in un punto solo.
 *
 * Perché non lasciare la logica nelle route: prima ogni endpoint ricostruiva a
 * mano la regola (`owner === "user" && account_id === user.id`), e la Fase 1 ha
 * aggiunto `scope` e `status`. Due definizioni di "visibile" divergono sempre:
 * qui la regola è `canReadSkill` + `isPublished`, applicata alla riga.
 *
 * Il modulo non decide le risposte HTTP: restituisce `null` quando il DB non è
 * raggiungibile o lo schema è più vecchio, così il chiamante può ricadere sul
 * catalogo statico (comportamento già esistente e voluto).
 */

import type { createAdminClient } from "@/lib/supabase/admin";
import { isMissingColumnError } from "@/lib/supabase/errors";
import { getPlugins } from "./data";
import { canReadSkill, isPublished, type SkillVisibilityRow } from "./domain";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/** Riga grezza di `skills`: la forma dipende dalla migration applicata. */
export type SkillRow = SkillVisibilityRow &
  Record<string, unknown> & {
    slug: string;
    name?: string | null;
    risk_level?: string | null;
    status?: string | null;
    scope?: string | null;
  };

export type SkillListQuery = {
  /** `official` | `community` | `user`; assente = catalogo pubblico. */
  owner?: string | null;
  riskLevel?: string | null;
  pluginSlug?: string | null;
  viewerAccountId: string | null;
};

export type SkillListResult = {
  rows: SkillRow[];
  /** true se la richiesta riguarda skill private: la risposta non va in cache pubblica. */
  personal: boolean;
};

const PHASE1_LIST_COLUMNS =
  "id, slug, name, description, version, locale, owner, scope, status, risk_level, permissions, downloads, created_at, account_id";
const PHASE2_LIST_COLUMNS =
  `${PHASE1_LIST_COLUMNS}, agent_target, agent_slug`;
const LEGACY_LIST_COLUMNS =
  "id, slug, name, description, version, locale, owner, risk_level, permissions, downloads, created_at, account_id";

const PHASE1_DETAIL_COLUMNS = `${PHASE1_LIST_COLUMNS}, body_md, content_hash, published_at`;
const LEGACY_DETAIL_COLUMNS = LEGACY_LIST_COLUMNS;

/** Le colonne interne non escono dalla API. */
function publicRow(row: SkillRow): SkillRow {
  const copy = { ...row };
  delete copy.account_id;
  return copy;
}

/**
 * Elenco delle skill visibili a chi chiede.
 *
 * `null` = non è stato possibile leggere il DB (o schema pre-Fase 1 e query
 * legacy fallita): il chiamante usa il catalogo statico.
 */
export async function listSkillRows(
  admin: AdminClient,
  query: SkillListQuery,
): Promise<SkillListResult | null> {
  const owner = query.owner ?? null;
  // `?owner=user` senza sessione non deve interrogare il DB: la risposta è
  // vuota per costruzione, non "tutte le skill private".
  if (owner === "user" && !query.viewerAccountId) {
    return { rows: [], personal: true };
  }

  const run = (columns: string) => {
    let builder = admin.from("skills").select(columns);
    if (owner === "user") {
      builder = builder.eq("owner", "user").eq("account_id", query.viewerAccountId!);
    } else if (owner) {
      builder = builder.eq("owner", owner);
    } else {
      builder = builder.in("owner", ["official", "community"]);
    }
    if (query.riskLevel) builder = builder.eq("risk_level", query.riskLevel);
    return builder;
  };

  const full = await run(PHASE2_LIST_COLUMNS);
  let data = (full.data ?? []) as unknown as SkillRow[];
  if (full.error) {
    if (!isMissingColumnError(full.error)) return null;
    const phase1 = await run(PHASE1_LIST_COLUMNS);
    if (!phase1.error) {
      data = (phase1.data ?? []) as unknown as SkillRow[];
    } else {
      if (!isMissingColumnError(phase1.error)) return null;
      const legacy = await run(LEGACY_LIST_COLUMNS);
      if (legacy.error) return null;
      data = (legacy.data ?? []) as unknown as SkillRow[];
    }
  }

  // Difesa in profondità: il filtro SQL è per `owner`, la regola di dominio per
  // `scope`. Se un domani `community` diventasse privata, cambia solo
  // `canReadSkill` e questa query resta corretta.
  const visible = data.filter(
    (row) => isPublished(row.status) && canReadSkill(row, query.viewerAccountId),
  );
  const scoped = query.pluginSlug
    ? await filterByPlugin(visible, query.pluginSlug)
    : visible;

  return { rows: scoped.map(publicRow), personal: owner === "user" };
}

/**
 * Una skill per slug, se è visibile a chi chiede.
 *
 * Restituisce `null` sia quando non esiste sia quando non è leggibile: la route
 * risponde 404 in entrambi i casi, per non confermare l'esistenza di una skill
 * altrui.
 */
export async function findSkillRow(
  admin: AdminClient,
  slug: string,
  viewerAccountId: string | null,
): Promise<SkillRow | null> {
  const run = (columns: string) =>
    admin.from("skills").select(columns).eq("slug", slug).maybeSingle();

  const full = await run(PHASE1_DETAIL_COLUMNS);
  if (!full.error) {
    const row = full.data as unknown as SkillRow | null;
    if (!row) return null;
    if (!isPublished(row.status) || !canReadSkill(row, viewerAccountId)) return null;
    return publicRow(row);
  }
  if (!isMissingColumnError(full.error)) return null;

  const legacy = await run(LEGACY_DETAIL_COLUMNS);
  if (legacy.error) return null;
  const row = legacy.data as unknown as SkillRow | null;
  if (!row) return null;
  if (!isPublished(row.status) || !canReadSkill(row, viewerAccountId)) return null;
  return publicRow(row);
}

/**
 * Tiene solo le skill che appartengono a un plugin.
 *
 * Perché: `skills` non ha una colonna plugin (il legame è la tabella ponte
 * `plugin_skills`), quindi il filtro non può essere un `.eq()` sulla tabella
 * principale senza una query annidata che qui non serve.
 */
async function filterByPlugin<T extends { slug: string }>(
  rows: T[],
  pluginSlug: string,
): Promise<T[]> {
  const plugins = await getPlugins();
  const plugin = plugins.find((p) => p.slug === pluginSlug);
  if (!plugin) return [];
  const slugs = new Set(plugin.skills.map((s) => s.slug));
  return rows.filter((r) => slugs.has(r.slug));
}
