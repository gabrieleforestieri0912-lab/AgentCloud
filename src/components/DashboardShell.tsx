"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { LucideIcon } from "@/components/icons";
import Link from "next/link";
import {
 LayoutDashboard,
 MessageSquare,
 Store,
 Plug,
 ShoppingCart,
 User,
 CreditCard,
 Sparkles,
 Blocks,
 CalendarClock,
 ShieldCheck,
 Activity,
 Brain,
 Coins,
 Earth,
 Home,
 PenLine,
 MonitorDown,
} from "@/components/icons";
import { usePathname } from "next/navigation";
import type { AccountIdentity } from "@/lib/account-identity";
import AppHeader from "./AppHeader";
import DashboardOnboarding from "./DashboardOnboarding";
import DesktopNavButtons from "./DesktopNavButtons";
import { useLanguage } from "./LanguageProvider";
import Dock, { type DockItem } from "./Dock";
import BusinessSwitcher from "./dashboard/BusinessSwitcher";
import { hydrateMissingPreferences } from "@/lib/preferences-sync";
import { createCopy } from "@/lib/i18n/create";
import { visitorsCopy } from "@/lib/i18n/visitors";

type ShellProps = {
 children: React.ReactNode;
 email: string;
 /** Identità risolta lato server (le pagine la passano ancora). */
 account?: AccountIdentity | null;
};

/**
 * Vero quando la cornice è già montata da `app/dashboard/(shell)/layout.tsx`.
 * Il layout resta montato tra una pagina e l'altra della dashboard: sidebar
 * e header non si ricostruiscono a ogni click, cambia solo il contenuto (che
 * nel frattempo mostra `loading.tsx`).
 */
const ShellMounted = createContext(false);

/** Cornice persistente, usata dal layout della dashboard. */
export function DashboardShellFrame(props: ShellProps) {
 return (
 <ShellMounted.Provider value={true}>
 <ShellFrame {...props} />
 </ShellMounted.Provider>
 );
}

/**
 * Le pagine continuano a usare `<DashboardShell>`: dentro il layout della
 * dashboard è trasparente, fuori (per esempio le impostazioni di un agente)
 * disegna la cornice completa.
 */
export default function DashboardShell(props: ShellProps) {
 const mounted = useContext(ShellMounted);
 if (mounted) return <>{props.children}</>;
 return <ShellFrame {...props} />;
}

/** Colori delle piastrelle del dock: uno per sezione, riconoscibile a colpo d'occhio. */
const TINT = {
 dashboard: ["#5b9dff", "#1f5fe0"],
 chat: ["#5be07a", "#14a83a"],
 schedules: ["#ff9f5a", "#ec5b13"],
 runs: ["#6b7280", "#2f343d"],
 approvals: ["#a48bff", "#5b3fd6"],
 brain: ["#ff7eb6", "#d9306f"],
 skills: ["#f6b53a", "#cf7e00"],
 plugins: ["#3fe0c5", "#0c9488"],
 connections: ["#56c8ff", "#0a84d6"],
 marketplace: ["#ff6f61", "#d92d20"],
 cart: ["#8f95ff", "#4b4fe0"],
 costs: ["#e2b765", "#a86b0c"],
 subscriptions: ["#9aa8bd", "#4d5a6f"],
 account: ["#b9bec7", "#6b7280"],
 visitors: ["#56c8ff", "#0a74c9"],
 create: ["#f7c334", "#dd8d00"],
 apps: ["#7aa2ff", "#3552d6"],
} as const;

