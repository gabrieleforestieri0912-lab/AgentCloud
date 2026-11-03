"use client";

import Link from "next/link";
import { PRICING_TIERS } from "@/lib/billing/pricing";
import { getPricingCopy } from "@/lib/i18n/pricing";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { useLanguage } from "./LanguageProvider";
import {
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Bot,
  Store,
} from "lucide-react";

/**
 * Sezione prezzi: è il contenuto della pagina /pricing estratto qui così che
 * la landing possa mostrarla come sezione (id="prezzi") senza duplicare il
 * markup. La pagina /pricing la riusa identica, cambiando solo il titolo in
 * h1 tramite la prop `asPage` (SEO: la pagina dedicata mantiene l'h1, la
 * landing un h2 perché un documento con più h1 perde gerarchia).
 *
 * I testi arrivano dal dizionario dedicato (i18n/pricing.ts, tutte le
 * lingue); prezzi, token e limiti restano su PRICING_TIERS così la tabella
 * di confronto non può andare in disallineamento con i piani veri.
 */
export default function PricingSection({
  asPage = false,
}: {
  asPage?: boolean;
}) {
  const { locale } = useLanguage();
  const c = getPricingCopy(locale);
  const fmt = new Intl.NumberFormat(DATE_LOCALES[locale]).format;

  const trial = PRICING_TIERS.find((t) => t.id === "trial")!;
  const starter = PRICING_TIERS.find((t) => t.id === "starter")!;
  const pro = PRICING_TIERS.find((t) => t.id === "pro")!;
  const tierCopy = (id: "trial" | "starter" | "pro") => c.tiers[id];

  // Le prime tre righe derivano dai tiers (prezzo, agenti, token): numeri
  // veri, formattati con la lingua attiva. Le altre righe sono testo puro.
  const tableRows: { label: string; cells: [string, string, string] }[] = [
    {
      label: c.table.rows.monthlyPrice,
      cells: [
        trial.priceDisplay,
        starter.priceDisplay + tierCopy("starter").billingPeriod,
        pro.priceDisplay + tierCopy("pro").billingPeriod,
      ],
    },
    {
      label: c.table.rows.agents,
      cells: [
        c.table.cells.trialAgents,
        c.table.cells.starterAgents,
        tierCopy("pro").agentLimitDisplay,
      ],
    },
    {
      label: c.table.rows.tokens,
      cells: [fmt(trial.tokens), fmt(starter.tokens), fmt(pro.tokens)],
    },
    {
      label: c.table.rows.supportAgent,
      cells: [c.table.cells.included, c.table.cells.included, c.table.cells.included],
    },
    {
      label: c.table.rows.orders,
      cells: [c.table.cells.included, c.table.cells.included, c.table.cells.included],
    },
    {
      label: c.table.rows.reports,
      cells: [c.table.cells.included, c.table.cells.included, c.table.cells.advanced],
    },
    {
      label: c.table.rows.inventory,
      cells: [c.table.cells.included, c.table.cells.optionIn3, c.table.cells.withAlert],
    },
    {
      label: c.table.rows.marketing,
      cells: [c.table.cells.included, c.table.cells.optionIn3, c.table.cells.emailWhats],
    },
    {
      label: c.table.rows.integration,
      cells: [c.table.cells.includedF, c.table.cells.includedF, c.table.cells.includedF],
    },
    {
      label: c.table.rows.channels,
      cells: ["Web Chat", "Web Chat + Email", "Web + Email + WhatsApp"],
    },
    {
      label: c.table.rows.support,
      cells: [
        c.table.cells.supportTrial,
        c.table.cells.supportStarter,
        c.table.cells.supportPro,
      ],
    },
  ];

  const Head = asPage ? "h1" : "h2";

  return (
    <section id="prezzi" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
            <Sparkles size={14} />
            {c.badge}
          </div>
          <Head className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {c.titleA}{" "}
            <span className="bg-linear-to-r from-brand-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
              {c.titleB}
            </span>
          </Head>
          <p className="mt-5 text-lg leading-8 text-neutral-400">{c.subtitle}</p>

          {/* Quick trust pill */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-neutral-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-400" />
              {c.pills.free}
            </span>
            <span className="flex items-center gap-1.5">
              <Store size={16} className="text-brand-400" />
              {c.pills.platforms}
            </span>
            <span className="flex items-center gap-1.5">
              <Zap size={16} className="text-amber-400" />
              {c.pills.setup}
            </span>
          </div>
        </div>

        {/* Pricing cards grid */}
        <div className="mt-14 grid gap-8 lg:grid-cols-3 lg:items-stretch">
          {PRICING_TIERS.map((tier) => {
            const copy = tierCopy(tier.id);
            const isPro = tier.id === "pro";

            return (
              <div
                key={tier.id}
                className={`relative flex flex-col justify-between rounded-3xl p-8 transition-all duration-300 ${
                  tier.highlight
                    ? "border-2 border-brand-500 bg-neutral-900/90 shadow-2xl shadow-brand-500/20 lg:-translate-y-2"
                    : "border border-white/10 bg-neutral-900/60 hover:border-white/20 hover:bg-neutral-900/80"
                }`}
              >
                {/* Popular badge */}
                {copy.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span
                      className={`rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                        tier.highlight
                          ? "bg-brand-500 text-white shadow-lg shadow-brand-500/40"
                          : "border border-white/10 bg-neutral-800 text-neutral-300"
                      }`}
                    >
                      {copy.badge}
                    </span>
                  </div>
                )}

                <div>
                  {/* Tier Title & Agent Count */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{copy.name}</h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-brand-400">
                        <Bot size={14} />
                        {copy.agentLimitDisplay}
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-neutral-400">
                    {copy.description}
                  </p>

                  {/* Price display */}
                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                    <span className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                      {tier.priceDisplay}
                    </span>
                    <span className="text-sm font-semibold text-neutral-400">
                      {copy.billingPeriod}
                    </span>
                  </div>

                  {/* Feature list */}
                  <div className="mt-6 space-y-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                      {c.includes}
                    </p>
                    <ul className="space-y-2.5 text-sm">
                      {copy.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-neutral-300">
                          <Check
                            size={16}
                            className={`mt-0.5 shrink-0 ${
                              tier.highlight ? "text-brand-400" : "text-emerald-400"
                            }`}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* CTA button */}
                <div className="mt-8 pt-4">
                  <Link
                    href={tier.ctaHref}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition-all duration-200 ${
                      tier.highlight
                        ? "bg-brand-500 text-white shadow-xl shadow-brand-500/30 hover:bg-brand-400 hover:shadow-brand-500/50 hover:-translate-y-0.5 active:scale-[0.98]"
                        : isPro
                        ? "border border-brand-500/50 bg-brand-500/10 text-brand-300 hover:bg-brand-500/20 hover:border-brand-500"
                        : "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20"
                    }`}
                  >
                    {copy.cta}
                    <ArrowRight size={16} />
                  </Link>
                  <p className="mt-2.5 text-center text-xs text-neutral-500">
                    {c.ctaNotes[tier.id as "trial" | "starter" | "pro"]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="mt-20 sm:mt-28">
          <div className="text-center">
            <h3 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {c.table.heading}
            </h3>
            <p className="mt-3 text-base text-neutral-400">{c.table.sub}</p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-3xl border border-white/10 bg-neutral-900/50 p-4 sm:p-6">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400">
                  <th className="py-4 font-bold text-white">{c.table.th.features}</th>
                  <th className="py-4 text-center font-bold text-neutral-300">
                    {c.table.th.trial}
                  </th>
                  <th className="py-4 text-center font-bold text-brand-400">
                    {c.table.th.starter}
                  </th>
                  <th className="py-4 text-center font-bold text-purple-400">
                    {c.table.th.pro}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-neutral-300">
                {tableRows.map(({ label, cells }, rowIdx) => (
                  <tr key={label}>
                    <td className="py-3.5 font-medium">{label}</td>
                    {cells.map((cell, colIdx) => {
                      // Tono coerente con la versione precedente: le celle
                      // "incluso" in verde, prezzo/limiti in evidenza.
                      const green = new Set([
                        c.table.cells.included,
                        c.table.cells.includedF,
                        c.table.cells.advanced,
                        c.table.cells.withAlert,
                        c.table.cells.emailWhats,
                      ]).has(cell);
                      let tone = "";
                      if (green) tone = "text-emerald-400";
                      else if (rowIdx === 0) tone = "font-bold text-white";
                      else if (rowIdx === 1 && colIdx === 1)
                        tone = "font-semibold text-brand-400";
                      else if (rowIdx === 1 && colIdx === 2)
                        tone = "font-semibold text-purple-400";
                      else if (rowIdx === 2 && colIdx === 2)
                        tone = "font-semibold text-white";
                      return (
                        <td key={colIdx} className={`py-3.5 text-center ${tone}`}>
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div className="mt-20 overflow-hidden rounded-3xl border border-brand-500/30 bg-linear-to-r from-brand-950 via-neutral-900 to-purple-950/40 p-8 text-center sm:p-12">
          <h3 className="text-2xl font-extrabold text-white sm:text-3xl">{c.bottom.title}</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-neutral-300">
            {c.bottom.sub}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-500/30 hover:bg-brand-400"
            >
              {c.bottom.primary}
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              {c.bottom.secondary}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
