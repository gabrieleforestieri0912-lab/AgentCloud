"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { COMPARISON, PLANS, type ComparisonValue } from "@/lib/pricing";
import { pricingCopy } from "@/lib/i18n/pricing";
import { useLanguage } from "./LanguageProvider";

function formatPrice(
  plan: (typeof PLANS)[number],
  annual: boolean,
  locale: string,
  copy: ReturnType<typeof pricingCopy>,
) {
  if (plan.priceMonthly === null) return copy.contactUs;
  const monthly = plan.priceMonthly * (annual ? 1 - plan.annualDiscount / 100 : 1);
  const formatted = new Intl.NumberFormat(locale === "it" ? "it-IT" : "en-IE", {
    minimumFractionDigits: Number.isInteger(monthly) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(monthly);
  return `€${formatted}`;
}

/**
 * Il contenuto della sezione prezzi, senza il wrapper `<section>`.
 *
 * Estratto perché la stessa identica sezione serve in due posti: la landing
 * (dove vive in `#pricing`) e il popup dentro la piattaforma, così chi è
 * autenticato — e quindi non passa più dalla landing — vede esattamente gli
 * stessi piani, lo stesso toggle e le stesse CTA. Una sola sorgente: se i
 * prezzi cambiano, cambiano in entrambi i posti.
 */
export function PricingPlans({
  className = "",
  decor = false,
  includeComparison = false,
}: {
  className?: string;
  /**
   * Monta le decorazioni della landing (anello sfumato e alone sul piano in
   * evidenza). Il popup dentro la piattaforma riusa questo componente e resta
   * com'è: le decorazioni sono opt-in, non cambiano l'aspetto del dialog.
   */
  decor?: boolean;
  includeComparison?: boolean;
}) {
  const { locale } = useLanguage();
  const copy = pricingCopy(locale);
  const [annual, setAnnual] = useState(false);

  return (
    <div className={`mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8 ${className}`}>
      <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
        <h2 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
          {copy.titleA} {copy.titleB}
        </h2>
        <p className="mt-4 text-base leading-7 text-[var(--ink-muted)]">
          {copy.subtitle}
        </p>
      </motion.div>

      {/* Toggle Mensile / Annuale */}
      <div className="mt-10 flex items-center justify-center gap-3">
        <span className={`text-sm font-semibold ${!annual ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
          {copy.toggleMonthly}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle annual billing"
          onClick={() => setAnnual((v) => !v)}
          className={`relative h-7 w-12 rounded-full border transition-colors ${
            annual ? "border-brand-500 bg-brand-500/30" : "border-line surface-tint"
          }`}
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform ${
              annual ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>
        <span className={`text-sm font-semibold ${annual ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
          {copy.toggleAnnual}
        </span>
        {annual && (
          <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-bold text-brand-300">
            {copy.save}
          </span>
        )}
      </div>

      {/* Card */}
      <div className="mx-auto mt-12 grid max-w-[var(--container-narrow)] gap-5 lg:grid-cols-4">
        {PLANS.map((plan) => {
          const highlighted = plan.highlighted;
          const color =
            plan.id === "free" || plan.id === "basic"
              ? "neutral"
              : plan.id === "pro"
                ? "azure"
                : "magenta";
          return (
            <div
              key={plan.id}
              className={`pricing-plan-card pricing-plan-card--${color} relative flex flex-col rounded-2xl border p-6 o3d-card ${
                decor && highlighted ? "isolate " : ""
              }${
                highlighted
                  ? "border-brand-300/50"
                  : "border-line-soft"
              }`}
            >
              {/* Anello sfumato + alone del piano in evidenza. L'anello è solo
                  sul bordo (mask a 1px), l'alone sta a `-z-10` dentro la card
                  `isolate`: sopra lo sfondo, sotto testo e CTA. */}
              {decor && highlighted && (
                <>
                  <span aria-hidden="true" className="decor-plan-glow" />
                  <span aria-hidden="true" className="decor-plan-ring" />
                </>
              )}
              {plan.badge && (
                <span
                  className={`absolute -top-3 start-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold text-[var(--ink)] ${
                    color === "magenta" ? "bg-black/20 ring-1 ring-white/15" : "bg-brand-500"
                  }`}
                >
                  {copy.badgeMostChosen}
                </span>
              )}
              <h3 className="text-lg font-bold text-[var(--ink)]">
                {copy.planNames[plan.id]}
              </h3>
              <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
                {copy.planDescriptions[plan.id]}
              </p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight text-[var(--ink)]">
                  {formatPrice(plan, annual, locale, copy)}
                </span>
                {plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                  <span className="text-sm text-[var(--ink-faint)]">
                    {copy.perMonth}
                  </span>
                )}
              </div>
              {annual && plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                <p className="mt-1 text-xs text-[var(--ink-faint)]">
                  {copy.billedAnnually}
                </p>
              )}
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[var(--ink-quiet)]">
                    <Check size={16} className="pricing-plan-feature-check mt-0.5 shrink-0" />
                    <span>{copy.features[f]}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={
                  plan.billingPlanId && annual
                    ? `${plan.ctaHref}&interval=year`
                    : plan.ctaHref
                }
                className={`mt-6 inline-flex items-center justify-center rounded-full border border-line-strong px-4 py-2.5 text-sm font-bold text-white o3d-button o3d-button--${color}`}
              >
                {copy.cta[plan.ctaKey]}
              </Link>
            </div>
          );
        })}
      </div>

      {includeComparison && (
        <section
          aria-labelledby="pricing-comparison-title"
          className="mx-auto mt-24 max-w-[var(--container-wide)]"
        >
          <div className="mb-7 max-w-2xl">
            <h3
              id="pricing-comparison-title"
              className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl"
            >
              {copy.comparisonTitle}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
              {copy.comparisonSubtitle}
            </p>
            <p className="mt-2 text-xs font-medium text-[var(--ink-muted)] sm:hidden">
              {copy.comparisonScrollHint}
            </p>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label={copy.comparisonTitle}
            className="-mx-4 overflow-x-auto rounded-2xl border border-line surface-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 sm:mx-0"
          >
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <caption className="sr-only">{copy.comparisonTitle}</caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="w-[180px] border-b border-line px-5 py-5 text-start font-semibold text-[var(--ink-muted)] sm:w-[30%]"
                  >
                    {copy.comparisonFeatureColumn}
                  </th>
                  {PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={`w-[145px] border-b border-line px-4 py-5 text-center sm:w-[17.5%] ${
                        plan.id === "pro"
                          ? "bg-brand-500/10"
                          : plan.id === "max"
                            ? "bg-purple-500/10"
                            : ""
                      }`}
                    >
                      <span className="block font-bold text-[var(--ink)]">
                        {copy.planNames[plan.id]}
                      </span>
                      <span className="mt-1 block text-xs font-medium text-[var(--ink-muted)]">
                        {formatPrice(plan, annual, locale, copy)} {copy.perMonth}
                      </span>
                      {annual && plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                        <span className="mt-1 block text-[11px] text-[var(--ink-faint)]">
                          {copy.billedAnnually}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.id}>
                    <th
                      scope="row"
                      className="border-b border-line px-5 py-4 text-start align-middle"
                    >
                      <span className="block font-semibold text-[var(--ink)]">
                        {copy.comparisonLabels[row.labelKey]}
                      </span>
                      <span className="mt-1 block text-xs font-normal leading-5 text-[var(--ink-muted)]">
                        {copy.comparisonDescriptions[row.descriptionKey]}
                      </span>
                    </th>
                    {PLANS.map((plan) => {
                      const value: ComparisonValue = row.values[plan.id];
                      const columnTone =
                        plan.id === "pro"
                          ? "bg-brand-500/5"
                          : plan.id === "max"
                            ? "bg-purple-500/5"
                            : "";

                      return (
                        <td
                          key={plan.id}
                          className={`border-b border-line px-4 py-4 text-center align-middle text-[var(--ink-quiet)] ${columnTone}`}
                        >
                          {typeof value === "boolean" ? (
                            value ? (
                              <span className="inline-flex items-center justify-center">
                                <span className="sr-only">{copy.comparisonIncluded}</span>
                                <Check
                                  aria-hidden="true"
                                  size={18}
                                  strokeWidth={2.5}
                                  className={
                                    plan.id === "max"
                                      ? "text-purple-500"
                                      : plan.id === "pro"
                                        ? "text-brand-500"
                                        : "text-[var(--ink)]"
                                  }
                                />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center">
                                <span className="sr-only">{copy.comparisonNotIncluded}</span>
                                <X
                                  aria-hidden="true"
                                  size={16}
                                  className="text-[var(--ink-faint)]"
                                />
                              </span>
                            )
                          ) : (
                            <span className="font-medium tabular-nums">
                              {typeof value === "number"
                                ? `${new Intl.NumberFormat(locale === "it" ? "it-IT" : "en-US").format(value)} ${
                                    row.id === "usage"
                                      ? plan.id === "free"
                                        ? copy.comparisonValues.daily
                                        : copy.comparisonValues.monthly
                                      : ""
                                  }`
                                : copy.comparisonValues[value] ?? value}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CTA finale */}
      <div className="mx-auto mt-20 max-w-3xl rounded-2xl border border-line surface-glass-60 p-8 text-center">
        <h3 className="text-2xl font-bold text-[var(--ink)]">{copy.finalCtaTitle}</h3>
        <p className="mt-3 text-base leading-7 text-[var(--ink-muted)]">
          {copy.finalCtaSubtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400 o3d-button"
          >
            {copy.finalCtaPrimary}
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
          >
            {copy.finalCtaSecondary}
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--ink-faint)]">
          {copy.reassurance.map((r) => (
            <span key={r} className="flex items-center gap-1.5">
              <Check size={12} className="text-brand-400" />
              {r}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** La sezione prezzi della landing: il contenuto dentro `#pricing`. */
export default function PricingSection() {
  return (
    <section id="pricing" className="relative isolate overflow-hidden py-20 sm:py-24">
      {/* Sfumatura appena percepibile: la sezione si stacca dal bianco/nero
          senza raggi né bordi. Assoluta, quindi non muove nulla. */}
      <div aria-hidden="true" className="decor-wash absolute inset-0" />
      <div className="relative z-content">
        <PricingPlans decor includeComparison />
      </div>
    </section>
  );
}
