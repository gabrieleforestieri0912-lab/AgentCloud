"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  Bot,
  Zap,
  CreditCard,
  Key,
  ShieldCheck,
  ChevronDown,
  MessageSquare,
  ArrowRight,
  HelpCircle,
  LifeBuoy,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import { useLanguage } from "@/components/LanguageProvider";

interface FaqItem {
  q: string;
  a: string;
  category: string;
}

const CATEGORY_ICONS = {
  "getting-started": BookOpen,
  agents: Bot,
  integrations: Zap,
  credits: CreditCard,
  api: Key,
  security: ShieldCheck,
} as const;

type CategoryId = keyof typeof CATEGORY_ICONS;

type HelpCopy = {
  badge: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  clear: string;
  faqTitle: string;
  faqSubtitle: string;
  filteredBy: string;
  showAll: string;
  noResults: string;
  noResultsHint: string;
  contactTitle: string;
  contactText: string;
  contactCta: string;
  plansCta: string;
  categories: Record<CategoryId, { title: string; desc: string }>;
  faqs: FaqItem[];
};

const IT: HelpCopy = {
  badge: "Centro assistenza e documentazione",
  title: "Come possiamo aiutarti oggi?",
  subtitle:
    "Trova guide rapide, risposte alle domande più frequenti o contatta direttamente il nostro team.",
  searchPlaceholder: "Cerca un argomento, un'integrazione, i crediti...",
  clear: "Azzera",
  faqTitle: "Domande frequenti",
  faqSubtitle: "Le risposte alle domande più comuni",
  filteredBy: "Filtrato per: {category}",
  showAll: "Mostra tutte",
  noResults: "Nessun risultato trovato",
  noResultsHint: "Prova a cambiare termine di ricerca o esplora le categorie sopra.",
  contactTitle: "Non hai trovato quello che cerchi?",
  contactText:
    "Scrivici: ti rispondiamo entro un giorno lavorativo per configurazioni, problemi tecnici o domande commerciali.",
  contactCta: "Contatta il supporto",
  plansCta: "Vedi i piani",
  categories: {
    "getting-started": {
      title: "Primi passi",
      desc: "Guida rapida per iniziare a usare AgentCloud e configurare il tuo spazio di lavoro.",
    },
    agents: {
      title: "Agenti AI",
      desc: "Personalizzazione, istruzioni, autonomia e gestione degli agenti.",
    },
    integrations: {
      title: "Integrazioni",
      desc: "Connetti Shopify, Google, Slack, HubSpot e gli altri strumenti supportati.",
    },
    credits: {
      title: "Piani e crediti",
      desc: "Fatturazione, upgrade, consumo dei crediti e gestione dell'abbonamento.",
    },
    api: {
      title: "API e sviluppatori",
      desc: "Cosa è disponibile oggi e come richiedere integrazioni personalizzate.",
    },
    security: {
      title: "Sicurezza e privacy",
      desc: "Protezione dei dati, GDPR, gestione degli accessi e crittografia.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Cos'è AgentCloud e come funziona?",
      a: "AgentCloud è una piattaforma di agenti AI pronti all'uso per vendite, assistenza clienti, marketing e operazioni. Ogni agente è specializzato in compiti specifici e si collega agli strumenti che già usi, come Shopify, Gmail, Google Calendar, Slack e HubSpot.",
    },
    {
      category: "getting-started",
      q: "Come attivo il mio primo agente?",
      a: "Crea un account, scegli un agente dal catalogo, collega le integrazioni che ti servono e completa la configurazione guidata. Non serve scrivere codice: colleghi lo store in circa 5 minuti e l'agente è subito operativo.",
    },
    {
      category: "agents",
      q: "Come personalizzo istruzioni e autonomia dell'agente?",
      a: "Dalla pagina dell'agente e dalle impostazioni puoi definire istruzioni, tono e livello di autonomia. Le azioni che modificano dati possono richiedere la tua approvazione prima di essere eseguite.",
    },
    {
      category: "agents",
      q: "Può analizzare i miei competitor e trovarmi nuovi clienti?",
      a: "Sì. L'Agente Ricerche studia i competitor della tua nicchia sul web: prezzi, servizi e recensioni, con le fonti di ogni dato. Può anche cercare clienti potenziali e piccole attività della stessa nicchia con cui collaborare, e ti consegna l'elenco con le fonti. Il contatto con loro lo decidi e lo invii tu.",
    },
    {
      category: "integrations",
      q: "Come collego Shopify o il mio account Google?",
      a: "Vai su Integrazioni, scegli il provider e autorizza l'accesso con OAuth. Ogni connessione è cifrata e revocabile in un click. L'elenco aggiornato con lo stato di ogni integrazione è nella pagina Integrazioni.",
    },
    {
      category: "credits",
      q: "Come funzionano i crediti?",
      a: "I piani a pagamento includono un monte crediti mensile; il piano Free è una prova di 14 giorni con 1.000 crediti condivisi tra tutti gli agenti. Dal menu account vedi i crediti residui e puoi passare a un piano superiore o acquistare un pacchetto.",
    },
    {
      category: "security",
      q: "I miei dati e le conversazioni sono protetti?",
      a: "Sì: il traffico è cifrato, ogni account vede solo i propri dati e le connessioni sono revocabili. I dati non vengono usati per addestrare modelli pubblici. I dettagli sono nella Privacy Policy e nei Termini.",
    },
    {
      category: "api",
      q: "Posso integrare AgentCloud tramite API o webhook?",
      a: "L'accesso API e i webhook non sono ancora disponibili per tutti. Se hai un'esigenza di integrazione personalizzata, scrivici dal form di contatto: valutiamo il caso insieme.",
    },
  ],
};

