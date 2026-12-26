import Link from "next/link";
import { FREE_CREDITS_PER_DAY } from "@/lib/billing/free-window";
import { TOKENS_PER_CREDIT, type PlanTier } from "@/lib/billing/plan-change";
import { SESSION_SHARE, WEEKLY_SHARE } from "@/lib/billing/usage-windows";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import { planLimitsCopy } from "@/lib/i18n/plan-limits";
import { pricingCopy } from "@/lib/i18n/pricing";
import { FREE_TIER, PLANS } from "@/lib/plans";
import { COMPARISON, type PlanId } from "@/lib/pricing";

type Column = { id: "free" | PlanTier; pricingId: PlanId; name: string; credits: number };

const COLUMNS: Column[] = [
  { id: "free", pricingId: "free", name: FREE_TIER.name, credits: 0 },
  ...PLANS.map((plan): Column => ({
    id: plan.id as PlanTier,
    pricingId: plan.name.toLowerCase() as PlanId,
    name: plan.name,
    credits: plan.credits,
  })),
];

/** Limiti di ogni piano accanto a quello che l'utente sta usando. Null = non misurato. */
export default function PlanComparison({
  locale,
  current,
  using,
}: {
  locale: Locale;
  current: Column["id"] | null;
  /** Finestre in token, `today` in crediti. */
  using: { session: number | null; weekly: number | null; month: number | null; today: number | null; agents: number; stores: number };
}) {
  const copy = planLimitsCopy(locale);
  const pricing = pricingCopy(locale);
  const number = (value: number) => Math.floor(value).toLocaleString(DATE_LOCALES[locale]);
  const credits = (tokens: number | null) => (tokens === null ? "—" : number(tokens / TOKENS_PER_CREDIT));
  const share = (part: number) => (c: Column) => (c.credits ? number(c.credits * part) : "—");
  /** Riga già descritta nella pagina dei prezzi: stesse etichette e stessi valori. */
  const fromPricing = (id: string, used = "—") => {
    const row = COMPARISON.find((r) => r.id === id)!;
    return {
      label: pricing.comparisonLabels[row.labelKey],
      used,
      value: (c: Column) => {
        const v = row.values[c.pricingId];
        if (typeof v === "boolean") return v ? pricing.comparisonIncluded : "—";
        return typeof v === "number" ? number(v) : (pricing.comparisonValues[v] ?? v);
      },
    };
  };
  const agents = fromPricing("agents", number(using.agents));

  const rows = [
    { label: copy.everyFiveHours, used: credits(using.session), value: share(SESSION_SHARE) },
    { label: copy.perWeek, used: credits(using.weekly), value: share(WEEKLY_SHARE) },
    {
      label: copy.perMonth,
      used: using.today === null ? credits(using.month) : copy.aDay.replace("{count}", number(using.today)),
      value: (c: Column) => (c.credits ? number(c.credits) : copy.aDay.replace("{count}", number(FREE_CREDITS_PER_DAY))),
    },
    { ...agents, value: (c: Column) => (c.id === "free" ? copy.assistantOnly : agents.value(c)) },
    fromPricing("stores", number(using.stores)),
    fromPricing("whatsapp"),
    fromPricing("instagram"),
    fromPricing("support"),
  ];
  const highlight = (c: Column) => (c.id === current ? "bg-brand-500/10 text-[var(--ink)]" : "text-[var(--ink-muted)]");

  return (
    <section className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-[var(--ink)]">{copy.included}</h2>
        <Link href="/plans" className="text-xs font-bold text-brand-400 hover:underline">
          {pricing.compareAllLink}
        </Link>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="border-b border-line align-bottom text-xs text-[var(--ink-faint)]">
              <td className="py-2" />
              <th scope="col" className="px-3 py-2 text-end font-semibold">{copy.using}</th>
              {COLUMNS.map((c) => (
                <th key={c.id} scope="col" className={`px-3 py-2 text-end font-semibold ${c.id === current ? "rounded-t-lg bg-brand-500/10" : ""}`}>
                  {c.id === current && <span className="block font-normal text-brand-400">{copy.yourPlan}</span>}
                  <span className="text-sm font-bold text-[var(--ink)]">{c.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="py-2.5 pe-3 text-start font-semibold text-[var(--ink)]">{row.label}</th>
                <td className="px-3 py-2.5 text-end font-semibold text-[var(--ink)]">{row.used}</td>
                {COLUMNS.map((c) => (
                  <td key={c.id} className={`px-3 py-2.5 text-end ${highlight(c)}`}>{row.value(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
