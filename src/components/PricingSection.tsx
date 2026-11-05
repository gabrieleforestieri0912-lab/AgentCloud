"use client";

import Link from "next/link";
import { PLANS, EXTRA_AGENT_PRICE, CREDIT_PACK } from "@/lib/plans";
import { formatPrice } from "@/lib/format";
import { Check, ArrowRight, Bot } from "lucide-react";

export default function PricingSection() {
  return (
    <section id="pricing" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-5 text-lg leading-8 text-neutral-400">
            Start with a 14-day free trial — no card required. Upgrade when you&apos;re ready.
          </p>
          <p className="mt-2 text-xs text-neutral-500">Prices shown excluding VAT where applicable.</p>
        </div>

        {/* Pricing cards */}
        <div className="mt-14 grid gap-8 lg:grid-cols-3 lg:items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-8 backdrop-blur-xl transition-all duration-300 ${
                plan.highlight
                  ? "border-brand-500/40 bg-brand-500/[0.08] shadow-2xl shadow-brand-500/30 lg:-translate-y-2 hover:shadow-2xl hover:shadow-brand-500/40"
                  : "border-white/10 bg-white/[0.04] hover:-translate-y-1 hover:border-brand-500/30 hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-brand-500/20"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-brand-500 px-3.5 py-1 text-xs font-bold tracking-wide text-white shadow-lg shadow-brand-500/40">
                    Most popular
                  </span>
                </div>
              )}
              <div>
                <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-brand-400">
                  <Bot size={14} />
                  {typeof plan.includedAgents === "number"
                    ? `Up to ${plan.includedAgents} agents`
                    : "All core agents"}
                </div>
                <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                  <span className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                    {formatPrice(plan.priceMonthly)}
                  </span>
                  <span className="text-sm font-semibold text-neutral-400">/month</span>
                </div>
                <div className="mt-6 space-y-3.5">
                  <p className="text-xs font-bold text-neutral-400">Includes:</p>
                  <ul className="space-y-2.5 text-sm">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm font-medium text-neutral-300">
                        <Check size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8 pt-4">
                <Link
                  href={`/api/billing/payment-link?planId=${plan.id}&interval=month`}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition-all duration-200 ${
                    plan.highlight
                      ? "bg-brand-500 text-white shadow-xl shadow-brand-500/30 hover:bg-brand-400 hover:shadow-brand-500/50 hover:-translate-y-0.5 active:scale-[0.98]"
                      : "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-brand-500/40 hover:text-white hover:-translate-y-0.5"
                  }`}
                >
                  Get started
                  <ArrowRight size={16} />
                </Link>
                <p className="mt-2.5 text-center text-xs text-neutral-500">
                  {formatPrice(plan.priceYearly)} billed annually (−20%)
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Add-ons */}
        <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-white/10 bg-neutral-900/50 p-6 text-center">
          <p className="text-sm text-neutral-300">
            Need just one agent? Add it for{" "}
            <span className="font-bold text-white">{formatPrice(EXTRA_AGENT_PRICE)}/month</span> on Starter.
          </p>
          <p className="mt-2 text-sm text-neutral-300">
            Need more credits?{" "}
            <span className="font-bold text-white">+{CREDIT_PACK.credits} credits for {formatPrice(CREDIT_PACK.price)}</span>.
          </p>
        </div>

        {/* Azione unica della sezione: il resto dei CTA vive nella sezione finale */}
        <div className="mt-12 text-center">
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-500/20 transition-all hover:-translate-y-0.5 hover:bg-brand-400"
          >
            Start free trial
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}