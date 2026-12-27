import { redirect } from "next/navigation";
import { getSessionUser, createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/DashboardShell";
import RunsLiveRefresher from "@/components/RunsLiveRefresher";
import RunsStatusBadge, { runStatusLabel } from "@/components/RunsStatusBadge";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { agentDisplayName } from "@/lib/agents/display-name";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import type { AgentRunRow } from "@/types/agents-db";
import Link from "next/link";

/**
 * Mission Control (Fase 5): la lista dei run in background del tenant, con
 * stato in diretta (realtime → refresher), token/crediti e accesso al Replay
 * passo-passo. Server component: una sola query, 50 run recenti.
 */
export default async function RunsPage() {
 const user = await getSessionUser();
 if (!user) redirect("/login");

 const locale = await getLocale();
 const dict = await getDictionary(locale);
 const t = dict.agentRuns;
 const client = await createClient();
 const names = await readAgentNames(user.id);
 const { data } = await client
 .from("agent_runs")
 .select(
 "id, agent_slug, status, trigger, input_tokens, output_tokens, tool_calls, crediti_usati, started_at, finished_at, errore, istruzioni"
 )
 .eq("user_id", user.id)
 .order("started_at", { ascending: false, nullsFirst: false })
 .limit(50);

 const runs = (data ?? []) as AgentRunRow[];

 return (
 <DashboardShell email={user?.email ?? ""} account={accountIdentityFromUser(user)}>
 <RunsLiveRefresher />
 <div className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
 <header className="pt-10 pb-8 sm:pt-14">
 <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{dict.dashboardShell.navRuns}</h1>
 <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{t.subtitle}</p>
 </header>

 {runs.length === 0 ? (
 <div className="rounded-2xl border border-dashed border-line-fine surface-tint-faint px-6 py-14 text-center">
 <p className="text-sm font-semibold text-[var(--ink-quiet)]">{t.empty}</p>
 <p className="mx-auto mt-1 max-w-md text-sm text-[var(--ink-faint)]">{t.emptyHint}</p>
 </div>
 ) : (
 <ul className="space-y-3">
 {runs.map((run) => (
 <li
 key={run.id}
 className="rounded-2xl border border-line surface-glass-50 p-5 transition-colors hover:border-line-fine-hover"
 >
 <div className="flex flex-wrap items-start justify-between gap-3">
 <div className="min-w-0">
 <div className="flex flex-wrap items-center gap-2">
 <RunsStatusBadge status={run.status} label={runStatusLabel(t, run.status)} />
 <span className="text-sm font-semibold text-[var(--ink)]">{agentDisplayName(run.agent_slug, locale, names)}</span>
 <span className="rounded-full surface-tint-muted px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
 {run.trigger === "manual"
 ? t.triggerManual
 : run.trigger === "schedule"
 ? t.triggerSchedule
 : run.trigger === "delegation"
 ? t.triggerDelegation
 : run.trigger}
 </span>
 </div>
 {run.istruzioni && (
 <p className="mt-1.5 max-w-xl truncate text-xs text-[var(--ink-faint)]">
 {run.istruzioni}
 </p>
 )}
 {run.errore && (
 <p className="mt-1.5 max-w-xl truncate text-xs text-red-300">{run.errore}</p>
 )}
 <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--ink-muted)]">
 <div className="flex gap-1.5">
 <dt className="text-[var(--ink-faint)]">{t.tokens}:</dt>
 <dd className="text-[var(--ink-quiet)]">
 {((run.input_tokens ?? 0) + (run.output_tokens ?? 0)).toLocaleString(DATE_LOCALES[locale])}
 </dd>
 </div>
 <div className="flex gap-1.5">
 <dt className="text-[var(--ink-faint)]">{t.credits}:</dt>
 <dd className="text-[var(--ink-quiet)]">{run.crediti_usati}</dd>
 </div>
 <div className="flex gap-1.5">
 <dt className="text-[var(--ink-faint)]">{t.toolCalls}:</dt>
 <dd className="text-[var(--ink-quiet)]">{run.tool_calls ?? 0}</dd>
 </div>
 {run.started_at && (
 <div className="flex gap-1.5">
 <dt className="text-[var(--ink-faint)]">{t.started}:</dt>
 <dd className="text-[var(--ink-quiet)]">
 {new Date(run.started_at).toLocaleString(DATE_LOCALES[locale], { dateStyle: "medium", timeStyle: "short" })}
 </dd>
 </div>
 )}
 </dl>
 </div>
 <Link
 href={`/dashboard/runs/${run.id}`}
 className="o3d-button o3d-button--white o3d-button--sm inline-flex shrink-0 justify-center items-center rounded-full px-4 py-2 text-sm font-semibold"
 >
 {t.open}
 </Link>
 </div>
 </li>
 ))}
 </ul>
 )}
 </div>
 </DashboardShell>
 );
}
