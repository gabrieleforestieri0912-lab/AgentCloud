import Link from "next/link";
import { redirect } from "next/navigation";
import { Coins, Gauge } from "@/components/icons";
import DashboardShell from "@/components/DashboardShell";
import RunsStatusBadge, { runStatusLabel } from "@/components/RunsStatusBadge";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { getTokenPoolsForUser } from "@/lib/billing/token-pool";
import UsageSummary from "@/components/dashboard/UsageSummary";
import { runDurationMs } from "@/lib/dashboard/usage-summary";
import { formatDuration } from "@/lib/format-duration";
import { formatTokens } from "@/lib/format-tokens";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { costsCopy } from "@/lib/i18n/costs";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/locale";
import { createAdminClient } from "@/lib/supabase/admin";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import { getSessionUser } from "@/lib/supabase/server";
import type { AgentRunStatus } from "@/types/agents-db";

/**
 * Costi e consumi: budget del piano (pool di token), consumo per agente del
 * mese e ultime esecuzioni. Dati letti dal server: prima la pagina mostrava
 * un registro salvato nel browser con un saldo inventato.
 */

type RunRow = {
  id: string;
  agent_slug: string | null;
  status: AgentRunStatus;
  trigger: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  crediti_usati: number | null;
  started_at: string;
  finished_at: string | null;
};

const card = "rounded-2xl border border-line surface-glass-60 p-5 sm:p-6";

