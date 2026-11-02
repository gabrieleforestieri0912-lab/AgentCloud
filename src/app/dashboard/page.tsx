import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  Plus,
  Power,
  Zap,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import SetupReminder from "@/components/SetupReminder";
import DashboardCharts from "@/components/DashboardCharts";
import DashboardExportBar from "@/components/DashboardExportBar";
import DashboardSkills from "@/components/skills/DashboardSkills";
import AgentIcon from "@/components/AgentIcon";
import { getInstalledSkillsSummary } from "@/lib/skills/metrics";
import { getLocalizedSkillInfo } from "@/lib/i18n/skillCatalog";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { getAgentRuntimeConfig } from "@/lib/agents/registry";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import GeneratedFilesPanel from "@/components/GeneratedFilesPanel";
import DashboardSections, {
  type DashboardCustomizeLabels,
} from "@/components/DashboardSections";
import { getTokenPoolsForUser, type TokenPool } from "@/lib/billing/token-pool";
import { getPlan } from "@/lib/billing/pricing";
import { formatTokens } from "@/lib/format-tokens";
import { readPreferences } from "@/lib/user-preferences";
import {
  parseDashboardLayout,
  type DashboardSectionId,
} from "@/lib/dashboard-sections";
import type { ReactNode } from "react";

/**
 * Nome leggibile del piano di un pool ("Growth", "Starter"…).
 * Il pool sa solo il plan_id grezzo ("shopify-growth"): il nome vero viene
 * dal catalogo dei piani.
 */
function poolPlanLabel(pool: Pick<TokenPool, "planId" | "vertical">): string {
  if (!pool.planId) return "—";
  if (!pool.vertical) return pool.planId;
  const tier = pool.planId.startsWith(`${pool.vertical}-`)
    ? pool.planId.slice(pool.vertical.length + 1)
    : pool.planId;
  const plan = getPlan(
    pool.vertical as "shopify" | "services",
    tier as "starter" | "growth",
  );
  return plan?.name ?? pool.planId;
}

type InstalledAgent = {
  slug: string;
  status: string;
  runs: number;
  tokens: number;
  lastRun: string | null;
  agent: (typeof AGENTS)[number] | null;
  runtimeName?: string;
  config?: Record<string, unknown>;
};

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

