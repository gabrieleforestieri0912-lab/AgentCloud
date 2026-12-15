"use client";

/**
 * Griglia marketplace con ricerca e filtri per categoria/disponibilità.
 *
 * Filtra gli agenti in locale (search per nome/descrizione, categoria,
 * disponibilità) e mostra le card; gli agenti arrivano già dal server o dai
 * feature flag.
 */
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import AgentCard from "./AgentCard";
import SearchWithSuggestions from "./SearchWithSuggestions";
import type { Agent } from "@/lib/agents";
import { t } from "@/lib/i18n/interpolate";

// Agenti per negozi online: in cima al catalogo, gli altri sotto "Altri agenti".
const FEATURED_SLUGS = ["cart-recovery-agent", "support-agent", "order-shipping-manager", "shopify-agent"];

type MarketplaceGridProps = {
 availableAgents: Agent[];
 comingSoonAgents: Agent[];
 availableCount: number;
 comingSoonCount: number;
 availableLabel: string;
 comingSoonLabel: string;
 /**
 * Quando true (possessori del codice), le card "coming soon" mantengono il
 * tag ma restano cliccabili — il codice le sblocca, mentre il tag mostra
 * comunque quali agenti un cliente reale (senza codice) troverebbe bloccati.
 * Quando false (vista pubblica) le card sono attenuate e non cliccabili.
 */
 comingSoonAccessible?: boolean;
};

