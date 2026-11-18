"use client";

/**
 * Sezione marketplace della landing: titolo, sottoinsieme di agenti in
 * evidenza e CTA verso /agents. Solo presentazione.
 */
import Link from "next/link";
import { reveal } from "@/lib/motion";
import { Puzzle, Zap, Clock3, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageProvider";
import { AGENTS, localizeAgent } from "@/lib/agents";
import AgentIcon from "./AgentIcon";
import { CloudOutline, Spotlight, trackSpotlight } from "@/components/decor";

export default function MarketplaceSection() {
 const { dict, locale } = useLanguage();
 const mp = dict.marketplace;
 const ECOMMERCE_AGENT_SLUGS = [
 "support-agent",
 "order-shipping-manager",
 "business-manager",
 ];
 const previewAgents = ECOMMERCE_AGENT_SLUGS.map((slug) => {
 const a = AGENTS.find((agent) => agent.slug === slug);
 return a ? localizeAgent(a, locale) : null;
 }).filter((a): a is NonNullable<typeof a> => Boolean(a));
 return (
 <section id="agent-store" className="py-24">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
 {/* Header */}
 <motion.div className="mb-10" {...reveal(30, 0.6)}>
 <h2 className="max-w-3xl text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
 {dict.marketplace.titleA}
 <br />
 {dict.marketplace.titleB}
 </h2>
 </motion.div>

 {/* Anteprima catalogo reale — 5 agenti con dati verificabili */}
 <motion.div
 className="mb-10"
 initial="hidden"
 whileInView="visible"
 viewport={{ once: true, margin: "-100px" }}
 variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
 >
 <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
 <h3 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
 {locale === "it" ? "3 Agenti essenziali per il tuo store" : mp.previewTitle}
 </h3>
 <Link href="/agents" className="py-1 text-sm font-bold text-brand-400 hover:text-brand-300">{mp.viewAllLink}</Link>
 </div>
 <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {/* Sagoma della nuvola del logo, dietro la fila di card: si vede
 negli spazi tra una card e l'altra, mai sopra il testo. */}
 <CloudOutline className="pointer-events-none start-1/2 top-1/2 h-[420px] w-[1020px] max-w-none -translate-x-1/2 -translate-y-1/2" />
 {previewAgents.map((agent, idx) => (
 <motion.div
 key={agent.slug}
 variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
 onPointerMove={trackSpotlight}
 className="decor-spot-group isolate group relative flex flex-col overflow-hidden rounded-2xl border border-line-hair surface-raised p-4 hover:border-brand-500/20 hover:surface-raised-hover transition-colors"
 >
 {/* Bagliore che segue il cursore. `-z-10` dentro un contesto di
 impilamento (`isolate`) lo mette sopra lo sfondo della card e sotto
 il testo, quindi non copre mai le scritte. */}
 <Spotlight className="-z-10" />
 <div className="flex items-start justify-between gap-3">
 <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${idx % 2 === 0 ? "bg-brand-500" : "bg-fuchsia-500"} text-[var(--ink)]`}>
 <AgentIcon icon={agent.icon} brand={agent.brand} size={16} className="text-[var(--ink)]" />
 </span>
 <span className="rounded-full surface-tint px-2.5 py-1 text-xs font-bold text-[var(--ink-quiet)]">{agent.price}</span>
 </div>
 <p className="mt-3 text-sm font-bold text-[var(--ink)]">{agent.name}</p>
 <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-[var(--ink-muted)]">{agent.description}</p>
 <div className="mt-3 flex flex-wrap gap-1.5">
 <span className="inline-flex items-center gap-1 rounded-full surface-tint px-2 py-1 text-xs font-bold text-[var(--ink-muted)]"><Tag size={10} />{agent.category}</span>
 <span className="inline-flex items-center gap-1 rounded-full surface-tint px-2 py-1 text-xs font-bold text-[var(--ink-muted)]"><Clock3 size={10} />{agent.setupTime}</span>
 </div>
 <div className="mt-3 flex flex-wrap gap-1">
 {agent.integrations.slice(0, 3).map((i) => (
 <span key={i} className="rounded-full border border-line-hair surface-sunken px-2 py-1 text-xs font-bold text-[var(--ink-faint)]">{i}</span>
 ))}
 </div>
 <Link href={`/agents/${agent.slug}`} className="mt-4 inline-flex items-center gap-1 py-1 text-xs font-bold text-brand-400 group-hover:text-brand-300">{mp.viewDetailsLink} <span aria-hidden>→</span></Link>
 </motion.div>
 ))}
 </div>
 </motion.div>

 {/* Bottone "sfoglia" in fondo */}
 <motion.div
 className="text-center"
 initial={{ opacity: 0, scale: 0.95 }}
 whileInView={{ opacity: 1, scale: 1 }}
 viewport={{ once: true, margin: "-100px" }}
 transition={{ duration: 0.5, delay: 0.1 }}
 >
 <Link
 href="/agents"
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 text-sm font-bold text-[var(--ink)] shadow-xl shadow-brand-500/20 transition-colors duration-200 hover:bg-brand-400 active:scale-[0.98] o3d-button"
 >
 {dict.marketplace.browseAll}
 </Link>
 </motion.div>

 {/* Box agente personalizzato */}
 <motion.div
 className="mt-14 overflow-hidden rounded-2xl border border-brand-500/20 bg-gradient-to-br from-neutral-900 to-neutral-900/60 p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8"
 {...reveal(30, 0.6)}
 >
 <div className="flex items-start gap-4 sm:gap-5">
 <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-[var(--ink)] shadow-lg shadow-brand-500/30">
 <Puzzle size={26} />
 </div>
 <div>
 <h3 className="text-xl font-bold text-[var(--ink)] sm:text-2xl">
 {dict.marketplace.customTitle}
 </h3>
 <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ink-quiet)] sm:text-base">
 {dict.marketplace.customText}
 </p>
 <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[var(--ink-muted)] sm:text-sm">
 <li className="inline-flex items-center gap-1.5"><Zap size={12} className="text-brand-400" />{locale === "it" ? "Integrazione con i tuoi sistemi" : "Integration with your systems"}</li>
 <li className="inline-flex items-center gap-1.5"><Zap size={12} className="text-brand-400" />{locale === "it" ? "Flussi su misura per il tuo team" : "Workflows tailored to your team"}</li>
 <li className="inline-flex items-center gap-1.5"><Zap size={12} className="text-brand-400" />{locale === "it" ? "Supporto dedicato end-to-end" : "Dedicated end-to-end support"}</li>
 </ul>
 </div>
 </div>

 <Link
 href="/contact?topic=custom"
 className="o3d-button mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 active:scale-[0.98] lg:mt-0 lg:w-auto lg:shrink-0"
 >
 <Zap size={16} />
 {dict.marketplace.buildCustom}
 </Link>
 </motion.div>
 </div>
 </section>
 );
}
