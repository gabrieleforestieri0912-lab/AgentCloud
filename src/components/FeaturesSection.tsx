"use client";
import Image from "next/image";
import Link from "next/link";
import { reveal } from "@/lib/motion";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { AVAILABLE_AGENTS } from "@/lib/agents";
import { FEATURE_PATHS, FEATURE_SLUGS, type FeatureSlug } from "@/lib/i18n/featureDetails";
import DotGrid from "@/components/decor/DotGrid";

/**
 * Sezione funzionalità: griglia bento.
 *
 * Una card grande a sinistra (il catalogo) e quattro card minori. In ogni
 * card entra dall'angolo in basso a destra una foto del prodotto vero,
 * ritagliata sul dettaglio di cui parla la card: catalogo, connessioni,
 * chat, risultati della dashboard, automazioni.
 *
 * Le foto sono in `public/feature-shots/<nome>.<it|en>.webp` (2x, dati di un
 * negozio di prova); le altre lingue usano la versione inglese.
 */

// Foto per funzionalità, con le dimensioni reali dei file (evitano salti di
// layout mentre l'immagine carica).
const SHOTS: Record<FeatureSlug, { name: string; width: number; height: number }> = {
 agents: { name: "agents", width: 1440, height: 768 },
 integrations: { name: "integrations", width: 1440, height: 822 },
 chat: { name: "chat", width: 1440, height: 1062 },
 dashboard: { name: "dashboard", width: 1440, height: 546 },
 "agents-autonomous": { name: "autonomous", width: 1440, height: 882 },
};

export default function FeaturesSection() {
 const { dict, locale } = useLanguage();
 const media = locale === "it" ? "it" : "en";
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
  <DotGrid className="opacity-35" gap={30} />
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
      const shot = slug ? SHOTS[slug] : undefined;
      return (
       <motion.div
        key={f.title}
        className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line surface-base p-5 transition hover:border-brand-500/40 sm:p-6 ${
         large ? "sm:col-span-2" : ""
        } ${SPANS[idx] ?? ""}`}
        {...reveal(10, 0.35)}
       >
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

        {large && (
         <Link
          href={href}
          className="relative mt-3 inline-flex w-fit items-center gap-1.5 py-1 text-sm font-bold text-brand-400 transition hover:gap-2.5 hover:text-brand-300"
         >
          {ft.showDetails}
          <ArrowRight size={14} />
         </Link>
        )}

        {/* Foto del prodotto: esce dal bordo destro e inferiore della card,
            come una finestra appoggiata sotto. */}
        {shot && (
         <div
          className={`relative -mb-5 -mr-5 mt-5 sm:-mb-6 sm:-mr-6 ${
           large ? "min-h-[260px] flex-1" : "h-[190px]"
          }`}
         >
          <Image
           src={`/feature-shots/${shot.name}.${media}.webp`}
           alt=""
           width={shot.width}
           height={shot.height}
           sizes="(min-width: 1024px) 720px, 90vw"
           className={`absolute left-0 top-0 max-w-none rounded-tl-xl border-l border-t border-line ${
            large ? "h-full w-full object-cover object-left-top" : "h-auto w-[135%]"
           }`}
          />
         </div>
        )}
       </motion.div>
      );
     })}
    </div>
   </div>
  </section>
 );
}
