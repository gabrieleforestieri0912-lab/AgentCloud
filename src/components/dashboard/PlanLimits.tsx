"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { CloudTank, TankRow } from "@/components/chat/UsageMeter";
import { describeLimits, type UsageLimits } from "@/lib/billing/describe-limits";
import { FREE_CREDITS_PER_DAY } from "@/lib/billing/free-window";
import type { UsageWindow } from "@/lib/billing/usage-windows";
import { costsCopy } from "@/lib/i18n/costs";
import { planLimitsCopy } from "@/lib/i18n/plan-limits";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";

const subscribe = () => () => {};

/** Quanto resta di ogni limite e quando si ricarica, con la stessa nuvola della chat. */
export default function PlanLimits({ limits, month }: { limits: UsageLimits; month: UsageWindow | null }) {
  const { locale } = useLanguage();
  const copy = planLimitsCopy(locale);
  // Gli orari sono nel fuso di chi guarda: il server non lo conosce.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return <div className="h-72 animate-pulse rounded-2xl surface-tint-hair" />;

  const { rows, level, headline, subline } = describeLimits(
    limits,
    locale,
    month ? { label: copy.month, window: month } : undefined,
  );
  const paying = Boolean(limits.windows);
  const note = paying
    ? copy.shared
    : limits.trial
      ? copy.free.replace("{count}", String(FREE_CREDITS_PER_DAY))
      : null;

  return (
    <section className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-8">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
        <div className="flex items-center gap-5 lg:flex-col lg:items-start">
          <CloudTank level={level} className="w-24 shrink-0 sm:w-32 lg:w-44" />
          <div className="min-w-0">
            <h2 className="text-xl font-bold leading-snug text-[var(--ink)] sm:text-2xl">{headline}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{subline}</p>
          </div>
        </div>
        <div>
          {rows.length > 0 && (
            <div className="space-y-6">
              {rows.map((row) => (
                <TankRow key={row.label} label={row.label} amount={row.amount} detail={row.detail} level={row.level} />
              ))}
            </div>
          )}
          {note && <p className="mt-6 max-w-prose text-sm text-[var(--ink-muted)]">{note}</p>}
          <Link
            href={paying ? "/dashboard/subscriptions" : "/plans"}
            className="o3d-button o3d-button--white mt-5 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold"
          >
            {paying ? costsCopy(locale).manage : usageMeterCopy(locale).plans}
          </Link>
        </div>
      </div>
    </section>
  );
}
