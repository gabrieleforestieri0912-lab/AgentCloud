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
 Plus,
} from "@/components/icons";
import DashboardShell from "@/components/DashboardShell";
import { DashboardVisitorsCard } from "@/components/visitors/SiteVisitors";
import SetupReminder from "@/components/SetupReminder";
import ExportReportButton from "@/components/ExportReportButton";
import AgentUsageCard from "@/components/dashboard/AgentUsageCard";
import DayBars from "@/components/dashboard/DayBars";
import PlanLimits from "@/components/dashboard/PlanLimits";
import WidgetCard from "@/components/dashboard/WidgetCard";
import UsageSummary from "@/components/dashboard/UsageSummary";
import type { UsageRow } from "@/lib/dashboard/usage-summary";
import DashboardSkills from "@/components/skills/DashboardSkills";
import { getInstalledSkillsSummary } from "@/lib/skills/metrics";
import { getLocalizedSkillInfo } from "@/lib/i18n/skillCatalog";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { agentDisplayName } from "@/lib/agents/display-name";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { getAgentRuntimeConfig } from "@/lib/agents/registry";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLocale } from "@/lib/i18n/locale";
import { agentSettingsCopy } from "@/lib/i18n/agent-settings";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import GeneratedFilesPanel from "@/components/GeneratedFilesPanel";
import InstalledAgentRow from "@/components/dashboard/InstalledAgentRow";
import { FixesCard, SavedTimeCard, UpcomingCard, type FixRow, type UpcomingRun } from "@/components/DashboardOutcomes";
import { dashboardOutcomesCopy } from "@/lib/i18n/dashboard-outcomes";
import {
 buildFixList,
 computeOutcomes,
 type OutcomeRun,
} from "@/lib/dashboard-outcomes";
import DashboardSections, {
 type DashboardCustomizeLabels,
} from "@/components/DashboardSections";
import { readUsageLimits } from "@/lib/billing/read-usage-limits";
import { costsCopy } from "@/lib/i18n/costs";
import { dashboardWidgetsCopy } from "@/lib/i18n/dashboard-widgets";
import { visitorsCopy } from "@/lib/i18n/visitors";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";
import { fetchAllRows } from "@/lib/supabase/fetch-all";
import { readPreferences } from "@/lib/user-preferences";
import {
 parseDashboardLayout,
 type DashboardWidgetId,
} from "@/lib/dashboard-sections";
import type { ReactNode } from "react";

type InstalledAgent = {
 slug: string;
 status: string;
 runs: number;
 credits: number;
 lastRun: string | null;
 agent: (typeof AGENTS)[number] | null;
 runtimeName?: string;
 config?: Record<string, unknown>;
};

type RunRow = OutcomeRun & UsageRow & { crediti_usati: number | null };

