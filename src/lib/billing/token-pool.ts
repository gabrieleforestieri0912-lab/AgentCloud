/**
 * Pool di token: il budget che rende un agente "funzionante".
 *
 * IL MODELLO
 * -----------
 * Un abbonamento non è un sì/no: è un contenitore che porta due cose:
 *   1. il DIRITTO (quali agenti posso usare, fino a quando) → `user_agents`;
 *   2. il BUDGET (quanto posso consumare in questo periodo) → questo modulo.
 *
 * Il budget è un POOL, non una cifra per agente: un piano Shopify Growth
 * (4 agenti, 1M token/mese) dà 1M token CONDIVISI fra i 4 agenti. Ogni agente
 * del piano può consumare tutto il pool, ma non più di 1M in totale. Prima
 * ogni agente aveva la sua allowance: un piano da 4 agenti regalava 4× il
 * budget che era stato venduto.
 *
 * Un pool = un abbonamento Stripe. I checkout per agente singolo danno un
 * pool con un agente; i checkout per piano danno un pool con N agenti.
 *
 * DOVE VIVE LA DEFINIZIONE
 * ------------------------
 * In `user_agents.config` (jsonb), che è già la tabella autoritativa di
 * proprietà e di stato. Nessuna tabella nuova, nessuna migrazione:
 *
 *   { planId, vertical, activatedVia, tokenLimit, poolId,
 *     periodStart, periodEnd, stripeSubscriptionItemId, ... }
 *
 * La definizione è duplicata sulle righe degli agenti dello stesso pool: è
 * scritta dallo stesso webhook dagli stessi dati, quindi è coerente per
 * costruzione, e rende il pool raggiungibile da qualunque agente senza
 * dover cercare "l'agente principale" del piano.
 *
 * IL PERIODO
 * -----------
 * Il periodo è quello dell'ABBONAMENTO (Stripe `current_period_start/end`),
 * non il mese di calendario: chi si abbona il 28 non deve perdere il budget
 * il 1° del mese. Il consumo si misura solo dentro [periodStart, periodEnd].
 * Chi paga l'anno riceve comunque i crediti ogni mese (`creditMonth`).
 *
 * I ROWS LEGACY (abbonamenti attivati prima di questo modello) non hanno
 * `tokenLimit` né il periodo: per loro si mantiene il comportamento
 * precedente (allowance di default, mese di calendario), così nessun
 * abbonato esistente resta senza servizio.
 *
 * Le regole del budget (limite, periodo, calcolo) stanno in `pool-config.ts`,
 * che è puro e testabile; qui ci sono solo le query.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  calendarMonthBounds,
  computePoolUsage,
  poolConfigFromUserAgent,
  type PoolUserAgentRow,
  type TokenPool,
} from "@/lib/billing/pool-config";
import { computeUsageWindows, weekStart, type UsageWindows } from "@/lib/billing/usage-windows";

export type {
  TokenPool,
  PoolConfig,
  PoolUserAgentRow,
} from "@/lib/billing/pool-config";
export {
  buildPoolConfig,
  computePoolUsage,
  poolConfigFromUserAgent,
  poolWarningLevel,
  calendarMonthBounds,
  POOL_WARNING_RATIO,
} from "@/lib/billing/pool-config";

type UserAgentRow = PoolUserAgentRow & {
  stripe_customer_id: string | null;
  current_period_end: string | null;
};

/**
 * Slug pseudo-agente con cui vengono registrate le run dell'ASSISTENTE
 * GENERICO (la chat in /chat senza agente selezionato).
 *
 * L'assistente generico è un agente a tutti gli effetti: usa il provider
 * costoso e quindi consuma budget. Non appartenendo a nessun piano, il suo
 * consumo viene attribuito al POOL PRINCIPALE dell'utente (quello con il
 * budget più grande): così un abbonato non può usare la chat generica come
 * scappatoia illimitata.
 */
export const GENERIC_AGENT_SLUG = "assistant";

/**
 * Slug con cui vengono registrate le run della DEMO DELLA HOME.
 *
 * La demo gira sul provider economico ed è un assaggio del prodotto: NON
 * consuma il pool (l'abbonato può usarla liberamente) ma, per chi non è
 * abbonato, conta nei crediti della sua prova gratuita.
 */
export const DEMO_AGENT_SLUG = "demo";

async function getDb() {
  return createAdminClient() ?? (await createClient());
}

async function fetchUserAgents(userId: string): Promise<UserAgentRow[]> {
  const db = await getDb();
  if (!db) return [];
  const { data } = await db
    .from("user_agents")
    .select("agent_slug, status, config, stripe_subscription_id, stripe_customer_id, current_period_end")
    .eq("user_id", userId);
  return (data ?? []) as UserAgentRow[];
}

/**
 * Token consumati nel periodo, su TUTTI gli agenti del pool.
 *
 * È qui che il pool diventa un pool: il filtro è per utente + agenti del
 * pool + finestra del periodo, non per singolo agente.
 */
async function tokensUsedInPeriod(
  userId: string,
  agents: string[],
  periodStart: string,
  periodEnd: string,
): Promise<number> {
  if (agents.length === 0) return 0;
  const db = await getDb();
  if (!db) return 0;
  const { data } = await db
    .from("agent_runs")
    .select("input_tokens, output_tokens")
    .eq("user_id", userId)
    .in("agent_slug", agents)
    .gte("started_at", periodStart)
    .lt("started_at", periodEnd);
  return (data ?? []).reduce(
    (sum, row) => sum + (row.input_tokens || 0) + (row.output_tokens || 0),
    0,
  );
}

