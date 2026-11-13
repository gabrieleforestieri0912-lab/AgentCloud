"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { PLANS } from "@/lib/pricing";
import { pricingCopy } from "@/lib/i18n/pricing";
import { useLanguage } from "./LanguageProvider";

function formatPrice(plan: (typeof PLANS)[number], annual: boolean, copy: ReturnType<typeof pricingCopy>) {
  if (plan.priceMonthly === null) return copy.contactUs;
  if (plan.priceMonthly === 0) return "€0";
  const monthly = annual
    ? Math.round(plan.priceMonthly * (1 - plan.annualDiscount / 100))
    : plan.priceMonthly;
  return `€${monthly}`;
}

/**
 * Il contenuto della sezione prezzi, senza il wrapper `<section>`.
 *
 * Estratto perché la stessa identica sezione serve in due posti: la landing
 * (dove vive in `#prezzi`) e il popup dentro la piattaforma, così chi è
 * autenticato — e quindi non passa più dalla landing — vede esattamente gli
 * stessi piani, lo stesso toggle e le stesse CTA. Una sola sorgente: se i
 * prezzi cambiano, cambiano in entrambi i posti.
 */
export function PricingPlans({
  className = "",
  decor = false,
}: {
  className?: string;
  /**
   * Monta le decorazioni della landing (anello sfumato e alone sul piano in
   * evidenza). Il popup dentro la piattaforma riusa questo componente e resta
   * com'è: le decorazioni sono opt-in, non cambiano l'aspetto del dialog.
   */
  decor?: boolean;
}) {
  const { locale } = useLanguage();
  const copy = pricingCopy(locale);
  const [annual, setAnnual] = useState(false);

  return (
    <div className={`mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">
          {copy.badge}
        </p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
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
            annual ? "border-brand-500 bg-brand-500/30" : "border-white/10 bg-white/5"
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
      <div className="mx-auto mt-12 grid max-w-6xl gap-5 lg:grid-cols-4">
        {PLANS.map((plan) => {
          const highlighted = plan.highlighted;
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border p-6 transition-transform o3d-card ${
                decor && highlighted ? "isolate " : ""
              }${
                highlighted
                  ? "border-brand-500/40 bg-neutral-900 shadow-xl shadow-brand-500/10 lg:-translate-y-2"
                  : "border-white/10 bg-neutral-900/60"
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
                <span className="absolute -top-3 start-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-[var(--ink)]">
                  {plan.badge === "mostChosen" ? "Più scelto" : "Per team"}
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
                  {formatPrice(plan, annual, copy)}
                </span>
                {plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                  <span className="text-sm text-[var(--ink-faint)]">
                    {annual ? copy.perYear : copy.perMonth}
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
                  <li key={f} className="flex items-start gap-2 text-sm text-neutral-300">
                    <Check size={16} className="mt-0.5 shrink-0 text-brand-400" />
                    <span>{copy.features[f]}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={plan.ctaHref}
                className={`mt-6 inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
                  highlighted
                    ? "bg-brand-500 text-white hover:bg-brand-400 o3d-button"
                    : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                {copy.cta[plan.ctaKey]}
              </Link>
            </div>
          );
        })}
      </div>

      {/* CTA finale */}
      <div className="mx-auto mt-20 max-w-3xl rounded-2xl border border-white/10 bg-neutral-900/60 p-8 text-center">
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
            className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-white/10"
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

/** La sezione prezzi della landing: il contenuto dentro `#prezzi`. */
export default function PricingSection() {
  return (
    <section id="prezzi" className="relative isolate overflow-hidden py-20 sm:py-24">
      {/* Sfumatura appena percepibile: la sezione si stacca dal bianco/nero
          senza raggi né bordi. Assoluta, quindi non muove nulla. */}
      <div aria-hidden="true" className="decor-wash absolute inset-0" />
      <div className="relative z-content">
        <PricingPlans decor />
      </div>
    </section>
  );
}
