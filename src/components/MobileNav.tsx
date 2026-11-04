"use client";

/**
 * Menu di navigazione mobile (schermi < lg): overlay full-screen con link
 * principali, dropdown agenti e toggle lingua, renderizzato in un portal per
 * stare sopra ogni contenuto. Chiude su click di un link o del backdrop.
 */
import { useState, useEffect } from "react";
import { panel } from "@/lib/motion";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronRight, ShoppingCart, MessageSquare, LayoutDashboard, User, LogOut } from "lucide-react";
import Image from "next/image";
import AgentIcon from "./AgentIcon";
import { AVAILABLE_AGENTS, localizeAgent, type Agent } from "@/lib/agents";
import { getSolutionNavItems, SOLUTION_PATHS, type SolutionSlug } from "@/lib/i18n/solutions";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartProvider";
import { createClient } from "@/lib/supabase/client";
import { avatarThumbnail } from "@/lib/avatar";
import type { Session } from "@supabase/supabase-js";

type MobileNavProps = {
  marketplaceAgents?: Agent[];
};

export default function MobileNav({ marketplaceAgents }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const pathname = usePathname();
  const { locale, dict } = useLanguage();
  const { count: cartCount } = useCart();

  // Session loading — onAuthStateChange fires immediately with current session
  useEffect(() => {
    let mounted = true;
    const supabase = createClient();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!mounted) return;
      setSession(next);
    });

    // Fallback if onAuthStateChange doesn't fire within 1s
    const fallback = setTimeout(() => {
      if (!mounted) return;
      supabase.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
      }).catch(() => {});
    }, 1000);

    return () => {
      mounted = false;
      clearTimeout(fallback);
      sub.subscription.unsubscribe();
    };
  }, []);

  const isSignedIn = Boolean(session);
  const userMeta = session?.user?.user_metadata as { full_name?: string; avatar_url?: string; picture?: string } | undefined;
  const rawAvatarUrl = userMeta?.avatar_url || userMeta?.picture || null;
  const avatarUrl = avatarThumbnail(rawAvatarUrl, 64);
  const userEmail = session?.user?.email || null;
  const userInitials = isSignedIn
    ? (userMeta?.full_name || session?.user?.email || "?")
        .split(/[\s@.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join("") || "?"
    : null;
  // Chiude il menu al cambio di rotta: reset dello stato derivato dal
  // pathname DURANTE il render (pattern React per "aggiustare lo stato quando
  // cambia una prop") invece che in un effect — evita il render sincrono extra
  // segnalato da react-hooks/set-state-in-effect.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setIsOpen(false);
    setActiveSection(null);
  }

  // Le pagine server passano la lista autoritativa; altrimenti si ripiega sul
  // cookie di accesso (chi ha il codice vede il catalogo COMPLETO anche nel
  // menu mobile).
  const fallbackAgents = AVAILABLE_AGENTS;
  const agents = (marketplaceAgents ?? fallbackAgents).map((agent) =>
    localizeAgent(agent, locale),
  );

  // Impedisce lo scroll del body quando il menu è aperto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Icone agente per i figli "Soluzioni" (chiavi dell'enum AgentIcon).
  const SOLUTION_ICONS: Record<SolutionSlug, Agent["icon"]> = {
    ecommerce: "shopping-cart",
    "lead-capture": "users",
    "product-support": "headphones",
    "lead-qualification": "briefcase",
  };

  const menuSections: Array<{
    id: string;
    label: string;
    href: string;
    footerLabel?: string;
    children?: Array<{
      label: string;
      /** Assente solo per le voci "prossimamente" (blog): non navigano. */
      href?: string;
      icon?: Agent["icon"];
      brand?: Agent["brand"];
      accent?: string;
      comingSoon?: boolean;
      badge?: string;
    }>;
  }> = [
    {
      id: "marketplace",
      label: dict.navbar.marketplace,
      href: "/agents",
      footerLabel: dict.navbar.browseAllAgents,
      children: agents.map((agent, idx) => ({
        label: agent.shortName,
        href: `/agents/${agent.slug}`,
        icon: agent.icon,
        brand: agent.brand,
        accent: idx % 2 === 0 ? "bg-brand-500" : "bg-fuchsia-500",
      })),
    },
    {
      // Le soluzioni portano alle pagine dedicate (/solutions/<slug>), non a
      // sezioni della home.
      id: "solutions",
      label: dict.navbar.solutions,
      href: SOLUTION_PATHS.ecommerce,
      children: getSolutionNavItems(locale).map((item) => ({
        label: item.title,
        href: SOLUTION_PATHS[item.slug],
        icon: SOLUTION_ICONS[item.slug],
        accent: "bg-brand-500/20",
      })),
    },
    {
      id: "resources",
      label: dict.navbar.resources.label,
      href: "/docs",
      children: [
        {
          label: dict.navbar.resources.docs.label,
          href: "/docs",
          icon: "file-text",
        },
        {
          label: dict.navbar.resources.changelog.label,
          href: "/changelog",
          icon: "megaphone",
        },
        {
          label: dict.navbar.resources.blog.label,
          // Blog non ancora pubblicato: nessun link, solo badge.
          icon: "pen-tool",
          comingSoon: true,
          badge: dict.chat.comingSoon,
        },
        {
          label: dict.navbar.resources.help.label,
          href: "/help",
          icon: "headphones",
        },
        {
          label: dict.navbar.resources.about.label,
          href: "/about",
          icon: "users",
        },
      ],
    },
    {
      id: "integrations",
      label: dict.navbar.integrations,
      href: "/integrations",
    },
    {
      // Pagina sicurezza: voce semplice come le integrazioni, nessun
      // sottomenu — è una singola pagina di contenuto.
      id: "security",
      label: dict.navbar.security,
      href: "/security",
    },
  ];

  // Azioni rapide come elenco organizzato: stessa voce ovunque, con badge
  // sul carrello e icona coerente per riga (niente più griglie di bottoni).
  const quickLinks = [
    {
      id: "cart",
      label: dict.navbar.ariaCart,
      href: "/cart",
      Icon: ShoppingCart,
      badge: cartCount > 0 ? cartCount : null,
    },
    {
      id: "chat",
      label: dict.chat.aiChat,
      href: "/chat",
      Icon: MessageSquare,
      badge: null,
    },
    {
      id: "dashboard",
      label: dict.navbar.dashboardLabel,
      href: "/dashboard",
      Icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "account",
      label: dict.navbar.accountLabel,
      href: "/account",
      Icon: User,
      badge: null,
    },
  ];

  const toggleSection = (id: string) => {
    setActiveSection(activeSection === id ? null : id);
  };

  return (
    <>
      {/* Bottone menu mobile — lg:hidden per allinearsi a navbar (lg:flex) */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex h-11 w-11 items-center justify-center text-neutral-400 lg:hidden"
        aria-label={dict.navbar.openMenu}
      >
        <Menu size={20} />
      </button>

      {/* Overlay menu mobile.
          Renderizzato di proposito con un portal verso document.body: il
          backdrop-blur della navbar crea un containing block per i discendenti
          fixed, quindi un pannello fixed inline verrebbe dimensionato sulla
          barra della navbar invece che sul viewport (un menu minuscolo e
          "incollato"). Fuori dall'antenato con filtro, inset-0 / h-dvh si
          risolvono sul viewport reale. */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />

            {/* Menu panel */}
            <motion.div
              {...panel("100%", 0.3)}
              className="fixed inset-y-0 right-0 z-50 h-dvh w-80 max-w-[85vw] bg-neutral-950 border-l border-white/10 lg:hidden overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 p-4">
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <div className="relative h-8 w-8">
                    <Image
                      src="/agentcloud.png"
                      alt="AgentCloud"
                      fill
                      className="object-cover"
                      sizes="32px"
                    />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-white">
                    AgentCloud
                  </span>
                </Link>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-11 w-11 items-center justify-center text-neutral-400 hover:text-white"
                  aria-label={dict.navbar.closeMenu}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Menu items */}
              <div className="p-4">
                {menuSections.map((section) => (
                  <div key={section.id} className="mb-2">
                    {section.children ? (
                      <>
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-bold text-white transition-colors hover:bg-white/5"
                        >
                          {section.label}
                          <ChevronRight
                            size={16}
                            className={`transition-transform ${
                              activeSection === section.id ? "rotate-90" : ""
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {activeSection === section.id && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.15 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-4 border-l border-white/10 pl-4 pb-2">
                                {section.children.map((child) => {
                                  const inner = (
                                    <>
                                      <span
                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${child.accent ?? "bg-white/5"}`}
                                      >
                                        <AgentIcon
                                          icon={child.icon ?? "bot"}
                                          brand={child.brand}
                                          size={12}
                                          className="text-white"
                                        />
                                      </span>
                                      <span className="flex-1">{child.label}</span>
                                      {child.comingSoon && child.badge && (
                                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-neutral-300">
                                          {child.badge}
                                        </span>
                                      )}
                                    </>
                                  );
                                  // Voci "prossimamente" (blog): riga non
                                  // cliccabile, nessuna navigazione.
                                  if (child.comingSoon || !child.href) {
                                    return (
                                      <div
                                        key={child.label}
                                        aria-disabled
                                        className="flex w-full cursor-default items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-neutral-500 opacity-70"
                                      >
                                        {inner}
                                      </div>
                                    );
                                  }
                                  return (
                                    <Link
                                      key={child.href}
                                      href={child.href}
                                      onClick={() => setIsOpen(false)}
                                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-neutral-400 hover:bg-white/5 hover:text-white"
                                    >
                                      {inner}
                                    </Link>
                                  );
                                })}
                                {section.footerLabel && (
                                  <Link
                                    href={section.href}
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-brand-400 hover:text-brand-300"
                                  >
                                    {section.footerLabel}
                                    <ChevronRight size={14} />
                                  </Link>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link
                        href={section.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-bold text-white transition-colors hover:bg-white/5"
                      >
                        {section.label}
                        <ChevronRight size={16} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Azioni rapide — elenco organizzato: carrello, chat, dashboard, account */}
              <nav className="border-t border-white/10 p-4">
                <ul className="space-y-1">
                  {quickLinks.map(({ id, label, href, Icon, badge }) => (
                    <li key={id}>
                      <Link
                        href={href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold text-white transition-colors hover:bg-white/5"
                      >
                        <span
                          className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            id === "chat"
                              ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                              : "bg-white/5 text-neutral-300"
                          }`}
                        >
                          <Icon size={16} />
                          {badge != null && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white shadow-sm">
                              {badge}
                            </span>
                          )}
                        </span>
                        <span className="flex-1">{label}</span>
                        <ChevronRight size={16} className="text-neutral-600" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Account — elenco: info utente + esci/accedi */}
              <div className="border-t border-white/10 p-4 space-y-3">
                {isSignedIn ? (
                  <>
                    {/* User info */}
                    <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 text-xs font-bold text-brand-300 shrink-0 overflow-hidden ring-2 ring-white/[0.06]">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />
                        ) : userInitials ? (
                          userInitials
                        ) : (
                          "?"
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">{userEmail || "..."}</p>
                        <p className="text-[10px] text-neutral-500 font-medium">{dict.navbar.accountLabel}</p>
                      </div>
                    </div>
                    {/* Sign out */}
                    <button
                      onClick={async () => {
                        try { await createClient().auth.signOut(); } catch {}
                        window.location.replace("/login");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-neutral-300 hover:bg-white/10 hover:text-white transition-all"
                    >
                      <LogOut size={16} />
                      {dict.navbar.logOut}
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-neutral-900 hover:bg-neutral-100"
                  >
                    <LogOut size={16} className="rotate-180" />
                    {dict.navbar.startNow}
                  </Link>
                )}
                <p className="text-center text-xs text-neutral-500">{dict.chat.everythingOnMobile}</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
