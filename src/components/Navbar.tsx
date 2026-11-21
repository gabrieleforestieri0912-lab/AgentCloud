"use client";

/**
 * Barra di navigazione principale (pagine marketing e app).
 *
 * Mostra logo, voci (agenti/integrazioni), dropdown agenti in evidenza,
 * toggle lingua, campanella notifiche e stato sessione (login / dashboard).
 * La sessione Supabase viene ascoltata per aggiornare i pulsanti al login.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { avatarThumbnail } from "@/lib/avatar";
import {
 ChevronRight,
 LogOut,
 User,
 LayoutDashboard,
 CreditCard,
} from "lucide-react";
import Image from "next/image";
import MobileNav from "./MobileNav";
import {
 AVAILABLE_AGENTS,
 getFeaturedAgents,
 localizeAgent,
 type Agent,
} from "@/lib/agents";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { getSolutionNavItems, SOLUTION_PATHS } from "@/lib/i18n/solutions";

type MenuKey =
 | "marketplace"
 | "solutions"
 | "resources"
 | "integrations";

type NavbarProps = {
 /**
 * Agenti del marketplace da mostrare nel menu a tendina/mobile. Le pagine
 * server passano la lista filtrata dai flag; se omessa si usano gli agenti
 * del verticale predefinito (i bundle client non possono leggere le env var
 * AGENTCLOUD_* riservate al server).
 */
 marketplaceAgents?: Agent[];
};

import { INTEGRATIONS as ALL_INTEGRATIONS } from "@/lib/integrations";
import { getIntegrationDescription } from "@/lib/i18n/integrations";

// Il menu a tendina della navbar mostra un sottoinsieme compatto di 8 elementi
// per un accesso rapido
const INTEGRATIONS = ALL_INTEGRATIONS.slice(0, 8);

// Riga condivisa da tutte le voci dei dropdown: solo testo, nessuna icona.
// Il nome in primo piano e una descrizione breve sotto, come in una pagina
// indice. La riga intera è il bersaglio del link.
const MENU_ROW =
 "group block rounded-lg px-3 py-2 transition-colors hover:surface-tint-hair-hover";
const MENU_LABEL =
 "block text-sm font-semibold leading-5 text-white transition-colors group-hover:text-brand-300";
const MENU_TEXT = "mt-0.5 block text-xs leading-5 text-neutral-500 line-clamp-2";
const MENU_GROUP = "mb-2 px-3 text-xs font-semibold text-neutral-500";
// Voce di chiusura del pannello: un link quieto sotto una hairline, non un
// bottone colorato che compete con le voci.
const MENU_FOOTER =
 "mt-3 block border-t border-line-hair px-3 pt-3 text-sm font-semibold text-[var(--ink-quiet)] transition-colors hover:text-white";

let cachedSession: Session | null | undefined = undefined;
let cachedAuthLoaded = false;

