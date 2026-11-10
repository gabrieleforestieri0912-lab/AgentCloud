"use client";
import Link from "next/link";
import { reveal } from "@/lib/motion";
import { motion } from "framer-motion";
import {
 Bot,
 Timer,
 PlugZap,
 MessagesSquare,
 LayoutDashboard,
 ArrowRight,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { AGENTS } from "@/lib/agents";
import { FEATURE_PATHS, FEATURE_SLUGS } from "@/lib/i18n/featureDetails";

const FEATURE_ICONS = [Bot, Timer, PlugZap, MessagesSquare, LayoutDashboard];

export default function FeaturesSection() {
 const { dict } = useLanguage();
 const ft = dict.features;
 const categories = new Set(AGENTS.map((a) => a.category)).size;

 return (
  <section id="funzionalita" className="relative overflow-hidden bg-secondary-950 py-20 sm:py-24">
   {/* Mesh di tre gradienti molto morbidi: spezza il fondo continuo
       senza aggiungere bordi o ombre. `bg-secondary-950` in tema
       chiaro diventa carta, in tema scuro blu notte: lo sfondo
       alterna da solo. */}
   <div className="decor-glow pointer-events-none absolute left-[12%] top-[10%] h-[46%] w-[42%] text-brand-500/12" />
   <div className="decor-glow pointer-events-none absolute right-[8%] top-[38%] h-[40%] w-[36%] text-secondary-500/10" />
   <div className="decor-glow pointer-events-none absolute bottom-[4%] left-[38%] h-[34%] w-[30%] text-brand-400/8" />
   <div className="relative z-10 mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
    <motion.div className="mx-auto max-w-3xl text-center" {...reveal(16, 0.5)}>
     <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
      {ft.titleA} {ft.titleB}
     </h2>
    </motion.div>

    <div className="mx-auto mt-12 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
     {ft.items.map((f, idx) => {
      const Icon = FEATURE_ICONS[idx] ?? Bot;
      const slug = FEATURE_SLUGS[idx];
      const href = slug ? FEATURE_PATHS[slug] : "/agents";
      const desc =
       idx === 0 ? t(f.desc, { count: AGENTS.length, cats: categories }) : f.desc;
      return (
       <motion.div
        key={f.title}
        className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 transition hover:border-brand-500/40"
        {...reveal(10, 0.35)}
       >
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/10 blur-2xl transition group-hover:bg-brand-500/20" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-500/20">
         <Icon size={22} />
        </div>
        <p className="relative mt-5 text-lg font-bold text-white">{f.title}</p>
        <p className="relative mt-2 text-sm leading-6 text-neutral-400">{desc}</p>
        <Link
         href={href}
         className="relative mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-brand-400 transition hover:gap-2.5 hover:text-brand-300"
        >
         {ft.showDetails}
         <ArrowRight size={14} />
        </Link>
       </motion.div>
      );
     })}
    </div>
   </div>
  </section>
 );
}