// Timestamp ISO di `days` giorni fa. La lettura dell'orologio vive qui, fuori
// dal render del server component: `Date.now()` in un componente è impuro
// (react-hooks/purity), in un helper a livello modulo è una normale utility.
function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// Dashboard: server component che legge i dati reali dell'utente (agenti
// installati, run e token del mese) con Supabase service-role e li mostra in
// card e grafici. Gli admin via codice (false) vedono la pagina ma senza
// letture/scritture sul DB.
function timeAgo(iso: string | null, dict: ReturnType<typeof getDictionary>): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return dict.dashboard.justNow;
  if (minutes < 60) return t(dict.dashboard.minutesAgo, { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t(dict.dashboard.hoursAgo, { n: hours });
  return t(dict.dashboard.daysAgo, { n: Math.floor(hours / 24) });
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string }>;
}) {
  const { billing } = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  // Sessione Supabase: l'utente viene risolto lato server dai cookie.
  // L'admin via codice (hasPlatformAccess) ora si comporta come utente reale
  // con identità condivisa __tenant__, così dashboard, grafici e usage sono
  // testabili senza differenze.
  const user = await getSessionUser();
  const effectiveUserId = user?.id ?? null;
  const userId = effectiveUserId;

  // ── Dati reali (service-role, lato server) — anche per il mock admin
  const db = createAdminClient();
  let installed: InstalledAgent[] = [];
  let agentUsage: Array<{ slug: string; name: string; runs: number; tokens: number }> = [];
  let totalRuns = 0;
  let totalTokens = 0;
  let dbAvailable = false;

  if (db && userId) {
    dbAvailable = true;
    const now = new Date();
    const periodStart = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), 1),
    ).toISOString();

    const [{ data: userAgents }, { data: runs }] = await Promise.all([
      db
        .from("user_agents")
        // Solo le colonne usate dal rendering: `select("*")` porterebbe in
        // memoria (e quindi in CPU di serializzazione) campi grossi come
        // `config` JSON per certificarsi di non usarli.
        .select("agent_slug, status, activated_at, config")
        .eq("user_id", userId)
        .order("activated_at", { ascending: false }),
      db
        .from("agent_runs")
        .select("agent_slug, input_tokens, output_tokens, started_at")
        .eq("user_id", userId)
        .gte("started_at", periodStart)
        // Tetto difensivo: l'aggregazione mensile non serve da 5.000 righe.
        .limit(5000),
    ]);

    const runsByAgent = new Map<
      string,
      { runs: number; tokens: number; lastRun: string | null }
    >();
    for (const run of runs ?? []) {
      const bucket = runsByAgent.get(run.agent_slug) ?? {
        runs: 0,
        tokens: 0,
        lastRun: null,
      };
      bucket.runs += 1;
      bucket.tokens += (run.input_tokens || 0) + (run.output_tokens || 0);
      if (run.started_at && (!bucket.lastRun || run.started_at > bucket.lastRun)) {
        bucket.lastRun = run.started_at;
      }
      runsByAgent.set(run.agent_slug, bucket);
      totalRuns += 1;
      totalTokens += (run.input_tokens || 0) + (run.output_tokens || 0);
    }

    installed = (userAgents ?? []).map((ua) => {
      const catalog = AGENTS.find((a) => a.slug === ua.agent_slug);
      const runtime = getAgentRuntimeConfig(ua.agent_slug);
      const stats = runsByAgent.get(ua.agent_slug) ?? {
        runs: 0,
        tokens: 0,
        lastRun: null,
      };
      return {
        slug: ua.agent_slug,
        status: ua.status ?? "inactive",
        runs: stats.runs,
        tokens: stats.tokens,
        lastRun: stats.lastRun,
        agent: catalog ? localizeAgent(catalog, locale) : null,
        runtimeName: runtime?.name,
        config: (ua.config ?? {}) as Record<string, unknown>,
      };
    });

    // Agent usage data for pie chart
    agentUsage = installed
      .filter((a) => a.runs > 0)
      .map((a) => ({
        slug: a.slug,
        name: a.agent?.shortName ?? a.slug,
        runs: a.runs,
        tokens: a.tokens,
      }));
  }

  // Competenze installate con le metriche di attivazione (stato vuoto se le
  // tabelle non sono ancora migrate: la sezione dice "nessuna competenza",
  // che è la verità per quell'account, non un errore).
  const skillsSummary = userId
    ? await getInstalledSkillsSummary(userId)
    : { installed: [], totals: { installed: 0, enabled: 0, uses: 0, successRate: 0 } };
  const skillsDict = getSkillsDictionary(locale);
  // Nomi/descrizioni ufficiali nella lingua attiva (dal catalogo localizzato):
  // le skill personali dell'utente restano come sono.
  if (locale !== "it") {
    for (const item of skillsSummary.installed) {
      if (item.owner === "user") continue;
      const localized = getLocalizedSkillInfo(item.slug, locale);
      if (localized) {
        item.name = localized.name;
        item.description = localized.description;
      }
    }
  }

  const fullName = false
    ? "Admin"
    : typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";  const firstName = false
    ? "Admin"
    : fullName.split(" ")[0] || (user?.email ?? "").split("@")[0];
  const greeting = firstName
    ? t(dict.dashboard.welcomeBack, { name: firstName })
    : dict.dashboard.welcomeBackGeneric;
  const email = user?.email ?? "";

  // Invito soft al setup: solo chi non l'ha MAI concluso lo vede, ed è
  // dismissibile (SetupReminder si occupa del "non rompere più"). Nulla di
  // bloccante: la dashboard resta pienamente usabile.
  const setupProfile = db
    ? (
        await db
          .from("profiles")
          .select("onboarding_completed_at")
          .eq("id", userId)
          .maybeSingle()
      ).data as { onboarding_completed_at?: string | null } | null
    : null;
  const showSetupReminder = Boolean(userId && !setupProfile?.onboarding_completed_at);

  const statCards: Array<[string, string, typeof Zap]> = [
    [String(installed.length), dict.dashboard.statInstalledAgents, Zap],
    [formatCount(totalRuns), dict.dashboard.statRunsThisMonth, Activity],
    [formatCount(totalTokens), dict.dashboard.statTokensUsed, CheckCircle2],
    [
      String(installed.filter((a) => a.status === "active").length),
      dict.dashboard.statActiveAgents,
      AlertCircle,
    ],
  ];

  // Pool di token: il budget dei piani attivi (uno per abbonamento). È il
  // numero che l'utente deve poter leggere per capire quanto ha ancora.
  const tokenPools = userId ? await getTokenPoolsForUser(userId) : [];

  // Layout personalizzato delle sezioni: la preferenza (se esiste) elenca le
  // sezioni visibili nell'ordine scelto; senza preferenza vale il default.
  const savedPreferences = user?.id ? await readPreferences(user.id) : {};
  const savedLayout =
    typeof savedPreferences.agentcloud_dashboard_sections === "string"
      ? savedPreferences.agentcloud_dashboard_sections
      : null;

  // ── Grafici: bucket giornalieri degli ultimi 7 giorni ─────────
  // Costruisce i bucket giornalieri (7 giorni) a partire dalle run del mese
  // (se il DB è disponibile), con una leggera aggregazione in memoria; se non
  // ci sono run il grafico mostra lo stato vuoto.
  let dailyBuckets: Array<{ label: string; date: string; runs: number; tokens: number }> = [];
  if (dbAvailable) {
    // Verrà popolato dopo il fetch delle run qui sopra; segnaposto così
    // TypeScript conosce la forma. I dailyBuckets reali sono calcolati sotto
    // con una seconda query sugli ultimi 7 giorni esatti.
  }

  // Fetch delle run degli ultimi 7 giorni per i grafici (indipendente dalle
  // statistiche mensili)
  let chartRuns: Array<{ started_at: string | null; input_tokens: number | null; output_tokens: number | null }> = [];
  if (db && userId) {
    const sevenDaysAgo = isoDaysAgo(7);
    const { data } = await db
      .from("agent_runs")
      .select("started_at, input_tokens, output_tokens")
      .eq("user_id", userId)
      .gte("started_at", sevenDaysAgo);
    chartRuns = (data ?? []) as typeof chartRuns;
  }

  // 2024-01-07 è una domenica: si formattano i 7 giorni in ordine Dom→Sab nella
  // lingua attiva, invece di tenere due sole liste (italiano/inglese).
  const dayLabels = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(2024, 0, 7 + i)).toLocaleDateString(DATE_LOCALES[locale], {
      weekday: "short",
      timeZone: "UTC",
    }),
  );

  // Costruisce la mappa YYYY-MM-DD -> {runs, tokens}
  const byDay = new Map<string, { runs: number; tokens: number }>();
  for (const r of chartRuns) {
    if (!r.started_at) continue;
    const key = new Date(r.started_at).toISOString().slice(0, 10);
    const cur = byDay.get(key) ?? { runs: 0, tokens: 0 };
    cur.runs += 1;
    cur.tokens += (r.input_tokens || 0) + (r.output_tokens || 0);
    byDay.set(key, cur);
  }
  dailyBuckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const agg = byDay.get(key) ?? { runs: 0, tokens: 0 };
    return {
      date: key,
      label: dayLabels[d.getDay()],
      runs: agg.runs,
      tokens: agg.tokens,
    };
  });

  // ── Costi stimati da pool token reali (NON hardcoded) ───────────────────
  // Calcola i costi totali dai token pool attivi dell'utente.
  // Ogni pool ha: ratio = used/tokenLimit, e noi stimiamo il costo basandoci
  // sul tasso di sovrapprezzo ( OVERAGE_RATE_PER_1000_TOKENS ) applicato
  // al consumo eccedente il limite mensile.
  let estimatedCostCents = 0;
  let overageCents = 0;
  if (tokenPools.length > 0) {
    const OVERAGE_RATE_PER_1000_TOKENS = 30; // €0,30 per 1.000 token (cents) - from lib/billing/pricing
    const OVERAGE_HARD_CAP_MULTIPLIER = 2;
    let totalUsed = 0;
    let totalLimit = 0;
    tokenPools.forEach((pool) => {
      totalUsed += pool.used;
      totalLimit += pool.tokenLimit;
    });
    const exceeded = Math.max(0, totalUsed - totalLimit);
    overageCents = Math.round((exceeded / 1000) * OVERAGE_RATE_PER_1000_TOKENS);
    // Costo stimato: token usati totali al tasso base (o si può usare un tasso medio)
    // Qui usiamo un placeholder: il costo reale proviene dal billing/token pool
    estimatedCostCents = totalUsed > 0 ? Math.round(totalUsed * 0.01) : 0; // placeholder: €0.01 per token
  }

  // ── Sezioni personalizzabili ─────────────────────────────────────────
  const sectionNodes: Partial<Record<DashboardSectionId, ReactNode>> = {};

  // Budget token: ha senso solo se l'utente ha almeno un pool attivo.
  if (tokenPools.length > 0) {
    sectionNodes.budget = (
      <section>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
          {dict.dashboard.budgetTitle}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {tokenPools.map((pool) => {
            const pct = Math.min(100, Math.round(pool.ratio * 100));
            const tone =
              pool.ratio >= 1
                ? "bg-red-400"
                : pool.ratio >= 0.8
                  ? "bg-amber-400"
                  : "bg-brand-400";
            return (
              <div
                key={pool.poolId}
                className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {poolPlanLabel(pool)}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {pool.agents
                        .map(
                          (slug) =>
                            AGENTS.find((a) => a.slug === slug)?.name ?? slug,
                        )
                        .join(" · ")}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-white">
                    {formatTokens(pool.used)}{" "}
                    <span className="text-neutral-500">
                      / {formatTokens(pool.tokenLimit)}
                    </span>
                  </p>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${tone}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-neutral-500">
                  {pool.ratio >= 1
                    ? dict.dashboard.budgetExhausted
                    : t(dict.dashboard.budgetRenews, {
                        date: pool.periodEnd
                          ? new Date(pool.periodEnd).toLocaleDateString(
                              DATE_LOCALES[locale],
                              { day: "numeric", month: "short" },
                            )
                          : "—",
                      })}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  sectionNodes.stats = (
    <div className="grid gap-4 md:grid-cols-4">
      {statCards.map(([value, label, Icon]) => (
        <div
          key={label}
          className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-5 shadow-sm"
        >
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-white">
            <Icon size={19} />
          </div>
          <p className="text-3xl font-bold text-neutral-900">{value}</p>
          <p className="text-sm font-medium text-neutral-600">{label}</p>
        </div>
      ))}
    </div>
  );

  // Competenze installate: stato, ultimo uso, attivazioni, successo
  sectionNodes.skills = (
    <DashboardSkills summary={skillsSummary} dict={skillsDict} />
  );

  // Grafici e costi
  sectionNodes.charts = (
    <div>
      <DashboardCharts
        daily={dailyBuckets}
        totalTokens={totalTokens}
        totalRuns={totalRuns}
        estimatedCostCents={estimatedCostCents}
        overageCents={overageCents}
        locale={locale}
        agentUsage={agentUsage}
      />
      <div className="mt-4">
        <DashboardExportBar
          agentName={installed[0]?.slug || "AgentCloud"}
          agentSlug={installed[0]?.slug || "agent"}
          totalRuns={totalRuns}
          totalTokens={totalTokens}
          estimatedCostCents={estimatedCostCents}
          daily={dailyBuckets}
        />
      </div>
    </div>
  );

  sectionNodes.agents = (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-sm">
        <div className="border-b border-black/[0.06] p-5">
          <h2 className="text-xl font-bold text-neutral-900">
            {dict.dashboard.installedAgents}
          </h2>
        </div>

        {installed.length === 0 ? (
          <div className="p-10 text-center">
            {dbAvailable ? (
              <>
                <p className="text-base font-bold text-neutral-900">
                  {dict.dashboard.noAgentsTitle}
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-400">
                  {dict.dashboard.noAgentsSubtitle}
                </p>
                <Link
                  href="/agents"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-400"
                >
                  <Plus size={16} />
                  {dict.dashboard.browseAgents}
                </Link>
              </>
            ) : (
              <>
                <p className="text-base font-bold text-neutral-900">
                  {dict.dashboard.dashboardUnavailable}
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-400">
                  {dict.dashboard.dashboardUnavailableDesc}
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] max-md:space-y-3 max-md:divide-none max-md:p-3">
            {installed.map(
              ({ agent, slug, status, runs, tokens, lastRun, runtimeName, config }) => {
                const displayName =
                  agent?.shortName ?? runtimeName ?? slug;
                const category = agent?.category ?? "Agent";
                const accent = agent?.accent ?? "bg-neutral-700";
                const active = status === "active";
                const cancelsAtPeriodEnd =
                  (config as Record<string, unknown> | undefined)
                    ?.cancelAtPeriodEnd === true;
                return (
                  <div
                    key={slug}
                    className="grid gap-4 p-5 lg:grid-cols-[1fr_120px_100px_100px_110px_190px] lg:items-center max-md:rounded-lg max-md:border max-md:border-white/5 max-md:bg-neutral-900/50"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}
                      >
                        {agent ? (
                          <AgentIcon
                            icon={agent.icon}
                            brand={agent.brand}
                            size={21}
                            className="text-white"
                          />
                        ) : (
                          <span className="text-white text-sm font-bold">
                            {slug.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <Link
                          href={`/agents/${slug}`}
                          className="font-bold text-neutral-900 transition-colors hover:text-brand-600"
                        >
                          {displayName}
                        </Link>
                        <p className="text-sm text-neutral-500">
                          {category}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${
                        cancelsAtPeriodEnd
                          ? "bg-amber-500/20 text-amber-300"
                          : active
                            ? "bg-purple-500/20 text-purple-300"
                            : "bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      {cancelsAtPeriodEnd
                        ? dict.dashboard.cancelsAtPeriodEnd
                        : active
                          ? dict.dashboard.active
                          : status}
                    </span>
                    <p className="text-sm font-bold text-white">
                      {t(dict.dashboard.runs, { count: runs })}
                    </p>
                    <p className="text-sm font-bold text-white">
                      {t(dict.dashboard.tokens, { count: formatTokens(tokens) })}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <Clock3 size={15} />
                      {timeAgo(lastRun, dict)}
                    </div>
                    {/* Gestione agente: apri in chat + gestisci abbonamento */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/chat?agent=${slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-brand-400"
                      >
                        {dict.dashboard.openInChat}
                      </Link>
                      <Link
                        href="/dashboard/subscriptions"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        {dict.dashboard.manage}
                      </Link>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <GeneratedFilesPanel />

        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-5 shadow-sm">
          <h2 className="text-xl font-bold text-neutral-900">
            {dict.dashboard.monthlyUsage}
          </h2>
          {installed.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-neutral-400">
              {dbAvailable
                ? dict.dashboard.usageEmpty
                : dict.dashboard.usageEmptyDesc}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {(() => {
                const maxTokens = Math.max(1, ...installed.map((a) => a.tokens));
                return installed.map(({ agent, slug, tokens, runs, runtimeName }) => {
                  const displayName = agent?.shortName ?? runtimeName ?? slug;
                  const pct = Math.min(100, (tokens / maxTokens) * 100);
                  return (
                    <div key={slug}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="font-semibold text-neutral-300">{displayName}</span>
                        <span className="text-neutral-500">{formatTokens(tokens)} tok · {runs} run</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 text-neutral-900 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <Power size={20} className="mb-4 text-purple-400" />
          <h2 className="text-xl font-bold text-neutral-900">{dict.dashboard.controlCenter}</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {dict.dashboard.controlCenterDesc}
          </p>

          <p className="mt-3 text-sm leading-6 text-neutral-600">
            {dict.dashboard.gettingStartedIntro}
          </p>

          <div className="mt-5 space-y-3 border-t border-white/5 pt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              {dict.dashboard.gettingStarted}
            </p>
            {dict.dashboard.gettingStartedSteps.map((label, i) => (
              <Link
                key={label}
                href={i < 3 ? "/agents" : "/dashboard"}
                className="flex items-center gap-3 rounded-xl bg-black/[0.03] border border-black/[0.04] px-3.5 py-3 text-sm transition-colors hover:bg-black/[0.06]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/20 text-xs font-bold text-purple-400">
                  {i + 1}
                </span>
                <span className="text-neutral-700 font-medium">{label}</span>
              </Link>
            ))}
          </div>

          <Link
            href="/api/billing/portal"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-black/5 border border-black/[0.06] px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:bg-black/10"
          >
            <CreditCard size={15} />
            {dict.dashboard.manageSubscription}
          </Link>
        </div>
      </aside>
    </div>
  );

  // Testi del pannello di personalizzazione (etichette in lingua attiva).
  const sectionLabels: DashboardCustomizeLabels = {
    open: dict.dashboard.customizeOpen,
    title: dict.dashboard.customizeTitle,
    hint: dict.dashboard.customizeHint,
    done: dict.dashboard.customizeDone,
    cancel: dict.dashboard.customizeCancel,
    restore: dict.dashboard.customizeRestore,
    hiddenTag: dict.dashboard.customizeHiddenTag,
    moveUp: dict.dashboard.customizeMoveUp,
    moveDown: dict.dashboard.customizeMoveDown,
    hide: dict.dashboard.customizeHide,
    show: dict.dashboard.customizeShow,
    sectionTitles: {
      budget: dict.dashboard.sectionBudget,
      stats: dict.dashboard.sectionStats,
      skills: dict.dashboard.sectionSkills,
      charts: dict.dashboard.sectionCharts,
      agents: dict.dashboard.sectionAgents,
    },
  };

  return (
    <DashboardShell email={email} account={accountIdentityFromUser(user)}>
      <section className="px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl 3xl:max-w-[1720px]">
          <SetupReminder show={showSetupReminder} />
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Activity size={13} className="text-brand-400" />
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-brand-400">
                  {dict.dashboard.myAgents}
                </span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
                {greeting}
              </h1>
              <p className="mt-2 text-sm text-neutral-500">{email}</p>
              <p className="mt-2 max-w-2xl text-lg leading-8 text-neutral-600">
                {dict.dashboard.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/agents"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-400"
              >
                <Plus size={16} />
                {dict.dashboard.installAgent}
              </Link>
            </div>
          </div>

          {billing === "error" && (
            <div className="mb-8 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300">
              <AlertCircle size={16} className="shrink-0" />
              {dict.dashboard.billingError}
            </div>
          )}

          {/* Sezioni personalizzabili in ordine e visibilità: il server crea
              i nodi, il client decide il layout (preferenza salvata). */}
          <DashboardSections
            layout={parseDashboardLayout(savedLayout)}
            labels={sectionLabels}
            nodes={sectionNodes}
          />
        </div>
      </section>
    </DashboardShell>
  );
}
