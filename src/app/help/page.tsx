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
  ExternalLink,
  HelpCircle,
  LifeBuoy,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";

interface FaqItem {
  q: string;
  a: string;
  category: string;
}

const FAQ_LIST: FaqItem[] = [
  {
    category: "getting-started",
    q: "Cos'è AgentCloud e come funziona?",
    a: "AgentCloud è una piattaforma autonoma di agenti intelligenti pronti all'uso per gestire vendite, assistenza clienti, marketing e operazioni aziendali. Ogni agente è specializzato in compiti specifici e può integrarsi direttamente con i tuoi strumenti di lavoro come Shopify, Google, Slack e WhatsApp.",
  },
  {
    category: "getting-started",
    q: "Come creo o attivo il mio primo agente?",
    a: "Dalla tua Dashboard, clicca su 'Scegli Agente' o esplora il catalogo Agenti. Seleziona l'agente più adatto al tuo settore, configuralo in pochi passaggi indicando il tono e le istruzioni base, ed è subito pronto a operare.",
  },
  {
    category: "agents",
    q: "Come posso personalizzare le istruzioni e la memoria dell'agente?",
    a: "Accedendo alla schermata di dettaglio dell'agente o alla sezione Impostazioni > Agenti, puoi definire istruzioni di sistema personalizzate, caricare documenti e knowledge base aziendali, e regolare il grado di autonomia operativa dell'agente.",
  },
  {
    category: "integrations",
    q: "Come collego il mio store Shopify o account Google?",
    a: "Vai su Integrazioni dalla Dashboard o dalla barra di navigazione, seleziona il provider desiderato (Shopify, Google Workspace, Slack, WhatsApp, Stripe) e clicca su 'Collega'. Segui la procedura guidata OAuth per autorizzare l'accesso in totale sicurezza.",
  },
  {
    category: "credits",
    q: "Come funzionano i crediti e il consumo dei token?",
    a: "Ogni interazione e operazione autonoma eseguita dagli agenti consuma crediti proporzionali all'elaborazione richiesta. Nel tuo menù account puoi visualizzare sempre in tempo reale i crediti residui ed effettuare l'upgrade o acquistare ricariche tramite la pagina Piani.",
  },
  {
    category: "security",
    q: "I miei dati aziendali e le conversazioni sono protetti?",
    a: "Sì, la sicurezza è fondamentale. Tutte le comunicazioni sono cifrate con protocolli TLS/SSL, le chiavi API sono archiviate in vault isolati e conformi agli standard GDPR e SOC 2. I tuoi dati proprietari non vengono mai utilizzati per addestrare modelli pubblici.",
  },
  {
    category: "api",
    q: "Posso integrare AgentCloud tramite API o Webhook?",
    a: "Certamente. Nella sezione Impostazioni > Sviluppatore puoi creare chiavi API, configurare endpoint webhook per ricevere notifiche su eventi specifici e utilizzare le API REST di AgentCloud per orchestrare flussi personalizzati.",
  },
];

const CATEGORIES = [
  {
    id: "getting-started",
    icon: BookOpen,
    title: "Primi Passi",
    desc: "Guida rapida per iniziare a usare AgentCloud e configurare il tuo spazio di lavoro.",
  },
  {
    id: "agents",
    icon: Bot,
    title: "Agenti AI",
    desc: "Personalizzazione, gestione della memoria, autonomia e istruzioni di sistema.",
  },
  {
    id: "integrations",
    icon: Zap,
    title: "Integrazioni",
    desc: "Connetti Shopify, Google, Slack, WhatsApp, e i tuoi sistemi gestionali.",
  },
  {
    id: "credits",
    icon: CreditCard,
    title: "Piani e Crediti",
    desc: "Informazioni sulla fatturazione, upgrade, consumo token e gestione abbonamento.",
  },
  {
    id: "api",
    icon: Key,
    title: "API & Sviluppatori",
    desc: "Documentazione per creare chiavi API, webhook e connessioni custom.",
  },
  {
    id: "security",
    icon: ShieldCheck,
    title: "Sicurezza e Privacy",
    desc: "Protezione dei dati, conformità GDPR, gestione accessi e crittografia.",
  },
];

export default function HelpPage() {
  const { dict } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredFaqs = FAQ_LIST.filter((item) => {
    const matchesSearch =
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <Navbar />

      <main className="relative pt-28 pb-20 overflow-hidden">
        {/* Sfumature ambientali di sfondo */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-30 select-none"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 40% at 50% 10%, rgba(3,139,254,0.3) 0%, transparent 70%), radial-gradient(ellipse 40% 30% at 80% 40%, rgba(139,92,246,0.2) 0%, transparent 60%)",
          }}
        />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Header e Ricerca */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 mb-4 shadow-sm">
              <LifeBuoy size={14} />
              <span>Centro Assistenza e Documentazione</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              Come possiamo aiutarti oggi?
            </h1>
            <p className="mt-3 text-base text-neutral-400 max-w-2xl mx-auto">
              Trova guide rapide, risposte alle domande più frequenti o contatta direttamente il nostro team di supporto.
            </p>

            {/* Barra di ricerca interattiva */}
            <div className="relative mt-8 max-w-xl mx-auto">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca un argomento, integrazione, crediti..."
                className="w-full rounded-2xl border border-white/10 bg-neutral-900/90 py-3.5 pl-11 pr-4 text-sm text-white placeholder-neutral-500 shadow-xl outline-none backdrop-blur-md transition-all focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400 hover:text-white"
                >
                  Azzera
                </button>
              )}
            </div>
          </div>

          {/* Griglia categorie */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                  className={`text-left p-5 rounded-2xl border transition-all ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/10 shadow-lg shadow-brand-500/10 ring-1 ring-brand-500/30"
                      : "border-white/10 bg-neutral-900/60 hover:bg-neutral-900/90 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-400">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-bold text-white text-base">{cat.title}</h3>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{cat.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Sezione Domande Frequenti (FAQ) */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Domande Frequenti
                </h2>
                <p className="text-sm text-neutral-400 mt-1">
                  {selectedCategory
                    ? `Filtrato per: ${CATEGORIES.find((c) => c.id === selectedCategory)?.title}`
                    : "Le risposte alle domande più comuni poste dalla nostra community"}
                </p>
              </div>
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 underline"
                >
                  Mostra tutte
                </button>
              )}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-neutral-900/50 p-8 text-center text-neutral-400">
                <HelpCircle size={32} className="mx-auto mb-3 text-neutral-500" />
                <p className="font-medium text-white">Nessun risultato trovato</p>
                <p className="text-xs mt-1">Prova a cambiare termine di ricerca o esplora le categorie sopra.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-neutral-900/70 overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between p-4 sm:p-5 text-left font-semibold text-sm sm:text-base text-white hover:bg-white/[0.03] transition-colors"
                      >
                        <span className="pr-4">{faq.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-neutral-400 transition-transform ${
                            isOpen ? "rotate-180 text-brand-400" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 pt-1 text-sm text-neutral-300 leading-relaxed border-t border-white/5">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Banner di contatto rapido / Assistenza Umana */}
          <div className="rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-950/40 via-neutral-900 to-purple-950/30 p-8 sm:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-xl text-center md:text-left">
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Non hai trovato quello che cerchi?
              </h3>
              <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                Il nostro team di supporto è disponibile 24/7 per aiutarti con configurazioni personalizzate, problemi tecnici o domande commerciali.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-400 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all active:scale-[0.99]"
              >
                <MessageSquare size={16} />
                <span>Contatta il Supporto</span>
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-all active:scale-[0.99]"
              >
                <span>Vedi Piani</span>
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

