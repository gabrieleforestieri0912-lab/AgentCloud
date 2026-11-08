"use client";
/**
 * Come funziona — quattro passi e un esempio concreto.
 *
 * Il chrome resta quieto: numeri, hairline, un solo accento brand. La
 * ricchezza sta nell'esempio: la colonna di setup a sinistra (agente scelto,
 * negozio collegato) e la finestra di chat a destra con i best-seller del
 * negozio e il link al carrello generato dall'agente.
 */
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { AGENTS, formatAgentPriceRange } from "@/lib/agents";
import { demoCopy } from "@/lib/i18n/how-it-works-demo";

// Prodotti dell'esempio: nomi e prezzi non si traducono, sono il catalogo di
// un negozio fittizio. `share` è la larghezza della barra proporzionale.
const DEMO_PRODUCTS = [
  { name: "Essential Hoodie", price: "€59", share: 100 },
  { name: "Basic Tee", price: "€24", share: 62 },
  { name: "Logo Cap", price: "€19", share: 38 },
];

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const demo = demoCopy(locale);
  const categories = new Set(AGENTS.map((a) => a.category)).size;

  return (
    <section id="come-funziona" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <motion.div className="mx-auto max-w-3xl" {...reveal(16, 0.5)}>
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {hw.titleA} {hw.titleB}
          </h2>
          <p className="mt-4 text-base leading-7 text-neutral-400">
            {hw.subtitle}
          </p>
        </motion.div>

        {/* Quattro passi: righe tipografiche separate da hairline, niente card. */}
        <ol className="mx-auto mt-12 grid max-w-5xl gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {hw.steps.map((s, idx) => {
            const desc =
              idx === 0
                ? t(s.desc, {
                    count: AGENTS.length,
                    cats: categories,
                    price: formatAgentPriceRange(locale),
                  })
                : s.desc;
            return (
              <li key={s.title} className="border-t border-white/10 pt-4">
                <span className="text-xs font-semibold tabular-nums text-brand-400">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 text-sm font-semibold text-white">
                  {s.title}
                </p>
                <p className="mt-1.5 text-sm leading-6 text-neutral-400">
                  {desc}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Esempio: setup a sinistra, chat a destra. */}
        <motion.div className="mx-auto mt-16 max-w-5xl" {...reveal(16, 0.4)}>
          <p className="border-b border-white/10 pb-3 text-sm font-semibold text-white">
            {hw.demoTitle}
          </p>

          <div className="mt-6 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
            {/* Rail del setup: agente scelto, strumento collegato. */}
            <div className="relative">
              <span
                aria-hidden
                className="absolute bottom-3 left-[11px] top-3 w-px bg-white/10"
              />
              <div className="space-y-7">
                <div className="relative flex gap-4">
                  <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                    <Check size={13} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-500">
                      {hw.demoStep1}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {hw.demoAgentName}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {hw.demoAgentPrice} · {hw.demoAgentReady}
                    </p>
                  </div>
                </div>

                <div className="relative flex gap-4">
                  <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-neutral-950 text-brand-300">
                    <Check size={13} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-500">
                      {hw.demoStep2}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {hw.demoConnected}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Finestra di chat con il risultato. */}
            <div>
              <p className="text-xs font-medium text-neutral-500">
                {hw.demoStep3}
              </p>
              <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-neutral-900">
                <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5">
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full bg-brand-400"
                  />
                  <p className="text-xs font-semibold text-white">
                    {hw.demoAgentName}
                  </p>
                </div>

                <div className="space-y-4 px-4 py-4">
                  <div className="flex justify-end">
                    <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-500 px-3.5 py-2 text-xs leading-5 text-white">
                      {demo.question}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-neutral-500">
                      {demo.bestSellers}
                    </p>
                    <ul className="mt-2 divide-y divide-white/5 rounded-lg border border-white/5">
                      {DEMO_PRODUCTS.map((product) => (
                        <li
                          key={product.name}
                          className="flex items-center gap-3 px-3 py-2.5"
                        >
                          <span className="flex-1 truncate text-xs font-semibold text-white">
                            {product.name}
                          </span>
                          <span
                            aria-hidden
                            className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-white/5 sm:block"
                          >
                            <span
                              className="block h-full rounded-full bg-brand-400/70"
                              style={{ width: `${product.share}%` }}
                            />
                          </span>
                          <span className="w-9 text-right text-xs tabular-nums text-neutral-400">
                            {product.price}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 rounded-lg border border-white/5 bg-neutral-950 px-3 py-2.5">
                      <p className="text-xs leading-5 text-neutral-400">
                        {hw.demoResult}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white">
                        {demo.cart}
                        <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