const EN: HelpCopy = {
  badge: "Help center and documentation",
  title: "How can we help you today?",
  subtitle:
    "Find quick guides, answers to common questions, or contact our team directly.",
  searchPlaceholder: "Search a topic, an integration, credits...",
  clear: "Clear",
  faqTitle: "Frequently asked questions",
  faqSubtitle: "Answers to the most common questions",
  filteredBy: "Filtered by: {category}",
  showAll: "Show all",
  noResults: "No results found",
  noResultsHint: "Try a different search term or browse the categories above.",
  contactTitle: "Didn't find what you were looking for?",
  contactText:
    "Write to us: we reply within one business day for setup, technical issues or commercial questions.",
  contactCta: "Contact support",
  plansCta: "See plans",
  categories: {
    "getting-started": {
      title: "Getting started",
      desc: "A quick guide to start using AgentCloud and set up your workspace.",
    },
    agents: {
      title: "AI agents",
      desc: "Customization, instructions, autonomy and agent management.",
    },
    integrations: {
      title: "Integrations",
      desc: "Connect Shopify, Google, Slack, HubSpot and the other supported tools.",
    },
    credits: {
      title: "Plans and credits",
      desc: "Billing, upgrades, credit usage and subscription management.",
    },
    api: {
      title: "API and developers",
      desc: "What is available today and how to request custom integrations.",
    },
    security: {
      title: "Security and privacy",
      desc: "Data protection, GDPR, access management and encryption.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "What is AgentCloud and how does it work?",
      a: "AgentCloud is a platform of ready-to-use AI agents for sales, customer support, marketing and operations. Each agent is specialized for specific tasks and connects to the tools you already use, such as Shopify, Gmail, Google Calendar, Slack and HubSpot.",
    },
    {
      category: "getting-started",
      q: "How do I activate my first agent?",
      a: "Create an account, pick an agent from the catalog, connect the integrations you need and complete the guided setup. No code is required: typical setup time is 1-2 business days.",
    },
    {
      category: "agents",
      q: "How do I customize instructions and autonomy?",
      a: "From the agent page and settings you can define instructions, tone and autonomy. Actions that change data can require your approval before they run.",
    },
    {
      category: "agents",
      q: "Can it analyze my competitors and find me new customers?",
      a: "Yes. The Research Agent studies the competitors in your niche on the web: prices, services and reviews, with the source for every figure. It can also look for potential customers and small businesses in the same niche to work with, and hands you the list with sources. You decide who to contact and you send the message yourself.",
    },
    {
      category: "integrations",
      q: "How do I connect Shopify or my Google account?",
      a: "Go to Integrations, choose the provider and authorize access with OAuth. Every connection is encrypted and can be revoked in one click. The current list and status is on the Integrations page.",
    },
    {
      category: "credits",
      q: "How do credits work?",
      a: "Paid plans include a monthly credit allowance; the Free plan is a 14-day trial with 1,000 credits shared across all agents. From the account menu you can see remaining credits and move to a higher plan or buy a pack.",
    },
    {
      category: "security",
      q: "Are my data and conversations protected?",
      a: "Yes: traffic is encrypted, each account only sees its own data and connections can be revoked. Data is not used to train public models. Details are in the Privacy Policy and Terms.",
    },
    {
      category: "api",
      q: "Can I integrate AgentCloud through APIs or webhooks?",
      a: "API access and webhooks are not yet available to everyone. If you need a custom integration, contact us through the form: we will review it with you.",
    },
  ],
};

