"use client";

/**
 * Sezione CTA finale della landing: invita a entrare in chat o a esplorare il
 * marketplace. Testi localizzati (dizionario) e micro-animazioni framer-motion
 * in ingresso allo scroll.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageProvider";
import { Grain, NodeConstellation } from "@/components/decor";

export default function CTASection() {
  const { dict } = useLanguage();
  return (
    <section
      id="cta"
      className="relative isolate overflow-hidden px-4 py-16 sm:py-20 sm:px-6 lg:px-8"
    >
      {/* Banda scura in entrambi i temi: nero → blu notte, con il fascio di
          luce ciano dall'alto, la costellazione di nodi e la grana. Tutto a
          `-z-10` dentro la sezione `isolate`: sotto ogni testo e pulsante,
          mai sopra, e nessuno strato riceve click. */}
      <div aria-hidden="true" className="decor-band absolute inset-0 -z-10" />
      <NodeConstellation className="-z-10 inset-x-0 top-0 h-[200px] w-full sm:h-[320px]" />
      <Grain className="-z-10" />

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      <motion.div
        className="relative mx-auto max-w-5xl rounded-2xl border border-line-hair surface-raised p-6 text-center sm:p-10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              duration: 0.6,
              ease: "easeOut",
              staggerChildren: 0.1,
              delayChildren: 0.1,
            },
          },
        }}
      >
        <motion.h2
          className="text-4xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-5xl md:text-6xl"
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
          }}
        >
          {dict.cta.titleA}
          <br />
          {dict.cta.titleB}
        </motion.h2>

        <motion.p
          className="mx-auto mt-4 max-w-xl text-lg leading-7 text-[var(--ink-muted)]"
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
          }}
        >
          {dict.cta.subtitle}
        </motion.p>

        {/* Piano gratuito: l'invito a provare gratis vive qui, al momento della
            conversione, invece che nella hero. */}
        <motion.div
          className="mx-auto mt-5 flex justify-center"
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
          }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-[13px] sm:text-sm font-bold text-brand-400">
            {dict.hero.freeTrialNote}
          </span>
        </motion.div>

        <motion.div
          className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
          }}
        >
          <Link
            href="/agents"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-4 text-base font-bold text-[var(--ink)] shadow-xl shadow-brand-500/20 transition-colors hover:bg-brand-400 o3d-button"
          >
            {dict.cta.browseMarketplace}
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full border border-line surface-raised px-8 py-4 text-base font-bold text-[var(--ink)] shadow-sm transition-colors hover:border-line-strong-hover "
          >
            {dict.cta.seeDashboard}
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
