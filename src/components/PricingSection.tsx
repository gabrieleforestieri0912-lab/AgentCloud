"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { PLANS, COMPARISON, type PlanId } from "@/lib/pricing";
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

export default function PricingSection() {
  const { locale, dict } = useLanguage();
  const copy = pricingCopy(locale);
  const [annual, setAnnual] = useState(false);

  return (
    <section id="prezzi" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">
            {copy.badge}
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {copy.titleA} {copy.titleB}
          </h2>
          <p className="mt-4 text-base leading-7 text-neutral-400">
            {copy.subtitle}
          </p>
        </motion.div>

        {/* Toggle Mensile / Annuale */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <span className={`text-sm font-semibold ${!annual ? "text-white" : "text-neutral-500"}`}>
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
          <span className={`text-sm font-semibold ${annual ? "text-white" : "text-neutral-500"}`}>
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
                className={`relative flex flex-col rounded-2xl border p-6 transition-transform ${
                  highlighted
                    ? "border-brand-500/40 bg-neutral-900 shadow-xl shadow-brand-500/10 lg:-translate-y-2"
                    : "border-white/10 bg-neutral-900/60"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                    {plan.badge === "mostChosen" ? "Più scelto" : "Per team"}
                  </span>
                )}
                <h3 className="text-lg font-bold text-white">
                  {copy.planNames[plan.id]}
                </h3>
                <p className="mt-1 text-sm leading-6 text-neutral-400">
                  {copy.planDescriptions[plan.id]}
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-white">
                    {formatPrice(plan, annual, copy)}
                  </span>
                  {plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                    <span className="text-sm text-neutral-500">
                      {annual ? copy.perYear : copy.perMonth}
                    </span>
                  )}
                </div>
                {annual && plan.priceMonthly !== null && plan.priceMonthly > 0 && (
                  <p className="mt-1 text-xs text-neutral-500">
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
                      ? "bg-brand-500 text-white hover:bg-brand-400"
                      : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                  }`}
                >
                  {copy.cta[plan.ctaKey]}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Tabella comparativa */}
        <div className="mx-auto mt-20 max-w-6xl">
          <h3 className="text-2xl font-bold text-white">{copy.comparisonTitle}</h3>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th className="px-4 py-3 text-left font-semibold text-neutral-400" />
                  {PLANS.map((p) => (
                    <th
                      key={p.id}
                      className={`px-4 py-3 text-center font-bold ${
                        p.highlighted ? "text-brand-300" : "text-white"
                      }`}
                    >
                      {copy.planNames[p.id]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.labelKey} className="border-b border-white/5">
                    <td className="px-4 py-3 font-medium text-neutral-300">
                      {copy.comparisonLabels[row.labelKey]}
                    </td>
                    {PLANS.map((p) => {
                      const v = row.values[p.id];
                      return (
                        <td key={p.id} className="px-4 py-3 text-center text-neutral-300">
                          {typeof v === "boolean" ? (
                            v ? (
                              <Check size={16} className="mx-auto text-brand-400" />
                            ) : (
                              <span className="text-neutral-600">—</span>
                            )
                          ) : (
                            v
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-20 max-w-3xl">
          <h3 className="text-2xl font-bold text-white">{copy.faqTitle}</h3>
          <div className="mt-6 divide-y divide-white/5 rounded-2xl border border-white/10">
            {copy.faq.map((item, i) => (
              <details key={i} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                  {item.q}
                  <span className="text-neutral-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* CTA finale */}
        <div className="mx-auto mt-20 max-w-3xl rounded-2xl border border-white/10 bg-neutral-900/60 p-8 text-center">
          <h3 className="text-2xl font-bold text-white">{copy.finalCtaTitle}</h3>
          <p className="mt-3 text-base leading-7 text-neutral-400">
            {copy.finalCtaSubtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-400"
            >
              {copy.finalCtaPrimary}
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
            >
              {copy.finalCtaSecondary}
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-500">
            {copy.reassurance.map((r) => (
              <span key={r} className="flex items-center gap-1.5">
                <Check size={12} className="text-brand-400" />
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