export default function Navbar({ marketplaceAgents }: NavbarProps) {
 const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);
 const [scrolled, setScrolled] = useState(false);

 useEffect(() => {
 const onScroll = () => setScrolled(window.scrollY > 12);
 onScroll();
 window.addEventListener("scroll", onScroll, { passive: true });
 return () => window.removeEventListener("scroll", onScroll);
 }, []);
 const [session, setSession] = useState<Session | null>(() => (cachedSession !== undefined ? cachedSession : null));
 // Usa il valore cached per evitare il flash vuoto ad ogni navigazione
 // (Navbar viene rimontata per pagina). Senza cache, authLoaded=false
 // nasconderebbe account/notifiche/carrello/chat per ~1s ad ogni route change.
 const [authLoaded, setAuthLoaded] = useState(() => cachedAuthLoaded);
 const router = useRouter();
 const { locale, dict } = useLanguage();
 // Le pagine che risolvono i flag lato server passano la lista autoritativa;
 // altrimenti si ripiega sul cookie di accesso (chi ha il codice vede il
 // catalogo COMPLETO, tutti gli altri il verticale di default — i bundle
 // client non possono leggere le env var AGENTCLOUD_* solo server). In ogni
 // caso gli agenti vengono localizzati con la lingua attiva così le etichette
 // del menu non perdono mai inglese (localizeAgent è idempotente per input
 // già localizzati).
 const fallbackAgents = AVAILABLE_AGENTS;
 const agents = (marketplaceAgents ?? fallbackAgents).map((agent) =>
 localizeAgent(agent, locale),
 );
 // Il menu è curato: solo gli agenti in evidenza, nell'ordine scelto, a
 // prescindere da quanto cresce il catalogo (vedi FEATURED_AGENT_SLUGS).
 const featuredAgents = getFeaturedAgents(agents);

 // Tiene traccia della sessione Supabase in modo reattivo.
 // onAuthStateChange viene chiamato subito con la sessione corrente
 // (anche durante la navigazione), quindi è la fonte primaria.
 useEffect(() => {
 let mounted = true;
 const supabase = createClient();

 // onAuthStateChange fires immediately with the current session
 const { data: subscription } = supabase.auth.onAuthStateChange(
 (_event, nextSession) => {
 if (!mounted) return;
 cachedSession = nextSession;
 cachedAuthLoaded = true;
 setSession(nextSession);
 setAuthLoaded(true);
 },
 );

 // Fallback: if onAuthStateChange doesn't fire within 1s, try getSession
 const fallback = setTimeout(() => {
 if (!mounted) return;
 supabase.auth.getSession().then(({ data }) => {
 if (!mounted) return;
 cachedSession = data.session;
 cachedAuthLoaded = true;
 setSession(data.session);
 setAuthLoaded(true);
 }).catch(() => {});
 }, 1000);

 return () => {
 mounted = false;
 clearTimeout(fallback);
 subscription.subscription.unsubscribe();
 };
 }, []);

 const isSignedIn = Boolean(session);
 const isAccessVisitor = false;
 const showAsLoggedIn = isSignedIn || isAccessVisitor;
 const userMeta = session?.user?.user_metadata as
 | { full_name?: string; avatar_url?: string; picture?: string }
 | undefined;
 // Supabase mappa Google `picture` -> `avatar_url`, ma gestiamo entrambi + fallback
 const rawAvatarUrl = userMeta?.avatar_url || userMeta?.picture || null;
 // Thumbnail piccolo: l'avatar è mostrato a 36px, non serve `=s200-c`.
 const avatarUrl = avatarThumbnail(rawAvatarUrl, 64);
 const accountInitials = isSignedIn
 ? (userMeta?.full_name || session?.user?.email || "?")
 .split(/[\s@.]+/)
 .filter(Boolean)
 .slice(0, 2)
 .map((s) => s[0]?.toUpperCase())
 .join("") || "?"
 : "AD";
 const [userMenuOpen, setUserMenuOpen] = useState(false);
 const userMenuRef = useRef<HTMLDivElement>(null);
 useEffect(() => {
 if (!userMenuOpen) return;
 const onClick = (e: MouseEvent) => {
 if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
 setUserMenuOpen(false);
 };
 document.addEventListener("mousedown", onClick);
 return () => document.removeEventListener("mousedown", onClick);
 }, [userMenuOpen]);

 // Chiusura dei dropdown navbar con Esc (accessibilità).
 useEffect(() => {
 if (!activeMenu) return;
 const onKey = (e: KeyboardEvent) => {
 if (e.key === "Escape") setActiveMenu(null);
 };
 document.addEventListener("keydown", onKey);
 return () => document.removeEventListener("keydown", onKey);
 }, [activeMenu]);

 async function handleSignOut() {
 try { await createClient().auth.signOut(); } catch {}
 try { localStorage.removeItem("agentcloud_theme"); localStorage.removeItem("agentcloud_bg_style"); } catch {}
 cachedSession = null;
 cachedAuthLoaded = true;
 window.location.replace("/login");
 }

 // "Soluzioni" e "Risorse" sono solo trigger del dropdown (href: null): non
 // navigano da nessuna parte, il pannello compare al passaggio del mouse.
 // Le voci con href portano sempre alla pagina dedicata, mai a un'ancora
 // della landing: chi clicca vuole il contenuto completo, non una sezione.
 const menuItems: Array<{ key: MenuKey; label: string; href: string | null }> = [
 { key: "marketplace", label: dict.navbar.marketplace, href: "/agents" },
 { key: "solutions", label: dict.navbar.solutions, href: null },
 { key: "resources", label: dict.navbar.resources.label, href: null },
 { key: "integrations", label: dict.navbar.integrations, href: "/integrations" },
 ];
 // Le soluzioni NON puntano più a sezioni della home: ogni voce apre la sua
 // pagina dedicata e completa (vedi lib/i18n/solutions.ts + /solutions/[slug]).
 const solutions = getSolutionNavItems(locale).map((item) => ({
 title: item.title,
 text: item.text,
 href: SOLUTION_PATHS[item.slug],
 }));

 // Gruppo "Entrare in contatto" del dropdown "Soluzioni": pagine reali
 // del sito (contatti, assistenza, documentazione, novità).
 const contactItems = [
 {
 key: "contact" as const,
 label: dict.navbar.contattaciLabel,
 text: dict.navbar.contattaciText,
 href: "/contact",
 },
 {
 key: "help" as const,
 label: dict.navbar.resources.help.label,
 text: dict.navbar.resources.help.text,
 href: "/help",
 },
 {
 key: "docs" as const,
 label: dict.navbar.resources.docs.label,
 text: dict.navbar.resources.docs.text,
 href: "/docs",
 },
 {
 key: "changelog" as const,
 label: dict.navbar.resources.changelog.label,
 text: dict.navbar.resources.changelog.text,
 href: "/changelog",
 },
 ];

 // Voci del dropdown "Risorse": documentazione, novità, blog (prossimamente)
 // e centro assistenza. Sotto, i gruppi "Impara" e "Azienda".
 const resourceItems = [
 {
 key: "docs" as const,
 label: dict.navbar.resources.docs.label,
 text: dict.navbar.resources.docs.text,
 href: "/docs",
 },
 {
 key: "changelog" as const,
 label: dict.navbar.resources.changelog.label,
 text: dict.navbar.resources.changelog.text,
 href: "/changelog",
 },
 {
 key: "blog" as const,
 label: dict.navbar.resources.blog.label,
 text: dict.navbar.resources.blog.text,
 href: null, // ancora in costruzione: nessun link, solo badge
 },
 {
 key: "help" as const,
 label: dict.navbar.resources.help.label,
 text: dict.navbar.resources.help.text,
 href: "/help",
 },
 ];

 // Gruppo "Impara": pagine dedicate, mai ancore della home. "Come funziona"
 // apre la pagina del prodotto che racconta il flusso; le FAQ hanno la loro
 // pagina completa, così non si duplicano /docs e /help già nel gruppo
 // "Risorse".
 const learnItems = [
 {
 key: "how" as const,
 label: dict.navbar.howLabel,
 text: dict.navbar.howText,
 href: "/features/agents",
 },
 {
 key: "faq" as const,
 label: dict.navbar.faqLabel,
 text: dict.navbar.faqText,
 href: "/faq",
 },
 ];

 // Gruppo "Azienda": solo pagine esistenti ("Lavora con noi" e
 // "Affiliazioni" non esistono ancora: saltate volutamente).
 const companyItems = [
 {
 key: "about" as const,
 label: dict.navbar.resources.about.label,
 text: dict.navbar.resources.about.text,
 href: "/about",
 },
 ];

 // Periodo di grazia: il menu resta aperto mentre il mouse viaggia dal link
 // trigger al pannello (sono separati da un piccolo spazio che altrimenti
 // farebbe scattare onMouseLeave e chiudere il menu).
 const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 // Posizione del pannello (coordinate viewport del menu aperto). Il menu è
 // renderizzato tramite un portal verso <body> — vedi sotto — e posizionato
 // qui.
 const [panelPos, setPanelPos] = useState<{ left: number; top: number } | null>(null);
 const triggerRefs = useRef<Partial<Record<MenuKey, HTMLDivElement | null>>>({});

 // Larghezza di ogni pannello: la stessa usata dal markup qui sotto, così il
 // pannello centrato sul trigger resta dentro il viewport.
 const PANEL_WIDTH: Record<MenuKey, number> = {
 marketplace: 546,
 solutions: 586,
 resources: 586,
 integrations: 586,
 };

 function openMenu(key: MenuKey) {
 if (closeTimer.current) clearTimeout(closeTimer.current);
 setActiveMenu(key);
 // Centra il pannello sul suo trigger; l'header è `fixed`, quindi queste
 // coordinate viewport restano corrette mentre la pagina scorre.
 const trigger = triggerRefs.current[key];
 if (trigger && typeof window !== "undefined") {
 const rect = trigger.getBoundingClientRect();
 const half = PANEL_WIDTH[key] / 2 + 12;
 const center = rect.left + rect.width / 2;
 const left = Math.min(Math.max(center, half), window.innerWidth - half);
 setPanelPos({ left, top: rect.bottom + 10 });
 }
 }

 function scheduleClose() {
 closeTimer.current = setTimeout(() => setActiveMenu(null), 120);
 }

 // Se la finestra viene ridimensionata con un menu aperto, chiudilo — il
 // portal è posizionato in coordinate viewport che potrebbero non combaciare
 // più.
 useEffect(() => {
 if (!activeMenu) return;
 const close = () => setActiveMenu(null);
 window.addEventListener("resize", close);
 return () => window.removeEventListener("resize", close);
 }, [activeMenu]);

 return (
 <>
 <header
 className="fixed start-0 end-0 top-0 z-modal"
 >
 <div
 className={
 scrolled
 ? "surface-veil-90 backdrop-blur-xl px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10"
 : "bg-transparent px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10"
 }
 >
 <div className="flex h-16 items-center gap-6 px-3 sm:px-6">
 <Link href="/" className="group flex shrink-0 items-center gap-2.5">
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

 <nav className="hidden flex-1 items-center gap-1 lg:flex">
 {menuItems.map((item) => (
 <div
 key={item.key}
 className="relative"
 onMouseLeave={scheduleClose}
 ref={(el) => {
 triggerRefs.current[item.key] = el;
 }}
 >
 {/* Trigger: le voci con href navigano, quelle senza (come
 "Soluzioni" e "Risorse") aprono solo il dropdown. */}
 {item.href ? (
 <Link
 href={item.href}
 onMouseEnter={() => openMenu(item.key)}
 className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors duration-200 ${
 activeMenu === item.key
 ? "surface-tint-soft text-white"
 : "text-neutral-400 hover:surface-tint-hover hover:text-white"
 }`}
 >
 {item.label}
 <ChevronDown
 size={14}
 className={`transition-transform ${activeMenu === item.key ? "rotate-180" : ""}`}
 />
 </Link>
 ) : (
 <button
 type="button"
 aria-haspopup="menu"
 aria-expanded={activeMenu === item.key}
 onMouseEnter={() => openMenu(item.key)}
 onClick={() =>
 activeMenu === item.key
 ? setActiveMenu(null)
 : openMenu(item.key)
 }
 className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors duration-200 ${
 activeMenu === item.key
 ? "surface-tint-soft text-white"
 : "text-neutral-400 hover:surface-tint-hover hover:text-white"
 }`}
 >
 {item.label}
 <ChevronDown
 size={14}
 className={`transition-transform ${activeMenu === item.key ? "rotate-180" : ""}`}
 />
 </button>
 )}

 {activeMenu === item.key &&
 panelPos &&
 typeof document !== "undefined" &&
 createPortal(
 <div
 className="fixed z-dropdown"
 style={{
 left: panelPos.left,
 top: panelPos.top,
 transform: "translateX(-50%)",
 }}
 onMouseEnter={() => openMenu(item.key)}
 onMouseLeave={scheduleClose}
 >
 <div className="overflow-hidden rounded-2xl border border-line surface-veil-95 p-3 shadow-2xl shadow-black/40 backdrop-blur-xl animate-fade-in-up">
 {item.key === "marketplace" && (
 <div className="w-[520px]">
 <p className={MENU_GROUP}>{dict.chat.featuredAgents}</p>
 <div className="grid grid-cols-2 gap-x-1">
 {featuredAgents.map((agent) => (
 <Link
 key={agent.slug}
 href={`/agents/${agent.slug}`}
 className={MENU_ROW}
 >
 <span className={MENU_LABEL}>{agent.name}</span>
 <span className={MENU_TEXT}>{agent.description}</span>
 </Link>
 ))}
 </div>
 <Link href="/agents" className={MENU_FOOTER}>
 {dict.navbar.browseAllAgents}
 </Link>
 </div>
 )}

 {item.key === "solutions" && (
 <div className="grid w-[560px] grid-cols-2 gap-x-6">
 <div>
 <p className={MENU_GROUP}>{dict.navbar.solutions}</p>
 {solutions.map(({ title, text, href }) => (
 <Link key={title} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{title}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ))}
 </div>
 <div>
 <p className={MENU_GROUP}>{dict.navbar.contactLabel}</p>
 {contactItems.map(({ key, label, text, href }) => (
 <Link key={key} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{label}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ))}
 </div>
 </div>
 )}

 {item.key === "resources" && (
 <div className="-m-3 w-[586px]">
 <div className="grid grid-cols-2 gap-x-6 p-5">
 <div>
 <p className={MENU_GROUP}>{dict.navbar.learnLabel}</p>
 {resourceItems.filter(({ key }) => key !== "help").map(({ key, label, text, href }) =>
 href ? (
 <Link key={key} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{label}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ) : (
 <div key={key} aria-disabled className="block cursor-default rounded-lg px-3 py-2 opacity-60">
 <span className={MENU_LABEL}>
 {label}
 <span className="ms-1.5 text-[10px] font-medium text-[var(--ink-faint)]">
 {dict.chat.comingSoon}
 </span>
 </span>
 <span className={MENU_TEXT}>{text}</span>
 </div>
 ),
 )}
 {learnItems.map(({ key, label, text, href }) => (
 <Link key={key} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{label}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ))}
 </div>
 <div>
 <p className={MENU_GROUP}>{dict.navbar.contactLabel}</p>
 {contactItems.filter(({ key }) => key === "contact" || key === "help").map(({ key, label, text, href }) => (
 <Link key={key} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{label}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ))}

 <p className={`${MENU_GROUP} mt-5`}>{dict.navbar.companyLabel}</p>
 {companyItems.map(({ key, label, text, href }) => (
 <Link key={key} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>{label}</span>
 <span className={MENU_TEXT}>{text}</span>
 </Link>
 ))}
 </div>
 </div>
 <Link
 href="/docs"
 className="group flex items-center justify-between gap-6 border-t border-line-hair surface-tint px-5 py-4 transition-colors hover:surface-tint-soft-hover"
 >
 <span className="min-w-0">
 <span className="block text-sm font-semibold text-[var(--ink)]">
 {dict.navbar.resources.docs.label}
 </span>
 <span className="mt-0.5 block text-xs leading-5 text-[var(--ink-muted)]">
 {dict.navbar.resources.docs.text}
 </span>
 </span>
 <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--ink-quiet)] transition-colors group-hover:text-white">
 {dict.accountMenu.learnMore}
 <ChevronRight size={15} />
 </span>
 </Link>
 </div>
 )}

 {item.key === "integrations" && (
 <div className="w-[560px]">
 <p className={MENU_GROUP}>
 {t(dict.chat.integrationsCount, { count: INTEGRATIONS.filter((i) => i.available).length })}
 </p>
 <div className="grid grid-cols-2 gap-x-4">
 {INTEGRATIONS.map((integration) => {
 const href =
 integration.available && integration.agentSlug
 ? `/agents/${integration.agentSlug}`
 : "/integrations";
 return (
 <Link key={integration.name} href={href} className={MENU_ROW}>
 <span className={MENU_LABEL}>
 {integration.name}
 {!integration.available && (
 <span className="ms-1.5 text-[10px] font-medium text-[var(--ink-faint)]">
 {dict.chat.comingSoon}
 </span>
 )}
 </span>
 <span className={MENU_TEXT}>{getIntegrationDescription(integration.description, locale)}</span>
 </Link>
 );
 })}
 </div>
 <Link href="/integrations" className={MENU_FOOTER}>
 {dict.chat.viewAllIntegrations}
 </Link>
 </div>
 )}
 </div>
 </div>,
 document.body,
 )}
 </div>
 ))}

 {/* Link rapidi fissi: i contenuti (docs, novità, blog,
 assistenza, chi siamo) vivono nel dropdown "Risorse". */}
 <div className="flex items-center gap-1 ms-2">
 <Link
 href="/#pricing"
 className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-[var(--ink-muted)] transition-colors duration-200 hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 {dict.navbar.pricing}
 </Link>
 <Link
 href="/security"
 className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-[var(--ink-muted)] transition-colors duration-200 hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 {dict.navbar.security}
 </Link>
 </div>
 </nav>

 <div className="flex shrink-0 items-center gap-2 sm:gap-3">
 {/* Tema: visibile anche da disconnessi, altrimenti chi sceglie
 scuro dal menu account non può più tornare al chiaro. */}
 {/* Su mobile resta solo il menu a tre trattini: carrello e azioni
 rapide vivono dentro MobileNav come elenco organizzato. */}
 <div className="flex items-center gap-2 lg:gap-3">
 <div className="hidden items-center gap-3 lg:flex">
 {authLoaded ? (
 showAsLoggedIn ? (
 <div className="flex items-center gap-3">
 
 <div ref={userMenuRef} className="relative">
 <button
 onClick={() => setUserMenuOpen((v) => !v)}
 aria-label={dict.navbar.ariaAccount}
 className="flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-line bg-brand-500/15 text-sm font-bold text-brand-300 transition-colors hover:border-brand-500/40 hover:bg-brand-500/25 overflow-hidden"
 >
 {avatarUrl ? (
 // <img> invece di next/image: evita blocco remotePatterns e gestisce referrer Google
 <img
 src={avatarUrl}
 alt="Account"
 referrerPolicy="no-referrer"
 className="h-9 w-9 rounded-full object-cover"
 onError={(e) => {
 (e.currentTarget as HTMLImageElement).style.display = "none";
 }}
 />
 ) : (
 accountInitials
 )}
 </button>
 {userMenuOpen && (
 <div className="absolute end-0 top-full z-modal mt-2 w-60 overflow-hidden rounded-xl border border-line surface-raised p-2 shadow-xl"
 >
 <div className="px-3 py-2">
 <p className="truncate text-sm font-bold text-[var(--ink)]">
 {isSignedIn ? session?.user?.email : "admin@agentcloud.agency"}
 </p>
 <p className="truncate text-xs text-[var(--ink-faint)]">
 {isSignedIn ? "Account" : dict.chat.adminMockLogged}
 </p>
 </div>
 <div className="my-1 h-px surface-tint" />
 <Link
 href="/dashboard"
 onClick={() => setUserMenuOpen(false)}
 className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-quiet)] hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <LayoutDashboard size={14} />
 {dict.navbar.dashboardLabel}
 </Link>
 <Link
 href="/account"
 onClick={() => setUserMenuOpen(false)}
 className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-quiet)] hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <User size={14} />
 {dict.navbar.accountLabel}
 </Link>
 <Link
 href="/api/billing/portal"
 onClick={() => setUserMenuOpen(false)}
 className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-quiet)] hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <CreditCard size={14} />
 {dict.navbar.subscriptions}
 </Link>
 <div className="my-1 h-px surface-tint" />
 {isSignedIn ? (
 <button
 onClick={() => {
 setUserMenuOpen(false);
 handleSignOut();
 }}
 className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-quiet)] hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <LogOut size={14} />
 {dict.navbar.logOut}
 </button>
 ) : (
 <Link
 href="/login"
 onClick={() => setUserMenuOpen(false)}
 className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-brand-300 hover:bg-brand-500/10"
 >
 {dict.navbar.signIn}
 </Link>
 )}
 </div>
 )}
 </div>
 </div>
 ) : (
 <>
 <Link
 href="/login"
 className="text-sm font-semibold text-[var(--ink-quiet)] transition-colors hover:text-[var(--ink)]"
 >
 {dict.navbar.signIn}
 </Link>
 <Link
 href="/signup"
 className="inline-flex items-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 o3d-button"
 >
 {dict.navbar.startFree}
 </Link>
 </>
 )
 ) : (
 /* Placeholder durante il caricamento iniziale: mantiene lo stesso spazio
 dei bottoni account/notifiche/carrello/chat per evitare lo “scomparire”
 ad ogni navigazione (Navbar viene rimontata per pagina). */
 <div className="flex items-center gap-3 opacity-40" aria-hidden>
 <div className="hidden sm:inline-flex h-8 w-24 rounded-full surface-tint-soft animate-pulse" />
 <div className="h-8 w-8 rounded-full surface-tint-soft animate-pulse" />
 <div className="h-8 w-8 rounded-full surface-tint-soft animate-pulse" />
 <div className="h-9 w-9 rounded-full surface-tint-soft animate-pulse" />
 </div>
 )}
 </div>
 </div>
 </div>

 <MobileNav marketplaceAgents={marketplaceAgents} />
 </div>
 </div>
 </header>
 </>
 );
}

function ChevronDown({
 size,
 className,
}: {
 size: number;
 className?: string;
}) {
 return (
 <svg
 width={size}
 height={size}
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 strokeLinecap="round"
 strokeLinejoin="round"
 className={className}
 >
 <path d="m6 9 6 6 6-6" />
 </svg>
 );
}