export default function MarketplaceGrid({
 availableAgents,
 comingSoonAgents,
 availableCount,
 comingSoonCount,
 availableLabel,
 comingSoonLabel,
 comingSoonAccessible = false,
}: MarketplaceGridProps) {
 const { locale, dict } = useLanguage();
 const reduceMotion = useReducedMotion();
 const [query, setQuery] = useState("");
 const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
 const [showFilters, setShowFilters] = useState(false);

 // Estrae le categorie uniche dagli agenti disponibili
 const categories = useMemo(() => {
 const cats = new Set(availableAgents.map((a) => a.category));
 return Array.from(cats).sort();
 }, [availableAgents]);

 // Filtra gli agenti disponibili per categoria + ricerca
 const filteredAvailable = useMemo(() => {
 let result = availableAgents;
 if (selectedCategory) {
 result = result.filter((a) => a.category === selectedCategory);
 }
 if (query.trim()) {
 const lowerQuery = query.toLowerCase();
 result = result.filter(
 (a) =>
 a.name.toLowerCase().includes(lowerQuery) ||
 a.description.toLowerCase().includes(lowerQuery) ||
 a.category.toLowerCase().includes(lowerQuery) ||
 a.tasks.some((t) => t.toLowerCase().includes(lowerQuery)),
 );
 }
 return result;
 }, [availableAgents, selectedCategory, query]);

 // Filtra anche i prossimamente per ricerca
 const filteredComingSoon = useMemo(() => {
 if (!query.trim()) return comingSoonAgents;
 const lowerQuery = query.toLowerCase();
 return comingSoonAgents.filter(
 (a) =>
 a.name.toLowerCase().includes(lowerQuery) ||
 a.description.toLowerCase().includes(lowerQuery) ||
 a.category.toLowerCase().includes(lowerQuery) ||
 a.tasks.some((t) => t.toLowerCase().includes(lowerQuery)),
 );
 }, [comingSoonAgents, query]);

 // Voci dell'autocompletamento: SOLO gli agenti disponibili, perché le card
 // "in arrivo" non sono cliccabili e una voce che ci porterebbe su mentirebbe.
 const suggestions = useMemo(
 () =>
 availableAgents.map((a) => ({
 id: a.slug,
 label: a.name,
 hint: a.category,
 keywords: `${a.description} ${a.category} ${a.tasks.join(" ")}`,
 href: `/agents/${a.slug}`,
 })),
 [availableAgents],
 );

 // Senza ricerca né filtro: prima gli agenti e-commerce, poi gli altri.
 const browsing = !selectedCategory && !query.trim();
 const featured = browsing
 ? FEATURED_SLUGS.map((slug) => filteredAvailable.find((a) => a.slug === slug)).filter((a): a is Agent => Boolean(a))
 : [];
 const others = filteredAvailable.filter((a) => !featured.includes(a));

 const renderGrid = (list: Agent[]) => (
 <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
 {list.map((agent, index) => (
 <motion.div
 key={agent.slug}
 initial={reduceMotion ? false : { opacity: 0, y: 18 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true, margin: "-60px" }}
 transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
 className="h-full"
 >
 <AgentCard agent={agent} available={true} className="h-full" />
 </motion.div>
 ))}
 </div>
 );

 return (
 <div className="space-y-12">
 {/* Sezione agenti disponibili */}
 <div>
 <div className="mb-6 flex items-center gap-3">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{availableLabel}</h2>
 <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-300">
 {t(dict.agentsPage.agentsCount, { count: availableCount })}
 </span>
 </div>

 {/* Barra di ricerca */}
 <div className="relative mb-4">
 <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
 <SearchWithSuggestions
 id="agents-search"
 value={query}
 onChange={setQuery}
 suggestions={suggestions}
 placeholder={dict.marketplaceGrid.searchPlaceholder}
 inputClassName="w-full rounded-xl border border-line surface-raised py-3 pl-11 pr-10 text-sm font-semibold text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
 />
 {query && (
 <button
 onClick={() => setQuery("")}
 className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--ink-faint)] hover:surface-hover-sunken hover:text-[var(--ink)]"
 >
 <X size={16} />
 </button>
 )}
 </div>

 {/* Conteggio risultati */}
 <div className="mb-4 text-sm font-semibold text-[var(--ink-faint)]">
 {`${filteredAvailable.length} ${dict.marketplaceGrid.agentsFound}`}
 </div>

 {/* Filtri per categoria */}
 <div className="mb-6">
 {/* Bottone toggle filtri (mobile) */}
 <button
 onClick={() => setShowFilters(!showFilters)}
 className="mb-3 flex items-center gap-2 rounded-lg border border-line surface-raised px-4 py-2 text-sm font-semibold text-[var(--ink-quiet)] hover:surface-hover-sunken lg:hidden"
 >
 <SlidersHorizontal size={16} />
 {dict.marketplaceGrid.filters}
 {selectedCategory && (
 <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-xs text-brand-300">
 1
 </span>
 )}
 </button>

 <div
 className={`flex flex-wrap gap-2 ${showFilters ? "flex" : "hidden lg:flex"}`}
 >
 <button
 onClick={() => setSelectedCategory(null)}
 className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
 !selectedCategory
 ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
 : "border border-line surface-raised text-neutral-400 hover:border-line-strong-hover hover:text-white"
 }`}
 >
 {dict.marketplaceGrid.all}
 </button>
 {categories.map((category) => (
 <button
 key={category}
 onClick={() =>
 setSelectedCategory(
 selectedCategory === category ? null : category,
 )
 }
 className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
 selectedCategory === category
 ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
 : "border border-line surface-raised text-neutral-400 hover:border-line-strong-hover hover:text-white"
 }`}
 >
 {category}
 </button>
 ))}
 </div>
 </div>

 {/* Griglia agenti disponibili — ogni card in questa lista è disponibile
 per costruzione: il server mette qui solo gli agenti abilitati dai
 flag. Non ricalcolare mai la disponibilità dai flag lato client. */}
 {featured.length > 0 && (
 <h3 className="mb-4 text-lg font-bold text-[var(--ink)]">{dict.marketplaceGrid.featuredTitle}</h3>
 )}
 {renderGrid(featured.length > 0 ? featured : filteredAvailable)}
 {featured.length > 0 && others.length > 0 && (
 <>
 <h3 className="mb-4 mt-12 text-lg font-bold text-[var(--ink)]">{dict.marketplaceGrid.otherAgents}</h3>
 {renderGrid(others)}
 </>
 )}

 {/* Messaggio nessun risultato */}
 {filteredAvailable.length === 0 && (
 <div className="py-6 text-center">
 <h3 className="text-lg font-bold text-[var(--ink)]">
 {dict.marketplaceGrid.noAgentsFound}
 </h3>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">
 {dict.marketplaceGrid.tryDifferentCategory}
 </p>
 </div>
 )}
 </div>

 {/* Divisore netto — sempre visibile tra disponibili e in arrivo */}
 <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

 {/* Coming soon agents section — stesso layout/elenco dei disponibili */}
 <div>
 <div className="mb-6 flex items-center gap-3">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{comingSoonLabel}</h2>
 <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-300">
 {t(dict.agentsPage.agentsCount, { count: comingSoonCount })}
 </span>
 </div>

 {filteredComingSoon.length === 0 ? (
 <p className="text-sm text-[var(--ink-faint)]">
 {dict.marketplaceGrid.noUpcomingMatch}
 </p>
 ) : (
 <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
 {filteredComingSoon.map((agent, index) => (
 <motion.div
 key={agent.slug}
 initial={reduceMotion ? false : { opacity: 0, y: 18 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true, margin: "-60px" }}
 transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
 className="h-full"
 >
 <AgentCard
 agent={agent}
 available={comingSoonAccessible}
 comingSoonTag={comingSoonAccessible}
 className="h-full"
 />
 </motion.div>
 ))}
 </div>
 )}
 </div>
 </div>
 );
}
