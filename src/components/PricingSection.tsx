"use client";

import { useState } from "react";
import Link from "@/components/LocaleLink";
import { ArrowRight, Check, ChevronDown, Minus } from "@/components/icons";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { COMPARISON, COMPARISON_GROUPS, PLANS, type ComparisonRow, type PlanId } from "@/lib/pricing";
import { pricingCopy, type PricingCopy } from "@/lib/i18n/pricing";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import { useLanguage } from "./LanguageProvider";
import BasicAgentPicker from "./BasicAgentPicker";

function formatPrice(
  plan: (typeof PLANS)[number],
  annual: boolean,
  locale: string,
  copy: ReturnType<typeof pricingCopy>,
) {
  if (plan.priceMonthly === null) return copy.contactUs;
  const monthly = annual ? plan.priceYearly / 12 : plan.priceMonthly;
  // Formato unificato col punto decimale (€9.99) per coerenza con agents.ts.
  const formatted = Number.isInteger(monthly)
    ? monthly.toString()
    : monthly.toFixed(2);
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
        <Check aria-hidden="true" size={18} strokeWidth={2.6} className={`pricing-comparison-check pricing-comparison-check--${planId}`} />
      </span>
    ) : (
      <span className="inline-flex items-center justify-center">
        <span className="sr-only">{copy.comparisonNotIncluded}</span>
        <Minus aria-hidden="true" size={16} className="text-[var(--ink-faint)]" />
      </span>
    );
  }

  return (
    <span className="font-medium tabular-nums">
      {typeof value === "number"
        ? `${new Intl.NumberFormat(DATE_LOCALES[locale as Locale] ?? "en-US").format(value)} ${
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
  includeComparison = false,
  includeFaq = false,
  compareLink = false,
  heading = "h2",
  finalCta = true,
}: {
  className?: string;
  /** Tabella completa di confronto (pagina /plans). */
  includeComparison?: boolean;
  /** Domande frequenti sui piani (pagina /plans). */
  includeFaq?: boolean;
  /** Link "Confronta tutti i piani" verso /plans (landing). */
  compareLink?: boolean;
  /** h1 sulla pagina dedicata, h2 dentro la landing. */
  heading?: "h1" | "h2";
  /** Riquadro finale "Inizia gratis" (non sulla landing). */
  finalCta?: boolean;
}) {
  const { locale } = useLanguage();
  const copy = pricingCopy(locale);
  const [annual, setAnnual] = useState(false);
  const [comparisonPlanId, setComparisonPlanId] = useState<PlanId>("free");
  const selectedComparisonPlan =
    PLANS.find((plan) => plan.id === comparisonPlanId) ?? PLANS[0];
  // Basic: prima del checkout si scelgono i 3 agenti inclusi.
  const [basicPickerOpen, setBasicPickerOpen] = useState(false);
  const basicPlan = PLANS.find((plan) => plan.id === "basic");
  const basicCheckoutHref = basicPlan
    ? annual
      ? `${basicPlan.ctaHref}&interval=year`
      : basicPlan.ctaHref
    : "";

  return (
    <div className={`mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8 ${className}`}>
      <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
        {heading === "h1" ? (
          <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {copy.titleA} {copy.titleB}
          </h1>
        ) : (
          <h2 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {copy.titleA} {copy.titleB}
          </h2>
        )}
        <p className="mt-4 text-base leading-7 text-[var(--ink-muted)]">
          {copy.subtitle}
        </p>
        <p className="mt-2 text-sm font-medium text-[var(--ink-quiet)]">
          {copy.creditsExplanation}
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
          <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-xs font-bold text-brand-700 pricing-value-enter">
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
                highlighted
                  ? "border-brand-300/50"
                  : "border-line-soft"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <h3 className="text-lg font-bold text-[var(--ink)]">
                  {copy.planNames[plan.id]}
                </h3>
                {plan.badge && (
                  <span className="pricing-plan-badge">{copy.planBadges[plan.badge]}</span>
                )}
              </div>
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
              {plan.includes && (
                <p className="mt-6 text-sm font-semibold text-[var(--ink)]">
                  {copy.everythingIn.replace("{plan}", copy.planNames[plan.includes])}
                </p>
              )}
              <ul className={`${plan.includes ? "mt-3" : "mt-6"} flex-1 space-y-3`}>
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[var(--ink-quiet)]">
                    <Check size={16} className="pricing-plan-feature-check mt-0.5 shrink-0" />
                    <span>{copy.features[f]}</span>
                  </li>
                ))}
              </ul>
              {plan.id === "basic" ? (
                <button
                  type="button"
                  onClick={() => setBasicPickerOpen(true)}
                  className={`mt-6 inline-flex items-center justify-center rounded-full border border-line-strong px-4 py-2.5 text-sm font-bold o3d-button o3d-button--${color === "neutral" ? "black" : color}`}
                >
                  {copy.cta[plan.ctaKey]}
                </button>
              ) : (
                <Link
                  // Niente precaricamento: il link di un piano crea una sessione di
                  // pagamento Stripe, e il prefetch ne aprirebbe una per ogni visita.
                  prefetch={plan.billingPlanId ? false : undefined}
                  href={
                    plan.billingPlanId && annual
                      ? `${plan.ctaHref}&interval=year`
                      : plan.ctaHref
                  }
                  className={`mt-6 inline-flex items-center justify-center rounded-full border border-line-strong px-4 py-2.5 text-sm font-bold o3d-button o3d-button--${color === "neutral" ? "black" : color}`}
                >
                  {copy.cta[plan.ctaKey]}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <BasicAgentPicker
        open={basicPickerOpen}
        onClose={() => setBasicPickerOpen(false)}
        checkoutHref={basicCheckoutHref}
        copy={copy.basicPicker}
      />

      {/* Link rimborsi + disdetta in 1 click sotto le card */}
      <div className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[var(--ink-muted)]">
        <Link
          href="/refunds"
          className="font-semibold underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
        >
          {copy.refundLink}
        </Link>
        <span aria-hidden="true" className="hidden text-[var(--ink-faint)] sm:inline">
          ·
        </span>
        <span className="font-medium">{copy.cancelAnytimeOneClick}</span>
      </div>

      {compareLink && (
        <div className="mt-8 flex justify-center">
          <Link
            href="/plans#confronto"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:border-brand-400 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            {copy.compareAllLink}
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      )}

      {includeComparison && (
        <section
          id="confronto"
          aria-labelledby="pricing-comparison-title"
          className="pricing-comparison mx-auto mt-20 max-w-[var(--container-narrow)] scroll-mt-24 md:mt-28"
        >
          <div className="mb-8 max-w-2xl">
            <h2
              id="pricing-comparison-title"
              className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl"
            >
              {copy.comparisonTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
              {copy.comparisonSubtitle}
            </p>
          </div>

          {/* Mobile: un piano per volta, stesse sezioni della tabella */}
          <div className="md:hidden">
            <div
              className="grid grid-cols-4 gap-1 rounded-xl border border-line p-1"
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
                    className={`min-h-11 rounded-lg px-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                      isSelected ? "bg-brand-500 text-white" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {copy.planNames[plan.id]}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              <AnimatedPrice
                plan={selectedComparisonPlan}
                annual={annual}
                locale={locale}
                copy={copy}
                className="text-lg font-bold text-[var(--ink)]"
              />{" "}
              {copy.perMonth}
            </p>
            {COMPARISON_GROUPS.map((group) => (
              <div key={group} className="mt-6">
                <h3 className="border-b border-line-strong pb-2 text-sm font-bold text-[var(--ink)]">
                  {copy.comparisonGroups[group]}
                </h3>
                {COMPARISON.filter((row) => row.group === group).map((row) => (
                  <div key={row.id} className="border-b border-line py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 flex-1 text-sm font-semibold text-[var(--ink)]">
                        {copy.comparisonLabels[row.labelKey]}
                      </p>
                      <div className="max-w-[45%] shrink-0 text-right text-sm text-[var(--ink-quiet)]">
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
            ))}
          </div>

          {/* Desktop: tabella con intestazione fissa e una sezione per gruppo */}
          <table className="pricing-comparison-table hidden w-full text-sm md:table">
            <caption className="sr-only">{copy.comparisonTitle}</caption>
            <colgroup>
              <col className="w-[32%]" />
              {PLANS.map((plan) => (
                <col key={plan.id} className="w-[17%]" />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="pricing-comparison-sticky px-4 pb-4 pt-5 text-start align-bottom">
                  <span className="sr-only">{copy.comparisonFeatureColumn}</span>
                </th>
                {PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={`pricing-comparison-sticky pricing-comparison-column pricing-comparison-column--${plan.id} px-3 pb-4 pt-5 text-start align-bottom`}
                  >
                    <span className="block text-base font-bold text-[var(--ink)]">
                      {copy.planNames[plan.id]}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[var(--ink-muted)]">
                      <AnimatedPrice
                        plan={plan}
                        annual={annual}
                        locale={locale}
                        copy={copy}
                        className="text-sm font-bold text-[var(--ink)]"
                      />{" "}
                      {copy.perMonth}
                    </span>
                    {plan.id === "basic" ? (
                      <button
                        type="button"
                        onClick={() => setBasicPickerOpen(true)}
                        className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line-strong px-3 py-2 text-xs font-bold text-[var(--ink)] transition-colors hover:border-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                      >
                        {copy.cta[plan.ctaKey]}
                      </button>
                    ) : (
                      <Link
                        prefetch={plan.billingPlanId ? false : undefined}
                        href={plan.billingPlanId && annual ? `${plan.ctaHref}&interval=year` : plan.ctaHref}
                        className={`mt-3 inline-flex w-full items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                          plan.highlighted
                            ? "bg-brand-500 text-white hover:bg-brand-600"
                            : "border border-line-strong text-[var(--ink)] hover:border-brand-400"
                        }`}
                      >
                        {copy.cta[plan.ctaKey]}
                      </Link>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            {COMPARISON_GROUPS.map((group) => (
              <tbody key={group}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={PLANS.length + 1}
                    className="border-b border-line-strong px-4 pb-2 pt-8 text-start text-sm font-bold text-[var(--ink)]"
                  >
                    {copy.comparisonGroups[group]}
                  </th>
                </tr>
                {COMPARISON.filter((row) => row.group === group).map((row) => (
                  <tr key={row.id}>
                    <th scope="row" className="border-b border-line px-4 py-3.5 text-start align-top font-normal">
                      <span className="block font-semibold text-[var(--ink)]">
                        {copy.comparisonLabels[row.labelKey]}
                      </span>
                      <span className="mt-0.5 block max-w-sm text-xs leading-5 text-[var(--ink-muted)]">
                        {copy.comparisonDescriptions[row.descriptionKey]}
                      </span>
                    </th>
                    {PLANS.map((plan) => (
                      <td
                        key={plan.id}
                        className={`pricing-comparison-column pricing-comparison-column--${plan.id} border-b border-line px-3 py-3.5 text-start align-top text-[var(--ink-quiet)]`}
                      >
                        <ComparisonValueDisplay row={row} planId={plan.id} locale={locale} copy={copy} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </section>
      )}

      {includeFaq && (
        <section aria-labelledby="pricing-faq-title" className="mx-auto mt-20 max-w-3xl md:mt-28">
          <h2 id="pricing-faq-title" className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
            {copy.faqTitle}
          </h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {copy.faq.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-start text-base font-semibold text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400">
                  {item.q}
                  <ChevronDown aria-hidden size={18} className="shrink-0 text-[var(--ink-faint)] transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-2xl pb-5 text-sm leading-relaxed text-[var(--ink-muted)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}


      {/* CTA finale */}
      {finalCta && (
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
      )}
    </div>
  );
}

/** La sezione prezzi della landing: il contenuto dentro `#pricing`. */
export default function PricingSection() {
  return (
    <section id="pricing" className="relative isolate overflow-hidden py-20 sm:py-24">
      <div className="relative z-content">
        <PricingPlans compareLink finalCta={false} />
      </div>
    </section>
  );
}