// Timestamp ISO di `days` giorni fa. La lettura dell'orologio vive qui, fuori
// dal render del server component: `Date.now()` in un componente è impuro
// (react-hooks/purity), in un helper a livello modulo è una normale utility.
function isoDaysAgo(days: number): string {
 return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// Dashboard: server component che legge i dati reali dell'utente (agenti
// installati, esecuzioni e crediti) e prepara un nodo per ogni riquadro.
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
 const user = await getSessionUser();
 const userId = user?.id ?? null;

 // ── Dati reali (service-role, lato server)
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
 const limitsPromise = user ? readUsageLimits(user).catch(() => null) : Promise.resolve(null);
 const preferencesPromise: Promise<Record<string, unknown>> = user?.id
 ? readPreferences(user.id).catch(() => ({}))
 : Promise.resolve({});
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
 let dbAvailable = false;
 // Run del mese per la sezione Risultati (tempo risparmiato, azioni).
 let monthRuns: RunRow[] = [];
 // Dal primo del mese o da 7 giorni fa, se viene prima: serve ai grafici.
 let recentRuns: RunRow[] = [];
 const usageBySlug = new Map<string, { runs: number; credits: number; lastRun: string | null }>();

 if (db && userId) {
 dbAvailable = true;
 const now = new Date();
 const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
 const weekStart = `${isoDaysAgo(6).slice(0, 10)}T00:00:00.000Z`;

 const [{ data: userAgents }, runs] = await Promise.all([
 db
 .from("user_agents")
 .select("agent_slug, status, activated_at, config")
 .eq("user_id", userId)
 .order("activated_at", { ascending: false }),
 fetchAllRows<RunRow>((from, to) =>
 db
 .from("agent_runs")
 .select("id, agent_slug, status, trigger, tool_calls, input_tokens, output_tokens, crediti_usati, started_at, finished_at")
 .eq("user_id", userId)
 .gte("started_at", weekStart < periodStart ? weekStart : periodStart)
 .order("started_at", { ascending: false })
 .order("id")
 .range(from, to),
 ),
 ]);

 recentRuns = runs;
 monthRuns = runs.filter((run) => new Date(run.started_at) >= new Date(periodStart));
 // Le esecuzioni arrivano dalla più recente: la prima è l'ultima dell'agente.
 for (const run of monthRuns) {
 const slug = !run.agent_slug || run.agent_slug === "demo" ? "assistant" : run.agent_slug;
 const bucket = usageBySlug.get(slug) ?? { runs: 0, credits: 0, lastRun: run.started_at };
 bucket.runs += 1;
 bucket.credits += run.crediti_usati ?? 0;
 usageBySlug.set(slug, bucket);
 }

 installed = (userAgents ?? []).map((ua) => {
 const catalog = AGENTS.find((a) => a.slug === ua.agent_slug);
 const runtime = getAgentRuntimeConfig(ua.agent_slug);
 const stats = usageBySlug.get(ua.agent_slug) ?? {
 runs: 0,
 credits: 0,
 lastRun: null,
 };
 return {
 slug: ua.agent_slug,
 status: ua.status ?? "inactive",
 runs: stats.runs,
 credits: stats.credits,
 lastRun: stats.lastRun,
 agent: catalog ? localizeAgent(catalog, locale, agentNames) : null,
 runtimeName: runtime?.name,
 config: (ua.config ?? {}) as Record<string, unknown>,
 };
 });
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

 const fullName = typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";
 const firstName = fullName.split(" ")[0] || (user?.email ?? "").split("@")[0];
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
 const dateLocale = DATE_LOCALES[locale];
 const agentShortName = (slug: string) => agentDisplayName(slug, locale, agentNames);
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

 // Layout personalizzato dei riquadri: ordine, visibilità e larghezza.
 const savedPreferences = await preferencesPromise;
 const savedLayout =
 typeof savedPreferences.agentcloud_dashboard_sections === "string"
 ? savedPreferences.agentcloud_dashboard_sections
 : null;

 // ── Ultimi 7 giorni, uno per barra (giorni UTC come nelle query) ──
 const dailyBuckets = Array.from({ length: 7 }, (_, i) => {
 const date = isoDaysAgo(6 - i).slice(0, 10);
 return {
 date,
 label: new Date(`${date}T00:00:00Z`).toLocaleDateString(dateLocale, { weekday: "short", timeZone: "UTC" }),
 runs: 0,
 tokens: 0,
 credits: 0,
 };
 });
 for (const run of recentRuns) {
 const day = dailyBuckets.find((d) => d.date === new Date(run.started_at).toISOString().slice(0, 10));
 if (!day) continue;
 day.runs += 1;
 day.tokens += (run.input_tokens ?? 0) + (run.output_tokens ?? 0);
 day.credits += run.crediti_usati ?? 0;
 }

 // ── Riquadri personalizzabili ─────────────────────────────────────────
 const widgets = dashboardWidgetsCopy(locale);
 const costs = costsCopy(locale);
 const wholeNumber = new Intl.NumberFormat(dateLocale, { maximumFractionDigits: 0 });
 const creditsLabel = (credits: number) => `${costs.credits}: ${wholeNumber.format(credits)}`;
 const limits = await limitsPromise;

 const nodes: Partial<Record<DashboardWidgetId, ReactNode>> = {
 saved: (
 <SavedTimeCard
 copy={outcomesCopy}
 outcomes={outcomes}
 carts={cartStats && cartStats.sent > 0 ? cartStats : null}
 daily={dailyBuckets}
 dailyLabel={dict.dashboardCharts.runsLast7}
 numberLocale={dateLocale}
 />
 ),
 todo: <FixesCard copy={outcomesCopy} fixes={fixes} />,
 next: <UpcomingCard copy={outcomesCopy} upcoming={upcoming} />,
 visitors: <DashboardVisitorsCard />,
 files: <GeneratedFilesPanel />,
 skills: (
 <DashboardSkills
 summary={skillsSummary}
 dict={skillsDict}
 agentNames={Object.fromEntries(skillsSummary.installed.map((s) => [s.agentSlug, agentShortName(s.agentSlug)]))}
 />
 ),
 };

 if (limits) nodes.credits = <PlanLimits limits={limits.limits} month={limits.month} details />;

 // Consumi e tempi: solo con attività reale, non quattro riquadri a zero.
 if (dailyBuckets.some((d) => d.credits > 0)) {
 nodes.activity = (
 <WidgetCard title={widgets.activity}>
 <DayBars
 days={dailyBuckets.map((d) => ({ date: d.date, label: d.label, value: Math.round(d.credits) }))}
 numberLocale={dateLocale}
 color="var(--color-brand-500)"
 className="min-h-48 flex-1"
 />
 </WidgetCard>
 );
 }
 if (monthRuns.length > 0) {
 const usage = [...usageBySlug.entries()].sort((a, b) => b[1].credits - a[1].credits).slice(0, 6);
 const top = Math.max(1, usage[0][1].credits);
 nodes.byAgent = (
 <AgentUsageCard
 title={widgets.byAgent}
 details={usageMeterCopy(locale).usage}
 rows={usage.map(([slug, u]) => ({
 slug,
 name: agentShortName(slug),
 credits: creditsLabel(u.credits),
 runs: t(dict.dashboard.runs, { count: wholeNumber.format(u.runs) }),
 share: u.credits / top,
 }))}
 />
 );
 nodes.times = (
 <UsageSummary
 runs={monthRuns}
 locale={locale}
 action={
 <ExportReportButton
 type="dashboard"
 agentSlug="all"
 stats={{
 agentName: "AgentCloud",
 totalRuns: monthRuns.length,
 totalTokens: monthRuns.reduce((sum, run) => sum + (run.input_tokens ?? 0) + (run.output_tokens ?? 0), 0),
 daily: dailyBuckets,
 }}
 />
 }
 />
 );
 }

 nodes.agents = (
 <WidgetCard title={dict.dashboard.installedAgents}>
 {installed.length === 0 ? (
 <div className="max-w-prose">
 <p className="font-semibold">
 {dbAvailable ? dict.dashboard.noAgentsTitle : dict.dashboard.dashboardUnavailable}
 </p>
 <p className="mt-1 text-sm text-[var(--ink-muted)]">
 {dbAvailable ? dict.dashboard.noAgentsSubtitle : dict.dashboard.dashboardUnavailableDesc}
 </p>
 {dbAvailable && (
 <Link
 href="/agents"
 className="o3d-button o3d-button--white mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold"
 >
 {dict.dashboard.browseAgents}
 </Link>
 )}
 </div>
 ) : (
 <div className="-my-4 divide-y divide-[var(--line)]">
 {installed.map(({ agent, slug, status, runs, credits, lastRun, runtimeName, config }) => {
 const active = status === "active";
 const cancelsAtPeriodEnd = config?.cancelAtPeriodEnd === true;
 return (
 <InstalledAgentRow
 key={slug}
 slug={slug}
 name={agent?.shortName ?? runtimeName ?? slug}
 category={agent?.category ?? "Agent"}
 accent={agent?.accent ?? "chip"}
 icon={agent ? { icon: agent.icon, brand: agent.brand } : null}
 tone={cancelsAtPeriodEnd ? "cancelling" : active ? "active" : "other"}
 statusLabel={cancelsAtPeriodEnd ? dict.dashboard.cancelsAtPeriodEnd : active ? dict.dashboard.active : status}
 runsLabel={t(dict.dashboard.runs, { count: wholeNumber.format(runs) })}
 creditsLabel={creditsLabel(credits)}
 lastRunLabel={timeAgo(lastRun, dict)}
 labels={{
 openInChat: dict.dashboard.openInChat,
 settings: agentSettingsCopy(locale).settingsLink,
 manage: dict.dashboard.manage,
 }}
 />
 );
 })}
 </div>
 )}
 </WidgetCard>
 );

 const customizeLabels: DashboardCustomizeLabels = {
 open: dict.dashboard.customizeOpen,
 title: dict.dashboard.customizeTitle,
 hint: widgets.hint,
 done: dict.dashboard.customizeDone,
 cancel: dict.dashboard.customizeCancel,
 restore: dict.dashboard.customizeRestore,
 moveUp: dict.dashboard.customizeMoveUp,
 moveDown: dict.dashboard.customizeMoveDown,
 hide: dict.dashboard.customizeHide,
 show: dict.dashboard.customizeShow,
 wide: widgets.wide,
 narrow: widgets.narrow,
 hidden: widgets.hidden,
 saveError: widgets.saveError,
 widgets: {
 saved: widgets.saved,
 todo: outcomesCopy.fixTitle,
 next: outcomesCopy.nextTitle,
 visitors: visitorsCopy(locale).title,
 credits: widgets.credits,
 activity: widgets.activity,
 agents: dict.dashboard.installedAgents,
 byAgent: widgets.byAgent,
 files: widgets.files,
 skills: skillsDict.dashboardTitle,
 times: costs.summaryTitle,
 },
 };

 return (
 <DashboardShell email={email} account={accountIdentityFromUser(user)}>
 <section className="px-4 pb-16 pt-2 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 <SetupReminder show={showSetupReminder} />
 {billing === "error" && (
 <div role="alert" className="mt-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300">
 <AlertCircle size={16} className="shrink-0" />
 {dict.dashboard.billingError}
 </div>
 )}

 <DashboardSections
 heading={<h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">{greeting}</h1>}
 action={
 <Link
 href="/agents"
 className="o3d-button o3d-button--sm inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-fixed-white hover:bg-brand-400"
 >
 <Plus size={15} aria-hidden />
 {dict.dashboard.installAgent}
 </Link>
 }
 layout={parseDashboardLayout(savedLayout)}
 labels={customizeLabels}
 nodes={nodes}
 />
 </div>
 </section>
 </DashboardShell>
 );
}
