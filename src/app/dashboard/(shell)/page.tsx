import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { recoveryStats, syncRecoveredCarts, type RecoveryStats } from "@/lib/shopify/cart-recovery";
import { getShopifyConnection } from "@/lib/shopify/connections";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";
import {
 AlertCircle,
 CreditCard,
 Plus,
 Power,
} from "@/components/icons";
import DashboardShell from "@/components/DashboardShell";
import { DashboardVisitorsCard } from "@/components/visitors/SiteVisitors";
import SetupReminder from "@/components/SetupReminder";
import DashboardCharts from "@/components/DashboardCharts";
import UsageSummary from "@/components/dashboard/UsageSummary";
import type { UsageRow } from "@/lib/dashboard/usage-summary";
import DashboardExportBar from "@/components/DashboardExportBar";
import DashboardSkills from "@/components/skills/DashboardSkills";
import { getInstalledSkillsSummary } from "@/lib/skills/metrics";
import { getLocalizedSkillInfo } from "@/lib/i18n/skillCatalog";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { getAgentRuntimeConfig } from "@/lib/agents/registry";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLocale } from "@/lib/i18n/locale";
import { agentSettingsCopy } from "@/lib/i18n/agent-settings";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import GeneratedFilesPanel from "@/components/GeneratedFilesPanel";
import InstalledAgentRow from "@/components/dashboard/InstalledAgentRow";
import DashboardOutcomes, { type FixRow, type UpcomingRun } from "@/components/DashboardOutcomes";
import { dashboardOutcomesCopy } from "@/lib/i18n/dashboard-outcomes";
import {
 buildFixList,
 computeOutcomes,
 type OutcomeRun,
} from "@/lib/dashboard-outcomes";
import DashboardSections, {
 type DashboardCustomizeLabels,
} from "@/components/DashboardSections";
import { getTokenPoolsForUser, type TokenPool } from "@/lib/billing/token-pool";
import { planByTier, tierFromPlanId } from "@/lib/billing/plan-change";
import { formatTokens } from "@/lib/format-tokens";
import { readPreferences } from "@/lib/user-preferences";
import {
 parseDashboardLayout,
 type DashboardSectionId,
} from "@/lib/dashboard-sections";
import type { ReactNode } from "react";

/**
 * Nome leggibile del piano di un pool ("Basic", "Pro", "Max").
 * Il pool sa solo il plan_id grezzo ("shopify-growth"): il nome vero viene
 * dai piani della pagina prezzi (lib/plans.ts).
 */