function helpCopy(locale: string): HelpCopy {
  return locale === "it" ? IT : EN;
}

export default function HelpPage() {
  const { locale } = useLanguage();
  const copy = helpCopy(locale);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredFaqs = copy.faqs.filter((item) => {
    const matchesSearch =
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const categoryIds = Object.keys(CATEGORY_ICONS) as CategoryId[];

  return (
    <div className="min-h-dvh surface-base text-[var(--ink)]">
      <Navbar />

      <main className="relative pt-28 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 select-none page-aurora" />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 mb-4 shadow-sm">
              <LifeBuoy size={14} />
              <span>{copy.badge}</span>
            </div>
            <PageTitle title={copy.title} />
            <p className="mt-3 text-base text-[var(--ink-muted)] max-w-2xl mx-auto">
              {copy.subtitle}
            </p>

            <div className="relative mt-8 max-w-xl mx-auto">
              <Search
                size={18}
                className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full rounded-2xl border border-line surface-glass-90 py-3.5 ps-11 pe-4 text-sm text-[var(--ink)] placeholder-neutral-500 shadow-xl outline-none backdrop-blur-md transition-colors focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  {copy.clear}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
            {categoryIds.map((id) => {
              const Icon = CATEGORY_ICONS[id];
              const cat = copy.categories[id];
              const isSelected = selectedCategory === id;
              return (
                <button
                  key={id}
                  onClick={() => setSelectedCategory(isSelected ? null : id)}
                  aria-pressed={isSelected}
                  className={`text-start p-5 rounded-2xl border transition-colors ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/10 shadow-lg shadow-brand-500/10 ring-1 ring-brand-500/30"
                      : "border-line surface-glass-60 hover:surface-hover-glass-soft hover:border-line-strong-hover"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-400">
                      <Icon size={20} />
                    </div>
                    <h2 className="font-bold text-[var(--ink)] text-base">{cat.title}</h2>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{cat.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                  {copy.faqTitle}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] mt-1">
                  {selectedCategory
                    ? copy.filteredBy.replace("{category}", copy.categories[selectedCategory].title)
                    : copy.faqSubtitle}
                </p>
              </div>
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 underline"
                >
                  {copy.showAll}
                </button>
              )}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-line surface-glass-50 p-8 text-center text-[var(--ink-muted)]">
                <HelpCircle size={32} className="mx-auto mb-3 text-[var(--ink-faint)]" />
                <p className="font-medium text-[var(--ink)]">{copy.noResults}</p>
                <p className="text-xs mt-1">{copy.noResultsHint}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-line surface-glass-70 overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between p-4 sm:p-5 text-start font-semibold text-sm sm:text-base text-[var(--ink)] hover:surface-tint-quiet-hover transition-colors"
                      >
                        <span className="pe-4">{faq.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-[var(--ink-muted)] transition-transform ${
                            isOpen ? "rotate-180 text-brand-400" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 pt-1 text-sm text-[var(--ink-quiet)] leading-relaxed border-t border-line-hair">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-neutral-900 to-purple-950/30 p-8 sm:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-xl text-center md:text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">
                {copy.contactTitle}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-quiet)] leading-relaxed">
                {copy.contactText}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-400 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/25 transition-colors active:scale-[0.98]"
              >
                <MessageSquare size={16} />
                <span>{copy.contactCta}</span>
              </Link>
              <Link
                href="/plans"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line surface-tint hover:surface-tint-soft-hover px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors active:scale-[0.98]"
              >
                <span>{copy.plansCta}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
