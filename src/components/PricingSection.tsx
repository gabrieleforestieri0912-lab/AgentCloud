"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { COMPARISON, PLANS, type ComparisonRow, type PlanId } from "@/lib/pricing";
import { pricingCopy, type PricingCopy } from "@/lib/i18n/pricing";
import { useLanguage } from "./LanguageProvider";

function formatPrice(
  plan: (typeof PLANS)[number],
  annual: boolean,
  locale: string,
  copy: ReturnType<typeof pricingCopy>,
) {
  if (plan.priceMonthly === null) return copy.contactUs;
  const monthly = annual ? plan.priceYearly / 12 : plan.priceMonthly;
  const formatted = new Intl.NumberFormat(locale === "it" ? "it-IT" : "en-IE", {
    minimumFractionDigits: Number.isInteger(monthly) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(monthly);
  return `€${formatted}`;
}

function AnimatedPrice({
  plan,
  annual,
  locale,
  copy,
  className,
}: {
  plan: (typeof PLANS)[number];
  annual: boolean;
  locale: string;
  copy: PricingCopy;
  className: string;
}) {
  const price = formatPrice(plan, annual, locale, copy);

  return (
    <span className={className} aria-live="polite" aria-atomic="true">
      <span
        key={price}
        className="pricing-value-enter inline-block"
      >
        {price}
      </span>
    </span>
  );
}

function AnimatedBillingNote({
  annual,
  copy,
  className,
}: {
  annual: boolean;
  copy: PricingCopy;
  className: string;
}) {
  if (!annual) return null;
  return (
    <span className={`${className} pricing-value-enter`}>
      {copy.billedAnnually}
    </span>
  );
}

function ComparisonValueDisplay({
  row,
  planId,
  locale,
  copy,
}: {
  row: ComparisonRow;
  planId: PlanId;
  locale: string;
  copy: PricingCopy;
}) {
  const value = row.values[planId];

  if (typeof value === "boolean") {
    return value ? (
      <span className="inline-flex items-center justify-center">
        <span className="sr-only">{copy.comparisonIncluded}</span>
        <Check
          aria-hidden="true"
          size={18}
          strokeWidth={2.5}
          className={
            planId === "max"
              ? "text-purple-500"
              : planId === "pro"
                ? "text-brand-500"
                : "text-[var(--ink)]"
          }
        />
      </span>
    ) : (
      <span className="inline-flex items-center justify-center">
        <span className="sr-only">{copy.comparisonNotIncluded}</span>
        <X aria-hidden="true" size={16} className="text-[var(--ink-faint)]" />
      </span>
    );
  }

  return (
    <span className="font-medium tabular-nums">
      {typeof value === "number"
        ? `${new Intl.NumberFormat(locale === "it" ? "it-IT" : "en-US").format(value)} ${
            row.id === "usage"
              ? planId === "free"
                ? copy.comparisonValues.daily
                : copy.comparisonValues.monthly
              : ""
          }`
        : copy.comparisonValues[value] ?? value}
    </span>
  );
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
  const [comparisonPlanId, setComparisonPlanId] = useState<PlanId>("free");
  const selectedComparisonPlan =
    PLANS.find((plan) => plan.id === comparisonPlanId) ?? PLANS[0];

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
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <span className={`whitespace-nowrap text-sm font-semibold transition-colors duration-200 ${!annual ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
          {copy.toggleMonthly}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label={copy.toggleAnnual}
          onClick={() => setAnnual((v) => !v)}
          className="relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-x-0.5 top-1/2 h-7 -translate-y-1/2 rounded-full border transition-colors ${
              annual ? "border-brand-500 bg-brand-500/30" : "border-line surface-tint"
            }`}
          />
          <span
            className={`absolute left-1 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform ${
              annual ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>
        <span className={`whitespace-nowrap text-sm font-semibold transition-colors duration-200 ${annual ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
          {copy.toggleAnnual}
        </span>
        {annual && (
          <div className="pricing-value-enter flex basis-full justify-center sm:basis-auto">
              <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-700">
                {copy.save}
              </span>
          </div>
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
                highlighted
                  ? "border-brand-300/50"
                  : "border-line-soft"
              }`}
            >
              {/* Anello sfumato del piano in evidenza: solo sul bordo (mask a
                  1px), niente alone dietro la card. */}
              {decor && highlighted && (
                <span aria-hidden="true" className="decor-plan-ring" />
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
                <AnimatedPrice
                  plan={plan}
                  annual={annual}
                  locale={locale}
                  copy={copy}
                  className="text-4xl font-bold tracking-tight text-[var(--ink)]"
                />
                {plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                  <span className="text-sm text-[var(--ink-faint)]">
                    {copy.perMonth}
                  </span>
                )}
              </div>
              <AnimatedBillingNote
                annual={annual && plan.priceMonthly !== null && plan.priceMonthly > 0}
                copy={copy}
                className="mt-1 block text-xs text-[var(--ink-faint)]"
              />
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
                className={`mt-6 inline-flex items-center justify-center rounded-full border border-line-strong px-4 py-2.5 text-sm font-bold o3d-button o3d-button--${color}`}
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
          className="pricing-comparison mx-auto mt-16 max-w-[var(--container-wide)] md:mt-24"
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
          </div>

          <div className="mb-4 md:hidden">
            <p className="mb-3 text-xs font-semibold text-[var(--ink-muted)]">
              {copy.comparisonPlanPrompt}
            </p>
            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label={copy.comparisonPlanPrompt}
            >
              {PLANS.map((plan) => {
                const isSelected = comparisonPlanId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setComparisonPlanId(plan.id)}
                    className={`min-h-14 rounded-xl border px-3 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] ${
                      isSelected
                        ? "border-brand-500 bg-brand-500/10"
                        : "border-line surface-base"
                    }`}
                  >
                    <span className="block text-sm font-bold text-[var(--ink)]">
                      {copy.planNames[plan.id]}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                      <AnimatedPrice
                        plan={plan}
                        annual={annual}
                        locale={locale}
                        copy={copy}
                        className="inline"
                      />{" "}
                      {copy.perMonth}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="mb-4 overflow-hidden rounded-2xl border border-line surface-base md:hidden"
            role="region"
            aria-labelledby={`pricing-comparison-plan-${selectedComparisonPlan.id}`}
          >
            <div className="bg-brand-500/5 px-4 py-4">
              <h4
                id={`pricing-comparison-plan-${selectedComparisonPlan.id}`}
                className="font-bold text-[var(--ink)]"
              >
                {copy.planNames[selectedComparisonPlan.id]}
              </h4>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                <AnimatedPrice
                  plan={selectedComparisonPlan}
                  annual={annual}
                  locale={locale}
                  copy={copy}
                  className="inline"
                />{" "}
                {copy.perMonth}
                <AnimatedBillingNote
                  annual={
                    annual &&
                    selectedComparisonPlan.priceMonthly !== null &&
                    selectedComparisonPlan.priceMonthly > 0
                  }
                  copy={copy}
                  className="block text-xs"
                />
              </p>
            </div>
            <div>
              {COMPARISON.map((row) => (
                <div
                  key={row.id}
                  className="border-t border-line px-4 py-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 text-sm font-semibold text-[var(--ink)]">
                      {copy.comparisonLabels[row.labelKey]}
                    </p>
                    <div className="w-24 shrink-0 pt-0.5 text-right text-sm text-[var(--ink-quiet)]">
                      <ComparisonValueDisplay
                        row={row}
                        planId={selectedComparisonPlan.id}
                        locale={locale}
                        copy={copy}
                      />
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
                    {copy.comparisonDescriptions[row.descriptionKey]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            tabIndex={0}
            role="group"
            aria-label={copy.comparisonTitle}
            className="hidden overflow-x-auto rounded-2xl border border-line surface-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 md:block"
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
                        <AnimatedPrice
                          plan={plan}
                          annual={annual}
                          locale={locale}
                          copy={copy}
                          className="inline"
                        />{" "}
                        {copy.perMonth}
                      </span>
                      <AnimatedBillingNote
                        annual={annual && plan.priceMonthly !== null && plan.priceMonthly > 0}
                        copy={copy}
                        className="mt-1 block text-[11px] text-[var(--ink-faint)]"
                      />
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
                          <ComparisonValueDisplay
                            row={row}
                            planId={plan.id}
                            locale={locale}
                            copy={copy}
                          />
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
            className="py-1 text-sm font-bold text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:underline"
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
        <p className="mt-3 text-xs">
          <Link
            href="/refunds"
            className="inline-flex py-1 text-xs font-semibold text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:underline"
          >
            {copy.refundLink}
          </Link>
        </p>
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
