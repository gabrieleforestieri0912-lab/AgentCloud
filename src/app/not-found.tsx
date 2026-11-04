"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Home, MessageSquare, Store, CreditCard, Compass } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { locale } = useLanguage();

  const copy = {
    it: {
      badge: "Errore 404",
      title: "Pagina non trovata",
      description:
        "La risorsa che stai cercando non esiste, è stata spostata o l'indirizzo inserito non è corretto.",
      homeBtn: "Torna alla Home",
      chatBtn: "Apri la Chat AI",
      agentsBtn: "Catalogo Agenti",
      pricingBtn: "Piani & Prezzi",
      quickLinks: "Collegamenti rapidi",
    },
    en: {
      badge: "404 Error",
      title: "Page not found",
      description:
        "The page you are looking for doesn't exist, has been moved, or the link is broken.",
      homeBtn: "Back to Home",
      chatBtn: "Open AI Chat",
      agentsBtn: "Agent Catalog",
      pricingBtn: "Plans & Pricing",
      quickLinks: "Quick links",
    },
    es: {
      badge: "Error 404",
      title: "Página no encontrada",
      description:
        "La página que buscas no existe, ha sido movida o el enlace es incorrecto.",
      homeBtn: "Volver al Inicio",
      chatBtn: "Abrir Chat IA",
      agentsBtn: "Catálogo de Agentes",
      pricingBtn: "Planes y Precios",
      quickLinks: "Enlaces rápidos",
    },
    de: {
      badge: "Fehler 404",
      title: "Seite nicht gefunden",
      description:
        "Die gesuchte Seite existiert nicht, wurde verschoben oder die URL ist ungültig.",
      homeBtn: "Zur Startseite",
      chatBtn: "KI-Chat öffnen",
      agentsBtn: "Agenten-Katalog",
      pricingBtn: "Preise & Tarife",
      quickLinks: "Schnellzugriff",
    },
    fr: {
      badge: "Erreur 404",
      title: "Page introuvable",
      description:
        "La page que vous cherchez n'existe pas, a été déplacée ou l'adresse est incorrecte.",
      homeBtn: "Retour à l'accueil",
      chatBtn: "Ouvrir le Chat IA",
      agentsBtn: "Catalogue d'agents",
      pricingBtn: "Plans & Tarifs",
      quickLinks: "Liens rapides",
    },
  }[locale] ?? {
    badge: "Errore 404",
    title: "Pagina non trovata",
    description:
      "La risorsa che stai cercando non esiste, è stata spostata o l'indirizzo inserito non è corretto.",
    homeBtn: "Torna alla Home",
    chatBtn: "Apri la Chat AI",
    agentsBtn: "Catalogo Agenti",
    pricingBtn: "Piani & Prezzi",
    quickLinks: "Collegamenti rapidi",
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950 text-white">
      {/* Sfondo sfumato e ambient glow */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 45% at 50% 30%, rgba(3, 139, 254, 0.18) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at 80% 70%, rgba(168, 85, 247, 0.12) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(10, 10, 15, 0.4), rgba(10, 10, 15, 0.95))",
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-28 pb-20 sm:px-6">
        <div className="mx-auto w-full max-w-xl text-center">
          {/* Logo AgentCloud trasparente con animazione di fluttuazione */}
          <div className="relative mb-6 flex justify-center">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl shadow-[0_0_50px_rgba(3,139,254,0.25)]">
              <Image
                src="/agentcloud-transparent.png"
                alt="AgentCloud"
                width={84}
                height={84}
                className="h-auto w-auto object-contain animate-float-gentle drop-shadow-[0_4px_16px_rgba(3,139,254,0.4)]"
                priority
              />
            </div>
          </div>

          {/* Badge 404 */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-bold text-brand-300 uppercase tracking-widest shadow-sm">
            <Compass size={13} className="text-brand-400" />
            <span>{copy.badge}</span>
          </div>

          {/* Titolo e descrizione */}
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-neutral-400">
            {copy.description}
          </p>

          {/* Pulsanti di azione principali */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-brand-500 to-[#0066cc] px-6 py-3 text-sm font-bold text-white shadow-[0_0_20px_rgba(3,139,254,0.35)] transition-all hover:scale-105 hover:brightness-110 active:scale-95"
            >
              <Home size={16} />
              {copy.homeBtn}
            </Link>

            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:border-white/20 hover:bg-white/10"
            >
              <MessageSquare size={16} className="text-brand-400" />
              {copy.chatBtn}
            </Link>
          </div>

          {/* Sezione collegamenti secondari */}
          <div className="mt-12 rounded-2xl border border-white/10 bg-neutral-900/60 p-5 backdrop-blur-xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500">
              {copy.quickLinks}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Link
                href="/agents"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/15 hover:bg-white/5 hover:text-white"
              >
                <Store size={14} className="text-brand-400" />
                {copy.agentsBtn}
              </Link>
              <Link
                href="/#pricing"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/15 hover:bg-white/5 hover:text-white"
              >
                <CreditCard size={14} className="text-emerald-400" />
                {copy.pricingBtn}
              </Link>
              <Link
                href="/dashboard"
                className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/15 hover:bg-white/5 hover:text-white"
              >
                <ArrowLeft size={14} className="text-purple-400" />
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