export default async function CostsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard/costs");

  const locale = await getLocale();
  const copy = costsCopy(locale);
  const runsDict = getDictionary(locale).agentRuns as unknown as Record<string, string>;
  const dateLocale = DATE_LOCALES[locale];

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const db = createAdminClient();
  const [names, pools, runsResult] = await Promise.all([
    readAgentNames(user.id),
    getTokenPoolsForUser(user.id),
    db
      ? db
          .from("agent_runs")
          .select("id, agent_slug, status, trigger, input_tokens, output_tokens, crediti_usati, started_at, finished_at")
          .eq("user_id", user.id)
          .gte("started_at", monthStart.toISOString())
          .order("started_at", { ascending: false })
          .limit(1000)
      : Promise.resolve({ data: [] }),
  ]);
  const runs = (runsResult.data ?? []) as RunRow[];

  const agentName = (slug: string | null) => {
    if (!slug || slug === "assistant" || slug === "demo") return copy.generalAssistant;
    const agent = getAgentBySlug(slug);
    return agent ? localizeAgent(agent, locale, names).shortName : slug;
  };
  const durationOf = (r: RunRow) => {
    const ms = runDurationMs(r);
    return ms ? formatDuration(ms) : "—";
  };
  const tokensOf = (r: RunRow) => (r.input_tokens ?? 0) + (r.output_tokens ?? 0);

  const byAgent = new Map<string, { runs: number; tokens: number; credits: number }>();
  for (const r of runs) {
    const key = !r.agent_slug || r.agent_slug === "demo" ? "assistant" : r.agent_slug;
    const row = byAgent.get(key) ?? { runs: 0, tokens: 0, credits: 0 };
    row.runs += 1;
    row.tokens += tokensOf(r);
    row.credits += r.crediti_usati ?? 0;
    byAgent.set(key, row);
  }
  const agentRows = [...byAgent.entries()].sort((a, b) => b[1].tokens - a[1].tokens);

  const used = pools.reduce((sum, p) => sum + p.used, 0);
  const limit = pools.reduce((sum, p) => sum + p.tokenLimit, 0);
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0;
  const periodEnd = pools.map((p) => p.periodEnd).filter(Boolean).sort()[0];
  const formatDate = (iso: string, withTime = false) =>
    new Date(iso).toLocaleString(dateLocale, withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "long" });

  return (
    <DashboardShell email={user.email ?? ""} account={accountIdentityFromUser(user)}>
      <div className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <header className="flex items-start gap-3 pt-10 pb-8 sm:pt-14">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15">
            <Coins size={20} className="text-brand-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{copy.title}</h1>
            <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{copy.subtitle}</p>
          </div>
        </header>

        <div className="space-y-5">
          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                <Gauge size={16} className="text-brand-400" /> {copy.planTitle}
              </h2>
              <Link href="/dashboard/subscriptions" className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-bold">
                {copy.manage}
              </Link>
            </div>
            {pools.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--ink-muted)]">{copy.noPlan}</p>
            ) : (
              <>
                <p className="mt-3 text-2xl font-bold text-[var(--ink)]">
                  {t(copy.tokensOf, { used: formatTokens(used), limit: formatTokens(limit) })}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full surface-tint-soft" role="progressbar" aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={`h-full rounded-full ${ratio > 0.9 ? "bg-red-500" : ratio > 0.7 ? "bg-amber-500" : "bg-brand-500"}`}
                    style={{ width: `${Math.max(2, ratio * 100)}%` }}
                  />
                </div>
                {periodEnd && <p className="mt-2 text-xs text-[var(--ink-faint)]">{t(copy.renews, { date: formatDate(periodEnd) })}</p>}
              </>
            )}
          </section>

          <UsageSummary runs={runs} locale={locale} />

          <section className={card}>
            <h2 className="text-sm font-bold text-[var(--ink)]">{copy.byAgentTitle}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.byAgentHint}</p>
            {agentRows.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--ink-faint)]">{copy.none}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[28rem] text-sm">
                  <thead>
                    <tr className="border-b border-line text-start text-xs text-[var(--ink-faint)]">
                      <th className="py-2 text-start font-semibold">{copy.agent}</th>
                      <th className="py-2 text-end font-semibold">{copy.runs}</th>
                      <th className="py-2 text-end font-semibold">{copy.tokens}</th>
                      <th className="py-2 text-end font-semibold">{copy.credits}</th>
                      <th className="py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {agentRows.map(([slug, row]) => (
                      <tr key={slug} className="border-b border-line last:border-0">
                        <td className="py-2.5 font-semibold text-[var(--ink-emphasis)]">{agentName(slug)}</td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{row.runs}</td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{formatTokens(row.tokens)}</td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{row.credits}</td>
                        <td className="py-2.5 text-end">
                          {slug !== "assistant" && getAgentBySlug(slug) && (
                            <Link href={`/agents/${slug}/settings`} className="text-xs font-bold text-brand-400 hover:underline">
                              {copy.open}
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 text-xs text-[var(--ink-faint)]">{copy.limitsHint}</p>
          </section>

          <section className={card}>
            <h2 className="text-sm font-bold text-[var(--ink)]">{copy.recentTitle}</h2>
            {runs.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--ink-faint)]">{copy.none}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[36rem] text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs text-[var(--ink-faint)]">
                      <th className="py-2 text-start font-semibold">{copy.date}</th>
                      <th className="py-2 text-start font-semibold">{copy.agent}</th>
                      <th className="py-2 text-start font-semibold">{copy.trigger}</th>
                      <th className="py-2 text-start font-semibold">{copy.status}</th>
                      <th className="py-2 text-end font-semibold">{copy.duration}</th>
                      <th className="py-2 text-end font-semibold">{copy.tokens}</th>
                      <th className="py-2 text-end font-semibold">{copy.credits}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.slice(0, 20).map((r) => (
                      <tr key={r.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 text-[var(--ink-muted)]">
                          <Link href={`/dashboard/runs/${r.id}`} className="hover:underline">{formatDate(r.started_at, true)}</Link>
                        </td>
                        <td className="py-2.5 text-[var(--ink-emphasis)]">{agentName(r.agent_slug)}</td>
                        <td className="py-2.5 text-[var(--ink-muted)]">{copy.triggers[r.trigger ?? "chat"] ?? r.trigger ?? copy.triggers.chat}</td>
                        <td className="py-2.5">
                          <RunsStatusBadge status={r.status} label={runStatusLabel(runsDict, r.status)} />
                        </td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{durationOf(r)}</td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{formatTokens(tokensOf(r))}</td>
                        <td className="py-2.5 text-end tabular-nums text-[var(--ink-muted)]">{r.crediti_usati ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
