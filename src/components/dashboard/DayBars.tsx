/** Sette giorni a colonne, con il valore scritto sopra: si legge senza assi né passaggi del mouse. */
export default function DayBars({
  days,
  numberLocale,
  color,
  className = "h-36",
}: {
  days: { date: string; label: string; value: number }[];
  numberLocale: string;
  color: string;
  className?: string;
}) {
  const format = new Intl.NumberFormat(numberLocale);
  const max = Math.max(1, ...days.map((d) => d.value));
  return (
    <ol className={`flex gap-2 sm:gap-3 ${className}`}>
      {days.map((d, i) => (
        <li key={d.date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <span className="flex w-full flex-1 flex-col items-center justify-end gap-1">
            <span className="font-semibold tabular-nums text-[var(--ink)]">{format.format(d.value)}</span>
            <span
              aria-hidden
              className={`w-full rounded-t-md ${i === days.length - 1 ? "" : "opacity-40"}`}
              style={{ height: `${(d.value / max) * 78}%`, minHeight: 2, background: color }}
            />
          </span>
          <span className="max-w-full truncate">{d.label}</span>
        </li>
      ))}
    </ol>
  );
}
