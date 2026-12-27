import Link from "next/link";
import WidgetCard from "@/components/dashboard/WidgetCard";

export type AgentUsageRow = { slug: string; name: string; credits: string; runs: string; share: number };

/** Chi ha consumato di più questo mese: barre in scala sull'agente più attivo. */
export default function AgentUsageCard({ title, rows, details }: { title: string; rows: AgentUsageRow[]; details: string }) {
  return (
    <WidgetCard
      title={title}
      action={
        <Link href="/dashboard/costs" className="text-sm font-semibold text-brand-400 hover:underline">
          {details}
        </Link>
      }
    >
      <ul className="space-y-4">
        {rows.map((row) => (
          <li key={row.slug}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-semibold">{row.name}</span>
              <span className="shrink-0 tabular-nums text-[var(--ink-muted)]">{row.credits}</span>
            </div>
            <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full surface-sunken">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.max(1, row.share * 100)}%` }} />
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{row.runs}</p>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