/**
 * Pool di un utente per un agente.
 *
 * `null` se l'utente non ha l'agente (nessun diritto → nessun budget).
 */
export async function getTokenPoolForAgent(
  userId: string,
  agentSlug: string,
): Promise<TokenPool | null> {
  if (!userId || userId === "anonymous") return null;
  const rows = await fetchUserAgents(userId);
  const own = rows.find((r) => r.agent_slug === agentSlug);
  if (!own) return null;
  // Un abbonamento disdetto non dà né diritto né budget: il pool sparisce
  // con lui (l'utente torna al piano gratuito).
  if (own.status === "canceled") return null;

  const config = poolConfigFromUserAgent(own);
  const siblings = rows.filter(
    (r) =>
      poolConfigFromUserAgent(r).poolId === config.poolId &&
      r.status !== "canceled",
  );
  const agents = siblings.map((r) => r.agent_slug);
  if (!agents.includes(agentSlug)) agents.push(agentSlug);

  const used = await tokensUsedInPeriod(
    userId,
    agents,
    config.periodStart,
    config.periodEnd ?? calendarMonthBounds(new Date()).end,
  );

  return { ...config, agents, ...computePoolUsage(config.tokenLimit, used) };
}

/**
 * Tutti i pool di un utente (uno per abbonamento). Usata dalla dashboard e
 * dall'endpoint di consumo.
 */
export async function getTokenPoolsForUser(
  userId: string,
): Promise<TokenPool[]> {
  if (!userId || userId === "anonymous") return [];
  const rows = await fetchUserAgents(userId);
  const active = rows.filter((r) => r.status !== "canceled");
  if (active.length === 0) return [];

  const byPool = new Map<string, UserAgentRow[]>();
  for (const row of active) {
    const poolId = poolConfigFromUserAgent(row).poolId;
    const list = byPool.get(poolId) ?? [];
    list.push(row);
    byPool.set(poolId, list);
  }

  const pools: TokenPool[] = [];
  for (const [, members] of byPool) {
    const config = poolConfigFromUserAgent(members[0]);
    const agents = members.map((m) => m.agent_slug);
    const used = await tokensUsedInPeriod(
      userId,
      agents,
      config.periodStart,
      config.periodEnd ?? calendarMonthBounds(new Date()).end,
    );
    pools.push({ ...config, agents, ...computePoolUsage(config.tokenLimit, used) });
  }
  return pools;
}

/**
 * Limiti di 5 ore e settimanale dell'abbonato, o `null` senza abbonamento.
 *
 * Valgono per tutto l'account (somma dei pool, tutti gli agenti): è lo stesso
 * calcolo per il blocco delle run e per il pannello accanto all'account.
 */
export async function getUsageWindows(
  userId: string,
  now = new Date(),
): Promise<(UsageWindows & { planId: string | null }) | null> {
  if (!userId || userId === "anonymous") return null;
  const db = await getDb();
  if (!db) return null;
  const pools = new Map(
    (await fetchUserAgents(userId))
      .filter((row) => row.status !== "canceled")
      .map((row) => poolConfigFromUserAgent(row, now))
      .map((config) => [config.poolId, config]),
  );
  if (pools.size === 0) return null;
  const configs = [...pools.values()].sort(
    (a, b) => b.tokenLimit - a.tokenLimit || a.poolId.localeCompare(b.poolId),
  );
  const { periodStart, periodEnd, planId } = configs[0];

  // Supabase restituisce al massimo 1000 righe per volta.
  const PAGE = 1000;
  const runs: { at: string; tokens: number }[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data } = await db
      .from("agent_runs")
      .select("started_at, input_tokens, output_tokens")
      .eq("user_id", userId)
      .neq("agent_slug", DEMO_AGENT_SLUG)
      .gte("started_at", weekStart(periodStart, now).toISOString())
      .order("started_at")
      .order("id")
      .range(from, from + PAGE - 1);
    for (const row of data ?? []) {
      runs.push({ at: row.started_at, tokens: (row.input_tokens || 0) + (row.output_tokens || 0) });
    }
    if ((data?.length ?? 0) < PAGE) break;
  }

  const monthlyLimit = configs.reduce((sum, c) => sum + c.tokenLimit, 0);
  return { ...computeUsageWindows({ monthlyLimit, periodStart, periodEnd, runs, now }), planId };
}

/**
 * Il pool PRINCIPALE dell'utente: quello con il budget più grande.
 *
 * È il pool a cui viene addebitato il consumo dell'assistente generico
 * (l'utente non ha scelto un agente): non appartenendo a nessun piano,
 * l'uso della chat generica deve pesare su un budget, e il maggiore è quello
 * che l'utente ha effettivamente comprato.
 *
 * L'ordinamento è deterministico (budget decrescente, poi id del pool) così
 * lo stesso utente non vede mai due pool primari diversi.
 */
export async function getPrimaryTokenPool(
  userId: string,
): Promise<TokenPool | null> {
  const pools = await getTokenPoolsForUser(userId);
  if (pools.length === 0) return null;
  const sorted = pools.slice().sort((a, b) => {
    if (b.tokenLimit !== a.tokenLimit) return b.tokenLimit - a.tokenLimit;
    return a.poolId.localeCompare(b.poolId);
  });
  const primary = sorted[0];

  // Il consumo dell'assistente generico entra nel pool principale.
  const used = await tokensUsedInPeriod(
    userId,
    [...primary.agents, GENERIC_AGENT_SLUG],
    primary.periodStart,
    primary.periodEnd ?? calendarMonthBounds(new Date()).end,
  );

  return { ...primary, ...computePoolUsage(primary.tokenLimit, used) };
}