function ShellFrame({ children, email }: ShellProps) {
 const [showOnboarding, setShowOnboarding] = useState(false);
 const [pendingApprovals, setPendingApprovals] = useState(0);
 const pathname = usePathname();
 const { dict, locale } = useLanguage();
 const ds = dict.dashboardShell;
 const createLabel = createCopy(locale).title;
 const homeLabel = "Home";
 const visitorsLabel = visitorsCopy(locale).title;

 useEffect(() => {
 fetch("/api/user/onboarding")
 .then((r) => r.json())
 .then((data: { dashboard?: boolean }) => {
 if (data.dashboard === false) setShowOnboarding(true);
 })
 .catch(() => {});
 }, []);

 useEffect(() => {
 const load = () => {
 fetch("/api/agents/approvals?count=1")
 .then((r) => r.json())
 .then((data: { pending?: number }) => setPendingApprovals(data.pending ?? 0))
 .catch(() => {});
 };
 load();
 const id = setInterval(load, 30000);
 return () => clearInterval(id);
 }, []);

 useEffect(() => {
 void hydrateMissingPreferences();
 }, []);

 const isActive = (href: string) =>
 href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(href + "/");
 const item = (href: string, label: string, icon: LucideIcon, tint: keyof typeof TINT, extra?: Partial<DockItem>): DockItem => ({
 href,
 label,
 icon,
 tint: TINT[tint],
 active: isActive(href),
 ...extra,
 });

 // Gruppi del dock: lavoro quotidiano, operazioni, cosa sa e usa l'agente,
 // acquisti, conto. I separatori tra i gruppi fanno da titoli.
 const groups: DockItem[][] = [
 [
 item("/dashboard", ds.navDashboard, LayoutDashboard, "dashboard"),
 item("/chat", ds.navChat, MessageSquare, "chat"),
 item("/create", createLabel, PenLine, "create"),
 item("/dashboard/visitors", visitorsLabel, Earth, "visitors"),
 ],
 [
 item("/dashboard/schedules", ds.navSchedules, CalendarClock, "schedules"),
 item("/dashboard/runs", ds.navRuns, Activity, "runs"),
 item("/dashboard/approvals", ds.navApprovals, ShieldCheck, "approvals", { badge: pendingApprovals }),
 ],
 [
 item("/dashboard/brain", ds.navBrain, Brain, "brain"),
 item("/skills", ds.navSkills, Sparkles, "skills", { onboard: "dashboard-dock-skills" }),
 item("/plugins", ds.navPlugins, Blocks, "plugins"),
 item("/dashboard/connections", ds.navConnections, Plug, "connections"),
 item("/apps", dict.navbar.appsLabel, MonitorDown, "apps"),
 ],
 [
 item("/agents", ds.navMarketplace, Store, "marketplace"),
 item("/cart", ds.navCart, ShoppingCart, "cart"),
 ],
 [
 item("/dashboard/costs", ds.navCosts, Coins, "costs"),
 item("/dashboard/subscriptions", ds.navSubscriptions, CreditCard, "subscriptions"),
 item("/account", ds.navAccount, User, "account"),
 ],
 ];

 return (
 <div className="dashboard-canvas relative flex h-dvh flex-col overflow-hidden surface-base">
 {showOnboarding && (
 <DashboardOnboarding onComplete={() => setShowOnboarding(false)} />
 )}
 {/* In alto a sinistra: l'attività attiva (si cambia e si aggiunge da
 qui) e le due destinazioni principali, Home e Crea. */}
 <div className="pointer-events-none absolute left-4 top-3 z-header flex items-center gap-2 sm:left-6">
 <div className="pointer-events-auto flex items-center gap-2">
 <DesktopNavButtons />
 <BusinessSwitcher />
 </div>
 <nav
 aria-label={ds.navDashboard}
 className="pointer-events-auto hidden items-center gap-1 rounded-full border border-line surface-glass-80 p-1 shadow-lg shadow-black/10 backdrop-blur-xl md:flex max-lg:[html[data-desktop-app]_&]:hidden"
 >
 {[
 { href: "/dashboard", label: homeLabel, Icon: Home },
 { href: "/create", label: createLabel, Icon: PenLine },
 ].map(({ href, label, Icon }) => (
 <Link
 key={href}
 href={href}
 aria-current={isActive(href) ? "page" : undefined}
 className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
 isActive(href)
 ? "surface-tint-soft-hover text-[var(--ink)]"
 : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
 }`}
 >
 <Icon size={15} aria-hidden="true" />
 {label}
 </Link>
 ))}
 </nav>
 </div>
 <AppHeader
 variant="dashboard"
 subtitle={email}
 searchItems={groups.flat().map((i) => ({ href: i.href, label: i.label }))}
 />
 {/* Il contenuto scorre sotto header e dock: il velo ha lo stesso sfondo
 della pagina e sfuma, così in alto non si vede uno stacco netto. */}
 <div
 aria-hidden="true"
 className="pointer-events-none absolute inset-0 z-content [background:inherit] [mask-image:linear-gradient(to_bottom,black_1.25rem,transparent_5rem)]"
 />
 <div className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-x-none -mt-14 pt-14 pb-28 lg:pb-32">
 {children}
 </div>
 <Dock groups={groups} label={ds.navDashboard} onboard="dashboard-nav" />
 </div>
 );
}