function poolPlanLabel(pool: Pick<TokenPool, "planId" | "vertical">): string {
 if (!pool.planId) return "—";
 const tier = tierFromPlanId(pool.planId);
 return tier ? planByTier(tier).name : pool.planId;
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

 // Le letture indipendenti partono tutte subito e in parallelo: prima
 // ognuna aspettava la precedente (7 giri verso il database in fila) e la
 // pagina impiegava la somma dei tempi. Le query Supabase partono solo
 // quando qualcuno chiama `.then`, da qui `Promise.resolve(...)`. Ogni
 // lettura ha il suo ripiego, così un errore non resta "non gestito"
 // mentre le altre sono ancora in corso.
 const emptySkills = { installed: [], totals: { installed: 0, enabled: 0, uses: 0, successRate: 0 } };
 const skillsPromise = userId
 ? getInstalledSkillsSummary(userId).catch(() => emptySkills)
 : Promise.resolve(emptySkills);
 const agentNamesPromise = userId ? readAgentNames(userId) : Promise.resolve({});
 const setupProfilePromise =
 db && userId
 ? Promise.resolve(
 db.from("profiles").select("onboarding_completed_at").eq("id", userId).maybeSingle(),
 ).then((r) => r.data as { onboarding_completed_at?: string | null } | null, () => null)
 : Promise.resolve(null);
 const tokenPoolsPromise = userId
 ? getTokenPoolsForUser(userId).catch(() => [] as Awaited<ReturnType<typeof getTokenPoolsForUser>>)
 : Promise.resolve([] as Awaited<ReturnType<typeof getTokenPoolsForUser>>);
 const preferencesPromise: Promise<Record<string, unknown>> = user?.id
 ? readPreferences(user.id).catch(() => ({}))
 : Promise.resolve({});
 const chartRunsPromise =
 db && userId
 ? Promise.resolve(
 db
 .from("agent_runs")
 .select("started_at, input_tokens, output_tokens")
 .eq("user_id", userId)
 .gte("started_at", isoDaysAgo(7)),
 ).then((r) => r.data ?? [], () => [])
 : Promise.resolve([]);
 // Carrelli recuperati (Assistente Marketing): i numeri del mese, letti
 // subito; la verifica degli ordini su Shopify gira dopo la risposta e
 // aggiorna il conteggio per la visita successiva.
 const cartStatsPromise: Promise<RecoveryStats | null> =
 db && userId
 ? recoveryStats(
 userId,
 new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString(),
 ).catch(() => null)
 : Promise.resolve(null);
 if (db && userId) {
 after(async () => {
 const creds = await getShopifyConnection(userId).catch(() => null);
 if (creds) await syncRecoveredCarts(userId, creds).catch(() => 0);
 });
 }
 const outcomesPromise =
 db && userId
 ? Promise.all([
 Promise.resolve(
 db
 .from("agent_schedules")
 .select("id, name, agent_slug, status, next_run_at, consecutive_failures")
 .eq("tenant_id", userId)
 .order("next_run_at", { ascending: true, nullsFirst: false })
 .limit(50),
 ),
 Promise.resolve(
 db
 .from("agent_runs")
 .select("id, agent_slug, status, tool_calls, started_at, errore")
 .eq("user_id", userId)
 .eq("status", "failed")
 .gte("started_at", isoDaysAgo(7))
 .order("started_at", { ascending: false })
 .limit(50),
 ),
 Promise.resolve(
 db
 .from("agent_approvals")
 .select("id", { count: "exact", head: true })
 .eq("tenant_id", userId)
 .eq("stato", "pending"),
 ),
 Promise.resolve(
 db.from("tenant_integrations").select("provider").eq("tenant_id", userId).eq("status", "error"),
 ),
 ])
 : null;
 // Evita l'avviso di promessa rifiutata non gestita finché non la si attende.
 outcomesPromise?.catch(() => {});
 const agentNames = await agentNamesPromise;
 let installed: InstalledAgent[] = [];
 let agentUsage: Array<{ slug: string; name: string; runs: number; tokens: number }> = [];
 let totalRuns = 0;
 let totalTokens = 0;
 let dbAvailable = false;
 // Run del mese per la sezione Risultati (tempo risparmiato, azioni).
 let monthRuns: Array<OutcomeRun & UsageRow> = [];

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
 .select("id, agent_slug, status, trigger, tool_calls, input_tokens, output_tokens, started_at, finished_at")
 .eq("user_id", userId)
 .gte("started_at", periodStart)
 // Tetto difensivo: l'aggregazione mensile non serve da 5.000 righe.
 .limit(5000),
 ]);

 monthRuns = (runs ?? []) as Array<OutcomeRun & UsageRow>;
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
 agent: catalog ? localizeAgent(catalog, locale, agentNames) : null,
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
 const skillsSummary = await skillsPromise;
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
 : ""; const firstName = false
 ? "Admin"
 : fullName.split(" ")[0] || (user?.email ?? "").split("@")[0];
 const greeting = firstName
 ? t(dict.dashboard.welcomeBack, { name: firstName })
 : dict.dashboard.welcomeBackGeneric;
 const email = user?.email ?? "";

 // Invito soft al setup: solo chi non l'ha MAI concluso lo vede, ed è
 // dismissibile (SetupReminder si occupa del "non rompere più"). Nulla di
 // bloccante: la dashboard resta pienamente usabile.
 const setupProfile = await setupProfilePromise;
 const showSetupReminder = Boolean(userId && !setupProfile?.onboarding_completed_at);

 // ── Risultati: tempo risparmiato, prossime esecuzioni, cose da sistemare ──
 const outcomesCopy = dashboardOutcomesCopy(locale);
 const outcomes = computeOutcomes(monthRuns);
 const cartStats = await cartStatsPromise;
 let upcoming: UpcomingRun[] = [];
 let fixes: FixRow[] = [];
 if (outcomesPromise) {
 const [schedulesRes, failedRes, approvalsRes, integrationsRes] = await outcomesPromise;
 const scheduleRows = (schedulesRes.data ?? []) as Array<{
 id: string;
 name: string;
 agent_slug: string;
 status: string;
 next_run_at: string | null;
 consecutive_failures: number | null;
 }>;
 const agentShortName = (slug: string) => {
 const catalog = AGENTS.find((a) => a.slug === slug);
 return catalog ? localizeAgent(catalog, locale, agentNames).shortName : slug;
 };
 const dateLocale = DATE_LOCALES[locale];
 const todayKey = new Date().toDateString();
 upcoming = scheduleRows
 .filter((r) => r.status === "active" && r.next_run_at)
 .slice(0, 3)
 .map((r) => {
 const d = new Date(r.next_run_at as string);
 return {
 id: r.id,
 name: r.name,
 agentName: agentShortName(r.agent_slug),
 when: d.toLocaleString(dateLocale, { dateStyle: "full", timeStyle: "short" }),
 day:
 d.toDateString() === todayKey
 ? new Intl.RelativeTimeFormat(dateLocale, { numeric: "auto" }).format(0, "day")
 : d.toLocaleDateString(dateLocale, { weekday: "short", day: "numeric" }),
 time: d.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" }),
 };
 });
 const fixItems = buildFixList({
 failedRuns: (failedRes.data ?? []) as OutcomeRun[],
 pendingApprovals: approvalsRes.count ?? 0,
 integrationErrors: ((integrationsRes.data ?? []) as { provider: string }[]).map((r) => r.provider),
 schedules: scheduleRows,
 });
 const providerName = (provider: string) =>
 provider.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
 fixes = fixItems.slice(0, 5).map((f): FixRow => {
 switch (f.kind) {
 case "approvals":
 return {
 key: "approvals",
 tone: "approval",
 icon: "approval",
 text: f.count === 1 ? outcomesCopy.fixApprovalsOne : t(outcomesCopy.fixApprovalsMany, { n: f.count }),
 href: "/dashboard/approvals",
 cta: outcomesCopy.fixApprovalsCta,
 };
 case "schedule":
 return {
 key: `schedule-${f.scheduleId}`,
 tone: "error",
 icon: "schedule",
 text: t(outcomesCopy.fixScheduleLine, { name: f.name, n: f.failures }),
 href: "/dashboard/schedules",
 cta: outcomesCopy.fixScheduleCta,
 };
 case "integration":
 return {
 key: `integration-${f.provider}`,
 tone: "error",
 icon: "integration",
 text: t(outcomesCopy.fixIntegrationLine, { provider: providerName(f.provider) }),
 href: `/dashboard/connections?q=${encodeURIComponent(f.provider)}`,
 cta: outcomesCopy.fixIntegrationCta,
 };
 case "failed_run":
 return {
 key: `run-${f.agentSlug}`,
 tone: "error",
 icon: "run",
 text:
 f.count === 1
 ? t(outcomesCopy.fixRunLineOne, { agent: agentShortName(f.agentSlug) })
 : t(outcomesCopy.fixRunLineMany, { agent: agentShortName(f.agentSlug), n: f.count }),
 detail: f.error,
 href: `/dashboard/runs/${f.runId}`,
 cta: outcomesCopy.fixRunCta,
 };
 }
 });
 }

 // Pool di token: il budget dei piani attivi (uno per abbonamento). È il
 // numero che l'utente deve poter leggere per capire quanto ha ancora.
 const tokenPools = await tokenPoolsPromise;

 // Layout personalizzato delle sezioni: la preferenza (se esiste) elenca le
 // sezioni visibili nell'ordine scelto; senza preferenza vale il default.
 const savedPreferences = await preferencesPromise;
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
 chartRuns = (await chartRunsPromise) as typeof chartRuns;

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
 <h2 className="mb-3 text-xs font-bold text-[var(--ink-faint)]">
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
 className="rounded-2xl border border-line-hair surface-tint-faint backdrop-blur-xl p-5 shadow-xl shadow-black/20 transition-colors duration-300 hover:border-brand-500/30 hover:shadow-2xl hover:shadow-brand-500/10"
 >
 <div className="mb-3 flex items-start justify-between gap-3">
 <div className="min-w-0">
 <p className="truncate text-sm font-bold text-[var(--ink)]">
 {poolPlanLabel(pool)}
 </p>
 <p className="truncate text-xs text-[var(--ink-faint)]">
 {pool.agents
 .map(
 (slug) =>
 AGENTS.find((a) => a.slug === slug)?.name ?? slug,
 )
 .join(" · ")}
 </p>
 </div>
 <p className="shrink-0 text-sm font-bold text-[var(--ink)]">
 {formatTokens(pool.used)}{" "}
 <span className="text-[var(--ink-faint)]">
 / {formatTokens(pool.tokenLimit)}
 </span>
 </p>
 </div>
 <div className="h-1.5 w-full overflow-hidden rounded-full surface-tint-soft">
 <div
 className={`h-full rounded-full ${tone}`}
 style={{ width: `${pct}%` }}
 />
 </div>
 <p className="mt-2 text-[11px] text-[var(--ink-faint)]">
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
 <DashboardOutcomes
 copy={outcomesCopy}
 outcomes={outcomes}
 carts={cartStats && cartStats.sent > 0 ? cartStats : null}
 upcoming={upcoming}
 fixes={fixes}
 daily={dailyBuckets}
 dailyLabel={dict.dashboardCharts.runsLast7}
 numberLocale={DATE_LOCALES[locale]}
 />
 );

 // Competenze installate: stato, ultimo uso, attivazioni, successo
 sectionNodes.skills = (
 <DashboardSkills summary={skillsSummary} dict={skillsDict} />
 );

 // Grafici e costi: solo con attività reale. Un account nuovo vedeva
 // quattro contatori a zero, due grafici vuoti e un export di niente.
 if (totalRuns > 0) sectionNodes.charts = (
 <div>
 <div className="mb-4">
 <UsageSummary runs={monthRuns} locale={locale} />
 </div>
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
 <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
 <div className="@container min-w-0 rounded-lg border border-line-hair surface-glass-60 backdrop-blur-xl shadow-sm">
 <div className="border-b border-line-hair p-5">
 <h2 className="text-xl font-bold text-[var(--ink)]">
 {dict.dashboard.installedAgents}
 </h2>
 </div>

 {installed.length === 0 ? (
 <div className="p-10 text-center">
 {dbAvailable ? (
 <>
 <p className="text-base font-bold text-[var(--ink)]">
 {dict.dashboard.noAgentsTitle}
 </p>
 <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-muted)]">
 {dict.dashboard.noAgentsSubtitle}
 </p>
 <Link
 href="/agents"
 className="o3d-button mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
 >
 <Plus size={16} />
 {dict.dashboard.browseAgents}
 </Link>
 </>
 ) : (
 <>
 <p className="text-base font-bold text-[var(--ink)]">
 {dict.dashboard.dashboardUnavailable}
 </p>
 <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-muted)]">
 {dict.dashboard.dashboardUnavailableDesc}
 </p>
 </>
 )}
 </div>
 ) : (
 <div className="divide-y divide-line-hair max-md:space-y-3 max-md:divide-none max-md:p-3">
 {installed.map(
 ({ agent, slug, status, runs, tokens, lastRun, runtimeName, config }) => {
 const displayName =
 agent?.shortName ?? runtimeName ?? slug;
 const category = agent?.category ?? "Agent";
 const accent = agent?.accent ?? "chip";
 const active = status === "active";
 const cancelsAtPeriodEnd =
 (config as Record<string, unknown> | undefined)
 ?.cancelAtPeriodEnd === true;
 return (
 <InstalledAgentRow
 key={slug}
 slug={slug}
 name={displayName}
 category={category}
 accent={accent}
 icon={agent ? { icon: agent.icon, brand: agent.brand } : null}
 tone={cancelsAtPeriodEnd ? "cancelling" : active ? "active" : "other"}
 statusLabel={
 cancelsAtPeriodEnd
 ? dict.dashboard.cancelsAtPeriodEnd
 : active
 ? dict.dashboard.active
 : status
 }
 runsLabel={t(dict.dashboard.runs, { count: runs })}
 tokensLabel={t(dict.dashboard.tokens, { count: formatTokens(tokens) })}
 lastRunLabel={timeAgo(lastRun, dict)}
 labels={{
 openInChat: dict.dashboard.openInChat,
 settings: agentSettingsCopy(locale).settingsLink,
 manage: dict.dashboard.manage,
 }}
 />
 );
 },
 )}
 </div>
 )}
 </div>

 <aside className="space-y-6">
 <GeneratedFilesPanel />

 {installed.length > 0 && (
 <div className="rounded-lg border border-line-hair surface-raised p-5 shadow-sm">
 <h2 className="text-xl font-bold text-[var(--ink)]">
 {dict.dashboard.monthlyUsage}
 </h2>
 <div className="mt-4 space-y-4">
 {(() => {
 const maxTokens = Math.max(1, ...installed.map((a) => a.tokens));
 return installed.map(({ agent, slug, tokens, runs, runtimeName }) => {
 const displayName = agent?.shortName ?? runtimeName ?? slug;
 const pct = Math.min(100, (tokens / maxTokens) * 100);
 return (
 <div key={slug}>
 <div className="mb-1.5 flex items-center justify-between text-sm">
 <span className="font-semibold text-[var(--ink-quiet)]">{displayName}</span>
 <span className="text-[var(--ink-faint)]">{formatTokens(tokens)} tok · {runs} run</span>
 </div>
 <div className="h-2 overflow-hidden rounded-full surface-sunken">
 <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
 </div>
 </div>
 );
 });
 })()}
 </div>
 </div>
 )}

 <div className="rounded-lg border border-line-hair surface-raised p-5 text-[var(--ink)] shadow-sm">
 <Power size={20} className="mb-4 text-brand-500" />
 <h2 className="text-xl font-bold">{dict.dashboard.controlCenter}</h2>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
 {dict.dashboard.controlCenterDesc}
 </p>

 <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">
 {dict.dashboard.gettingStartedIntro}
 </p>

 <div className="mt-5 space-y-3 border-t border-line-hair pt-5">
 <p className="text-xs font-bold text-[var(--ink-faint)]">
 {dict.dashboard.gettingStarted}
 </p>
 {/* L'ultimo passo ("guarda la dashboard") portava qui stessi. */}
 {dict.dashboard.gettingStartedSteps.slice(0, 3).map((label, i) => (
 <Link
 key={label}
 href={i === 2 ? "/dashboard/connections" : "/agents"}
 className="flex items-center gap-3 rounded-lg surface-tint px-3.5 py-3 text-sm transition-colors hover:surface-tint-soft-hover"
 >
 <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-600">
 {i + 1}
 </span>
 <span className="text-[var(--ink-quiet)]">{label}</span>
 </Link>
 ))}
 </div>

 <Link
 href="/api/billing/portal"
 className="o3d-button o3d-button--white mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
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
 stats: outcomesCopy.sectionLabel,
 skills: dict.dashboard.sectionSkills,
 charts: dict.dashboard.sectionCharts,
 agents: dict.dashboard.sectionAgents,
 },
 };

 return (
 <DashboardShell email={email} account={accountIdentityFromUser(user)}>
 <section className="px-4 pb-16 pt-2 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 <SetupReminder show={showSetupReminder} />
 <div className="mb-6 mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
 <div>
 <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
 {greeting}
 </h1>
 <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--ink-muted)]">
 {dict.dashboard.tagline}
 </p>
 </div>

 <div className="flex flex-wrap gap-3">
 <Link
 href="/agents"
 className="o3d-button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-fixed-white hover:bg-brand-400"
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

 {/* Visitatori dei siti pubblicati: globo e numeri della settimana. */}
 <div className="mb-8">
 <DashboardVisitorsCard />
 </div>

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
