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
import { NodeConstellation } from "@/components/decor";

export default function CTASection() {
 const { dict } = useLanguage();
 return (
 <section
 id="cta"
 className="band-cta relative overflow-hidden px-4 py-16 sm:py-20 sm:px-6 lg:px-8"
 >
 {/* La banda resta scura anche in tema chiaro: qui il testo deve
     restare bianco, quindi niente rimappature automatiche. */}
 <div className="pointer-events-none absolute inset-0">
  {/* Fascio di luce ciano, obliquo. */}
  <div className="decor-beam absolute inset-y-0 left-0 w-full text-secondary-500/25" />
  {/* Costellazione di nodi collegati: la rete del logo distesa
      sulla banda. */}
  <NodeConstellation toneClassName="text-secondary-500/30" />
 </div>
 <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

 <motion.div
 className="relative mx-auto max-w-5xl rounded-2xl border border-white/5 bg-neutral-900 p-6 text-center sm:p-10"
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
 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl"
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
 className="mx-auto mt-4 max-w-xl text-lg leading-7 text-neutral-400"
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
 className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-brand-500/20 transition-colors hover:bg-brand-400 "
 >
 {dict.cta.browseMarketplace}
 <ArrowRight
 size={18}
 className="transition-transform group-hover:translate-x-1"
 />
 </Link>
 <Link
 href="/dashboard"
 className="inline-flex items-center justify-center rounded-full border border-white/10 bg-neutral-900 px-8 py-4 text-base font-bold text-white shadow-sm transition-colors hover:border-white/20 "
 >
 {dict.cta.seeDashboard}
 </Link>
 </motion.div>
 </motion.div>
 </section>
 );
}
