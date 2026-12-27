import type { ReactNode } from "react";
import WidgetCard from "@/components/dashboard/WidgetCard";
import { summarizeRuns, type UsageBucket, type UsageRow } from "@/lib/dashboard/usage-summary";
import { formatDuration } from "@/lib/format-duration";
import { formatTokens } from "@/lib/format-tokens";
import { costsCopy } from "@/lib/i18n/costs";

/** Tempi e token del mese: quattro numeri della chat e il confronto fra chat, background e automazioni. */
export default function UsageSummary({ runs, locale, action }: { runs: UsageRow[]; locale: string; action?: ReactNode }) {
  const copy = costsCopy(locale);
  const summary = summarizeRuns(runs);
  const time = (ms: number | null) => (ms ? formatDuration(ms) : "—");
  const tiles = [
    { label: copy.messages, value: String(summary.chat.runs) },
    { label: copy.avgTime, value: time(summary.chat.avgMs) },
    { label: copy.avgTokens, value: summary.chat.avgTokens === null ? "—" : formatTokens(summary.chat.avgTokens) },
    { label: copy.workTime, value: time(summary.all.ms) },
  ];
  const rows: Array<[string, UsageBucket]> = [
    [copy.triggers.chat, summary.chat],
    [copy.background, summary.background],
    [copy.triggers.schedule, summary.schedule],
  ];
  return (
    <WidgetCard title={copy.summaryTitle} action={action}>
      <p className="-mt-2 text-sm text-[var(--ink-muted)]">{copy.summaryHint}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 @2xl:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-0.5 text-xs text-[var(--ink-muted)]">{tile.label}</dt>
            <dd className="text-2xl font-bold tabular-nums text-[var(--ink)]">{tile.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-[var(--ink-faint)]">
              <th scope="col" className="py-2 text-start font-semibold">{copy.trigger}</th>
              <th scope="col" className="py-2 text-end font-semibold">{copy.runs}</th>
              <th scope="col" className="py-2 text-end font-semibold">{copy.avgTime}</th>
              <th scope="col" className="py-2 text-end font-semibold">{copy.workTime}</th>
              <th scope="col" className="py-2 text-end font-semibold">{copy.tokens}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-[var(--ink-muted)]">
            {rows.map(([label, bucket]) => (
              <tr key={label} className="border-b border-line last:border-0">
                <th scope="row" className="py-2.5 text-start font-semibold text-[var(--ink)]">{label}</th>
                <td className="py-2.5 text-end">{bucket.runs}</td>
                <td className="py-2.5 text-end">{time(bucket.avgMs)}</td>
                <td className="py-2.5 text-end">{time(bucket.ms)}</td>
                <td className="py-2.5 text-end">{formatTokens(bucket.tokens)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
