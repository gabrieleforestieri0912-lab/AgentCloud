"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { widgetSurface } from "@/components/dashboard/WidgetCard";
import { CloudTank, TankRow } from "@/components/chat/UsageMeter";
import { describeLimits, type UsageLimits } from "@/lib/billing/describe-limits";
import { FREE_CREDITS_PER_DAY } from "@/lib/billing/free-window";
import type { UsageWindow } from "@/lib/billing/usage-windows";
import { costsCopy } from "@/lib/i18n/costs";
import { planLimitsCopy } from "@/lib/i18n/plan-limits";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";

const subscribe = () => () => {};

/** Quanto resta di ogni limite e quando si ricarica. `details`: riquadro breve che porta alla pagina dei consumi. */
export default function PlanLimits({ limits, month, details }: { limits: UsageLimits; month: UsageWindow | null; details?: boolean }) {
  const { locale } = useLanguage();
  const copy = planLimitsCopy(locale);
  // Gli orari sono nel fuso di chi guarda: il server non lo conosce.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return <div className="h-72 animate-pulse motion-reduce:animate-none rounded-2xl surface-tint-hair" />;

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
    <section className={widgetSurface}>
      <div className="grid flex-1 items-center gap-8 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @3xl:gap-12 @3xl:p-2">
        <div className="flex items-center gap-5 @3xl:flex-col @3xl:items-start">
          <CloudTank level={level} className="w-20 shrink-0 @md:w-28 @3xl:w-44" />
          <div className="min-w-0">
            <h2 className="text-xl font-bold leading-snug text-[var(--ink)] @3xl:text-2xl">{headline}</h2>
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
          {note && !details && <p className="mt-6 max-w-prose text-sm text-[var(--ink-muted)]">{note}</p>}
          <Link
            href={details ? "/dashboard/costs" : paying ? "/dashboard/subscriptions" : "/plans"}
            className="o3d-button o3d-button--white mt-5 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold"
          >
            {details ? usageMeterCopy(locale).usage : paying ? costsCopy(locale).manage : usageMeterCopy(locale).plans}
          </Link>
        </div>
      </div>
    </section>
  );
}
