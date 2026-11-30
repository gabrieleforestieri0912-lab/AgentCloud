"use client";

/**
 * Card di un agente nel marketplace.
 *
 * Mostra badge di disponibilità (in arrivo/attivo), icona, nome, categoria,
 * descrizione e prezzo, con link alle azioni principali: pagina agente,
 * deploy/acquisto e avvio della chat. Usata da MarketplaceGrid e agenti
 * correlati in home.
 */
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Users, Zap, MessageSquare } from "lucide-react";
import type { Agent } from "@/lib/agents";
import { isAvailable } from "@/lib/agents";
import AgentIcon from "./AgentIcon";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import AddToCartButton from "./AddToCartButton";
import { useOwned } from "@/hooks/useOwned";

type AgentCardProps = {
 agent: Agent;
 className?: string;
 available?: boolean;
 comingSoonTag?: boolean;
};

export default function AgentCard({
 agent,
 className = "",
 available,
 comingSoonTag = false,
}: AgentCardProps) {
 const { dict, locale } = useLanguage();
 const { isOwned } = useOwned();
 const owned = isOwned(agent.slug);
 const isAgentAvailable = available ?? isAvailable(agent.slug);
 const persuasiveTagline = t(dict.agentCard.tagline, {
 industry: agent.industry,
 setup: agent.setupTime,
 });

 const benefitsTitle = dict.agentCard.whatYouGet;
 const setupLabel = dict.agentCard.setup;

 return (
 <article
 className={`group relative flex flex-col rounded-2xl border surface-raised p-6 shadow-sm transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out motion-reduce:transition-none ${
 isAgentAvailable
 ? "border-line-hair hover:-translate-y-2 hover:!border-brand-500/30 hover:!shadow-2xl hover:!shadow-brand-500/10 focus-within:!border-brand-500/30 focus-within:!shadow-2xl focus-within:!shadow-brand-500/10 motion-reduce:hover:translate-y-0"
 : "border-line-hair opacity-60"
 } ${className}`}
 >
 {/* Gradiente d'accento in alto */}
 <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
 {isAgentAvailable && (
 <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500/[0.05] to-brand-400/[0.03] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
 )}

 {owned && isAgentAvailable ? (
 <div className="absolute end-4 top-4 z-content flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
 <CheckCircle2 size={12} />
 {dict.agentDetail.alreadyPurchased}
 </div>
 ) : (!isAgentAvailable || comingSoonTag) && (
 <div className="absolute end-4 top-4 z-content flex items-center gap-1.5 rounded-full surface-sunken px-3 py-1.5 text-xs font-bold text-[var(--ink-muted)]">
 <Clock size={12} />
 {dict.common.comingSoon}
 </div>
 )}

 {/* Intestazione: icona + categoria + badge */}
 <div className="relative mb-4 flex items-start gap-4 pt-10">
 <div
 className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-lg transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0 ${agent.accent}`}
 >
 <AgentIcon icon={agent.icon} brand={agent.brand} size={24} className="text-[var(--ink)]" />
 </div>
 <div className="min-w-0 flex-1">
 <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
 <span className="inline-flex max-w-[150px] truncate rounded-full border border-line surface-tint px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
 {agent.category}
 </span>
 <span
 className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold leading-none ${
 agent.badge === "Popular"
 ? "bg-amber-500/15 text-amber-300 border border-amber-500/20"
 : agent.badge === "New"
 ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
 : "bg-brand-500/10 text-brand-300 border border-brand-500/20"
 }`}
 >
 {agent.badgeLabel ?? agent.badge}
 </span>
 </div>
 <h3 className="truncate text-[17px] font-bold leading-tight text-[var(--ink)]">{agent.name}</h3>
 <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-faint)] mt-0.5">
 <Users size={12} className="text-neutral-600" />
 {agent.industry}
 </p>
 </div>
 </div>

 {/* Contenuto che cresce per allineare il piè di card tra le card */}
 <div className="flex-1">
 {/* Tempo di setup */}
 <div className="relative mb-3 flex items-center gap-1.5 text-xs text-[var(--ink-faint)] font-semibold">
 <Clock size={12} />
 {agent.setupTime}
 </div>

 {/* Descrizione persuasiva */}
 <p className="relative text-sm font-bold leading-6 text-[var(--ink)] line-clamp-2">{agent.description}</p>
 <p className="relative mt-2 text-xs leading-5 text-[var(--ink-muted)] line-clamp-2">
 {persuasiveTagline} — {agent.longDescription.slice(0, 110)}...
 </p>

 {/* Benefici */}
 <div className="relative mt-4 rounded-xl border border-line-hair surface-sunken-40 p-3">
 <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-[var(--ink-faint)]">
 <Zap size={11} className="text-brand-400" />
 {benefitsTitle}
 </p>
 <div className="space-y-2">
 {agent.tasks.slice(0, 3).map((task) => (
 <div key={task} className="flex items-center gap-2.5 text-sm">
 <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
 <CheckCircle2 size={12} className="text-emerald-400" />
 </span>
 <span className="font-semibold text-[var(--ink-emphasis)]">{task}</span>
 </div>
 ))}
 </div>
 </div>
 </div>

 {/* Piè di card: prezzo + CTA */}
 <div className="relative mt-5 border-t border-line-hair pt-5">
 <div className="flex items-end justify-between gap-3">
 <div>
 <p className="text-[11px] font-bold text-[var(--ink-faint)]">{setupLabel}</p>
 <p className="text-xl font-bold text-[var(--ink)] leading-none mt-0.5">{agent.price}</p>
 <p className="mt-1 text-xs font-semibold text-[var(--ink-faint)]">{agent.setupTime} · {dict.agentCard.noCommitment}</p>
 </div>
 {!isAgentAvailable && (
 <span className="inline-flex shrink-0 items-center gap-2 rounded-full surface-sunken px-4 py-2 text-xs font-semibold text-[var(--ink-faint)] cursor-not-allowed">
 {dict.common.comingSoon}
 </span>
 )}
 </div>

 {isAgentAvailable && (
 <div className="relative z-sticky mt-4">
 <AddToCartButton slug={agent.slug} className="w-full justify-center py-2.5 text-sm" />
 </div>
 )}
 </div>

 {/* Overlay cliccabile dell'intera card (tranne la CTA) */}
 {isAgentAvailable && (
 <Link href={`/agents/${agent.slug}`} aria-label={`${dict.common.view} ${agent.name}`} className="absolute inset-0 rounded-2xl" />
 )}
 </article>
 );
}
