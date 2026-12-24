"use client";

/**
 * Menu di navigazione mobile (schermi < lg): drawer laterale con link
 * principali, dropdown agenti e toggle lingua, renderizzato in un portal per
 * stare sopra ogni contenuto. Chiude su click di un link o del backdrop.
 */
import { useState, useEffect, useRef } from "react";
import { panel } from "@/lib/motion";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import Link from "@/components/LocaleLink";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, ChevronRight, ShoppingCart, MessageSquare, LayoutDashboard, User, LogOut } from "lucide-react";
import Image from "next/image";
import { AVAILABLE_AGENTS, localizeAgent, type Agent } from "@/lib/agents";
import { SOLUTION_PATHS, solutionNavItems } from "@/lib/i18n/solution-paths";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartProvider";
import { createClient } from "@/lib/supabase/client";
import { avatarThumbnail } from "@/lib/avatar";
import type { Session } from "@supabase/supabase-js";
import AvatarImg from "@/components/AvatarImg";

type MobileNavProps = {
 marketplaceAgents?: Agent[];
};

export default function MobileNav({ marketplaceAgents }: MobileNavProps) {
 const [isOpen, setIsOpen] = useState(false);
 const [activeSection, setActiveSection] = useState<string | null>(null);
 const [session, setSession] = useState<Session | null>(null);
 const [authLoaded, setAuthLoaded] = useState(false);
 const openerRef = useRef<HTMLButtonElement>(null);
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
 setAuthLoaded(true);
 });

 // Fallback if onAuthStateChange doesn't fire within 1s
 const fallback = setTimeout(() => {
 if (!mounted) return;
 supabase.auth.getSession().then(({ data, error }) => {
 if (!mounted) return;
 if (error) {
 console.error("Unable to load the mobile navigation session.", error);
 } else {
 setSession(data.session);
 }
 setAuthLoaded(true);
 }).catch((error: unknown) => {
 if (!mounted) return;
 console.error("Unable to load the mobile navigation session.", error);
 setAuthLoaded(true);
 });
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

 // Blocca lo scroll della pagina mentre il menu è aperto. Solo `overflow`:
 // con `position: fixed` sul body la pagina tornava in cima e andava riportata
 // giù alla chiusura, anche quando nel frattempo si era aperta un'altra pagina.
 useEffect(() => {
 if (!isOpen) return;
 const root = document.documentElement;
 const previous = root.style.overflow;
 const opener = openerRef.current;
 root.style.overflow = "hidden";

 const onKey = (event: KeyboardEvent) => {
 if (event.key === "Escape") setIsOpen(false);
 };
 // Da 1280px (xl) il menu è nascosto: se resta aperto la pagina è bloccata.
 const desktop = window.matchMedia("(min-width: 80rem)");
 const onDesktop = () => desktop.matches && setIsOpen(false);
 document.addEventListener("keydown", onKey);
 desktop.addEventListener("change", onDesktop);

 return () => {
 root.style.overflow = previous;
 document.removeEventListener("keydown", onKey);
 desktop.removeEventListener("change", onDesktop);
 opener?.focus({ preventScroll: true });
 };
 }, [isOpen]);

 // Nessuna icona nei figli degli accordion: nome e una riga di descrizione,
 // come nel dropdown desktop. `text` è facoltativo (il blog non ha ancora
 // una descrizione propria).
 const menuSections: Array<{
 id: string;
 label: string;
 href: string;
 footerLabel?: string;
 children?: Array<{
 label: string;
 text?: string;
 /** Assente solo per le voci "prossimamente" (blog): non navigano. */
 href?: string;
 comingSoon?: boolean;
 badge?: string;
 }>;
 }> = [
 {
 id: "marketplace",
 label: dict.navbar.marketplace,
 href: "/agents",
 footerLabel: dict.navbar.browseAllAgents,
 // Solo i primi, senza descrizione: l'elenco intero occupava tre schermi e
 // spingeva fuori vista il resto del menu. Gli altri stanno in fondo al link.
 children: agents.slice(0, 6).map((agent) => ({
 label: agent.shortName,
 href: `/agents/${agent.slug}`,
 })),
 },
 {
 // Le soluzioni portano alle pagine dedicate (/solutions/<slug>), non a
 // sezioni della home.
 id: "solutions",
 label: dict.navbar.solutions,
 href: SOLUTION_PATHS.ecommerce,
 children: solutionNavItems(dict.solutionsNav).map((item) => ({
 label: item.title,
 text: item.text,
 href: item.href,
 })),
 },
 {
 id: "resources",
 label: dict.navbar.resources.label,
 href: "/docs",
 children: [
 {
 label: dict.navbar.resources.docs.label,
 text: dict.navbar.resources.docs.text,
 href: "/docs",
 },
 {
 label: dict.navbar.resources.changelog.label,
 text: dict.navbar.resources.changelog.text,
 href: "/changelog",
 },
 {
 label: dict.navbar.resources.blog.label,
 text: dict.navbar.resources.blog.text,
 // Blog non ancora pubblicato: nessun link, solo badge.
 comingSoon: true,
 badge: dict.chat.comingSoon,
 },
 {
 label: dict.navbar.resources.help.label,
 text: dict.navbar.resources.help.text,
 href: "/help",
 },
 {
 label: dict.navbar.resources.about.label,
 text: dict.navbar.resources.about.text,
 href: "/about",
 },
 ],
 },
 {
 id: "integrations",
 label: dict.navbar.integrations,
 href: "/integrations",
 },
 {
 id: "pricing",
 label: dict.navbar.pricing,
 href: "/plans",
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
 ...(isSignedIn
 ? [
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
 ]
 : []),
 ];

 const toggleSection = (id: string) => {
 setActiveSection(activeSection === id ? null : id);
 };

 return (
 <>
 {/* Bottone menu mobile — xl:hidden per allinearsi a navbar (xl:flex) */}
 <button
 ref={openerRef}
 onClick={() => setIsOpen(true)}
 aria-haspopup="dialog"
 aria-expanded={isOpen}
 className="ms-auto flex h-11 w-11 items-center justify-center text-[var(--ink-muted)] xl:hidden"
 aria-label={dict.navbar.openMenu}
 >
 <Menu size={20} />
 </button>

 {/* Drawer e backdrop mobile.
 Renderizzato di proposito con un portal verso document.body: il
 backdrop-blur della navbar crea un containing block per i discendenti
 fixed, quindi un pannello fixed inline verrebbe dimensionato sulla
 barra della navbar invece che sul viewport (un menu minuscolo e
 "incollato"). Fuori dall'antenato con filtro, il drawer fixed si
 risolve sul viewport reale. */}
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
 className="fixed inset-0 z-modal touch-none overlay-soft backdrop-blur-sm xl:hidden"
 />

 {/* Menu panel */}
 <motion.div
 {...panel(locale === "ar" ? "-100%" : "100%", 0.3)}
 role="dialog"
 aria-modal="true"
 aria-label={dict.navbar.openMenu}
 className="fixed inset-y-0 end-0 z-modal h-dvh w-80 max-w-[88vw] overflow-y-auto overscroll-contain border-s border-line surface-base shadow-2xl shadow-black/20 xl:hidden"
 >
 {/* Header */}
 <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line surface-veil-90 px-4 backdrop-blur-xl">
 <Link
 href="/"
 onClick={() => setIsOpen(false)}
 className="flex items-center gap-2.5"
 >
 <div className="relative h-9 w-9">
 <Image
 src="/agentcloud.png"
 alt=""
 aria-hidden
 fill
 className="object-cover"
 sizes="36px"
 />
 </div>
 <span className="text-lg font-bold tracking-tight text-[var(--ink)]">
 AgentCloud
 </span>
 </Link>
 <button
 autoFocus
 onClick={() => setIsOpen(false)}
 className="flex h-11 w-11 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)]"
 aria-label={dict.navbar.closeMenu}
 >
 <X size={20} />
 </button>
 </div>

 {/* Menu items */}
 <div className="px-4 py-4">
 {menuSections.map((section) => (
 <div key={section.id} className="mb-2">
 {section.children ? (
 <>
 <button
 onClick={() => toggleSection(section.id)}
 aria-expanded={activeSection === section.id}
 className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-start text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-hover"
 >
 {section.label}
 <ChevronDown
 size={16}
 className={`transition-transform ${
 activeSection === section.id ? "rotate-180" : ""
 }`}
 />
 </button>

 {activeSection === section.id && (
 <motion.div
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.15 }}
 className="overflow-hidden"
 >
 <div className="ms-4 border-s border-line ps-4 pb-2">
 {section.children.map((child) => {
 const inner = (
 <>
 <span className="min-w-0 flex-1">
 <span className="flex items-center gap-2">
 <span className="text-sm font-semibold">{child.label}</span>
 {child.comingSoon && child.badge && (
 <span className="text-[10px] font-medium text-[var(--ink-faint)]">
 {child.badge}
 </span>
 )}
 </span>
 {child.text && (
 <span className="mt-0.5 block text-xs font-normal leading-5 text-[var(--ink-faint)]">
 {child.text}
 </span>
 )}
 </span>
 </>
 );
 // Voci "prossimamente" (blog): riga non
 // cliccabile, nessuna navigazione.
 if (child.comingSoon || !child.href) {
 return (
 <div
 key={child.label}
 aria-disabled
 className="flex w-full cursor-default items-start gap-3 rounded-lg px-3 py-2.5 text-[var(--ink-faint)] opacity-70"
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
 className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-[var(--ink-muted)] hover:surface-tint-hover hover:text-[var(--ink)]"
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
 </>
 ) : (
 <Link
 href={section.href}
 onClick={() => setIsOpen(false)}
 className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-hover"
 >
 {section.label}
 <ChevronRight size={16} />
 </Link>
 )}
 </div>
 ))}
 </div>

 {/* Azioni rapide — elenco organizzato: carrello, chat, dashboard, account */}
 <nav className="border-t border-line p-4">
 <ul className="space-y-1">
 {quickLinks.map(({ id, label, href, Icon, badge }) => (
 <li key={id}>
 <Link
 href={href}
 onClick={() => setIsOpen(false)}
 className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-hover"
 >
 <span
 className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
 id === "chat"
 ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
 : "surface-tint text-[var(--ink-quiet)]"
 }`}
 >
 <Icon size={16} />
 {badge != null && (
 <span className="absolute -end-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-[var(--ink)] shadow-sm">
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
 <div className="space-y-3 border-t border-line p-4">
 {isSignedIn ? (
 <>
 {/* User info */}
 <div className="flex items-center gap-3 rounded-xl border border-line-hair surface-tint-faint p-3">
 <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 text-xs font-bold text-brand-300 shrink-0 overflow-hidden ring-2 ring-white/[0.06]">
 {userInitials || "?"}
 {avatarUrl && (
 <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover" />
 )}
 </div>
 <div className="min-w-0 flex-1">
 <p className="truncate text-sm font-bold text-[var(--ink)]">{userEmail || "..."}</p>
 <p className="text-[10px] text-[var(--ink-faint)] font-medium">{dict.navbar.accountLabel}</p>
 </div>
 </div>
 {/* Sign out */}
 <button
 onClick={async () => {
 try { await createClient().auth.signOut(); } catch {}
 // Il tema scelto resta anche dopo l'uscita: vale su tutto il sito.
 try { localStorage.removeItem("agentcloud_bg_style"); } catch {}
 window.location.replace("/login");
 }}
 className="flex w-full items-center justify-center gap-2 rounded-full border border-line surface-tint px-4 py-3 text-sm font-bold text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <LogOut size={16} />
 {dict.navbar.logOut}
 </button>
 </>
 ) : (
 authLoaded ? (
 <div className="flex items-center justify-between gap-4">
 <Link
 href="/login"
 onClick={() => setIsOpen(false)}
 className="flex min-h-11 items-center pe-4 text-sm font-semibold text-[var(--ink-quiet)] transition-colors hover:text-[var(--ink)]"
 >
 {dict.navbar.signIn}
 </Link>
 <Link
 href="/signup"
 onClick={() => setIsOpen(false)}
 className="o3d-button inline-flex items-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400"
 >
 {dict.navbar.startFree}
 </Link>
 </div>
 ) : (
 <div aria-hidden="true" className="h-11 animate-pulse rounded-full surface-tint" />
 )
 )}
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
