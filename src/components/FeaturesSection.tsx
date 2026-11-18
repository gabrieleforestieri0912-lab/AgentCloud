"use client";
import Link from "next/link";
import { reveal } from "@/lib/motion";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { AVAILABLE_AGENTS } from "@/lib/agents";
import { FEATURE_PATHS, FEATURE_SLUGS } from "@/lib/i18n/featureDetails";
import { Grain } from "@/components/decor";
import FeaturePreview from "./features/FeaturePreview";

/**
 * Sezione funzionalità: griglia bento.
 *
 * Una card grande a sinistra (l'anteprima del catalogo) e quattro card
 * minori con una composizione diversa ciascuna: loghi delle integrazioni,
 * una conversazione, una tabella di report, una timeline di agenti
 * autonomi. Ogni card mostra il prodotto reale in un frammento, non
 * un'icona generica.
 */
export default function FeaturesSection() {
 const { dict } = useLanguage();
 const ft = dict.features;
 const categories = new Set(AVAILABLE_AGENTS.map((a) => a.category)).size;

 // Grandezza di ogni card nella griglia a 12 colonne: la prima occupa due
 // righe, le altre quattro si dispongono a coppie sulla destra e sotto.
 const SPANS = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-6",
 ];

 return (
  <section id="features" className="relative overflow-hidden py-20 sm:py-24">
   {/* Sfondo alternato della sezione: due gradienti morbidi sopra una
       superficie appena piu' chiara. E' l'unico "respiro" del ritmo di
       pagina tra la hero e la banda scura finale. */}
   <div aria-hidden="true" className="decor-mesh absolute inset-0" />
   <Grain />
   <div className="relative z-content mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
    <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
     <h2 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
      {ft.titleA} {ft.titleB}
     </h2>
    </motion.div>

    <div className="mx-auto mt-12 grid max-w-[var(--container-narrow)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
     {ft.items.map((f, idx) => {
      const slug = FEATURE_SLUGS[idx];
      const href = slug ? FEATURE_PATHS[slug] : "/agents";
      const desc =
       idx === 0 ? t(f.desc, { count: AVAILABLE_AGENTS.length, cats: categories }) : f.desc;
      const large = idx === 0;
      return (
       <motion.div
        key={f.title}
        className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-neutral-900 to-neutral-950 p-5 transition hover:border-brand-500/40 sm:p-6 ${
         large ? "sm:col-span-2" : ""
        } ${SPANS[idx] ?? ""}`}
        {...reveal(10, 0.35)}
       >
        <div className="absolute -end-8 -top-8 h-24 w-24 rounded-full bg-brand-500/10 blur-2xl transition group-hover:bg-brand-500/20" />
        <div className="relative flex items-start justify-between gap-3">
         <p className="text-lg font-bold text-[var(--ink)]">{f.title}</p>
         {!large && (
          <Link
           href={href}
           aria-label={`${ft.showDetails}: ${f.title}`}
           className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-[var(--ink-muted)] transition hover:border-brand-500/40 hover:text-brand-300"
          >
           <ArrowRight size={14} />
          </Link>
         )}
        </div>
        <p className="relative mt-2 text-sm leading-6 text-[var(--ink-muted)]">{desc}</p>

        {/* Frammento reale del prodotto: cambia a ogni funzionalità. */}
        <div
         className={`relative mt-4 flex-1 ${large ? "min-h-[220px]" : "h-[132px]"}`}
        >
         <FeaturePreview index={idx} />
        </div>

        {large && (
         <Link
          href={href}
          className="relative mt-4 inline-flex w-fit items-center gap-1.5 py-1 text-sm font-bold text-brand-400 transition hover:gap-2.5 hover:text-brand-300"
         >
          {ft.showDetails}
          <ArrowRight size={14} />
         </Link>
        )}
       </motion.div>
      );
     })}
    </div>
   </div>
  </section>
 );
}
