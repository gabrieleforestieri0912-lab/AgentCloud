"use client";

/**
 * Menu account della sidebar (chat e dashboard): chi sei, quanti crediti
 * restano, poi impostazioni, lingua, aspetto, aiuto e uscita.
 */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
 Check,
 ChevronRight,
 CircleHelp,
 Globe,
 LogOut,
 Settings,
 Moon,
 Palette,
 Sun,
} from "@/components/icons";
import { createClient } from "@/lib/supabase/client";
import PricingDialog from "./PricingDialog";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/constants";
import AvatarImg from "@/components/AvatarImg";

export type AccountMenuProps = {
 /** Email mostrata nell'intestazione del menu. */
 email: string;
 /** Avatar (URL già ridotto) mostrato nel bottone della sidebar. */
 avatarUrl?: string | null;
 /** Nome o email usata per le iniziali quando l'utente non ha un avatar. */
 labelBase?: string;
 /** Tooltip del bottone (nome + email). */
 tooltip?: string | null;
 /** Larghezza corrente della sidebar, per posizionare il menu di fianco. */
 sidebarWidth?: number;
 /** true su desktop: è lì che la larghezza dinamica ha senso. */
 isDesktop?: boolean;
 /** Posizionamento del popup: "bottom-left" (default per sidebar) o "top-right" (per header). */
 position?: "bottom-left" | "top-right";
 /** Se true, mostra solo l'avatar circolare nel trigger (ideale per header). */
 compactAvatar?: boolean;
 /** Stato controllato (opzionale): se passato, il menu lo governa il genitore. */
 open?: boolean;
 /** Notifica apertura/chiusura (usato dalla chat per lo stato del menu). */
 onOpenChange?: (open: boolean) => void;
 /** Se passato, la voce "Impostazioni" apre una modale invece di navigare:
 usato in chat per non far uscire l'utente dalla pagina. */
 onOpenSettings?: () => void;
};

export default function AccountMenu({
 email,
 avatarUrl = null,
 labelBase = "",
 tooltip = null,
 sidebarWidth,
 isDesktop = false,
 position = "bottom-left",
 compactAvatar = false,
 open: openProp,
 onOpenChange,
 onOpenSettings,
}: AccountMenuProps) {
 const [internalOpen, setInternalOpen] = useState(false);
 const [langOpen, setLangOpen] = useState(false);
 // Popup prezzi a schermo intero: da qui compra chi è già dentro la
 // piattaforma, perché la home reindirizza a /dashboard.
 const [pricingOpen, setPricingOpen] = useState(false);
 const triggerRef = useRef<HTMLButtonElement>(null);
 const [credits, setCredits] = useState<number | "unlimited" | null>(null);
 const { dict, locale, setLocale } = useLanguage();
 const { theme, resolvedTheme, setTheme } = useTheme();
 const usageCopy = usageMeterCopy(locale);

 const open = openProp ?? internalOpen;

 // Riletti a ogni apertura: la pagina della chat resta aperta mentre si consumano.
 useEffect(() => {
 if (!open) return;
 fetch("/api/user/usage", { cache: "no-store" })
 .then((r) => (r.ok ? r.json() : null))
 .then((data) => {
 if (data && typeof data.tokenLimit === "number" && typeof data.tokensUsed === "number") {
 const remaining = Math.max(0, Math.round((data.tokenLimit - data.tokensUsed) / 1000));
 setCredits(remaining);
 return;
 }
 // Senza abbonamento: crediti della prova o di oggi del piano Free.
 return fetch("/api/agent/limit", { cache: "no-store" })
 .then((r) => (r.ok ? r.json() : null))
 .then((limit) => {
 if (limit && typeof limit.remaining === "number") setCredits(limit.remaining);
 else if (limit?.unenforced) setCredits("unlimited");
 });
 })
 .catch(() => {});
 }, [open]);

 const setOpen = useCallback(
 (next: boolean) => {
 setInternalOpen(next);
 if (!next) {
 setLangOpen(false);
 }
 onOpenChange?.(next);
 },
 [onOpenChange],
 );

 const toggle = useCallback(() => setOpen(!open), [open, setOpen]);
 const close = useCallback(() => setOpen(false), [setOpen]);

 // Escape chiude il menu
 useEffect(() => {
 if (!open) return;
 function onKeyDown(e: KeyboardEvent) {
 if (e.key === "Escape") close();
 }
 document.addEventListener("keydown", onKeyDown);
 return () => document.removeEventListener("keydown", onKeyDown);
 }, [open, close]);

 // Calcolo iniziale/nome visualizzato
 const displayName = labelBase || (email ? email.split("@")[0] : "Utente");
 const initial = displayName ? displayName[0].toUpperCase() : "G";

 return (
 <>
 {/* Bottone di attivazione nella sidebar o nell'header */}
 {compactAvatar ? (
 <button
 ref={triggerRef}
 onClick={toggle}
 aria-expanded={open}
 aria-haspopup="menu"
 title={tooltip ?? displayName}
 className="touch-target relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-[#fff] shrink-0 overflow-hidden ring-2 ring-black/5 hover:ring-brand-500/50 shadow-sm transition-colors cursor-pointer"
 >
 {/* Iniziale sotto la foto: resta visibile se l'immagine non carica. */}
 {initial}
 {avatarUrl && (
 <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover rounded-full" />
 )}
 </button>
 ) : (
 <button
 ref={triggerRef}
 onClick={toggle}
 aria-expanded={open}
 aria-haspopup="menu"
 title={tooltip ?? undefined}
 className="w-full flex items-center gap-3 rounded-2xl p-2 hover:surface-tint-muted-hover transition-colors cursor-pointer"
 >
 <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-[#fff] shrink-0 overflow-hidden ring-2 ring-white/10 shadow-sm">
 {/* Iniziale sotto la foto: resta visibile se l'immagine non carica. */}
 {initial}
 {avatarUrl && (
 <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover rounded-full" />
 )}
 </div>
 <div className="min-w-0 flex-1 text-start">
 <p className="truncate text-xs font-bold text-[var(--ink)] leading-tight">
 {displayName}
 </p>
 <p className="truncate text-[11px] text-[var(--ink-muted)] leading-tight">
 {email || "..."}
 </p>
 </div>
 </button>
 )}

 {/* Portale del menù popup */}
 {open &&
 createPortal(
 <>
 {/* Backdrop click-away */}
 <button
 type="button"
 aria-label={dict.chat.close}
 tabIndex={-1}
 onClick={close}
 className="fixed inset-0 z-header cursor-default overlay-ghost backdrop-blur-[1px]"
 />

 <div
 role="menu"
 style={
 position === "bottom-left" && isDesktop && sidebarWidth
 ? { insetInlineStart: sidebarWidth + 12 }
 : undefined
 }
 className={`menu-panel fixed z-modal w-72 overflow-y-auto overscroll-contain p-1.5 text-[var(--ink)] ${
 position === "top-right"
 ? "top-16 right-4 max-h-[calc(100dvh-5rem)] max-sm:left-4 max-sm:right-4 max-sm:w-auto"
 : "left-[268px] bottom-4 max-h-[calc(100dvh-2rem)] max-lg:max-h-[calc(100dvh-7rem)] max-lg:left-4 max-lg:right-4 max-lg:w-auto max-lg:bottom-24"
 }`}
 >
 <Link href="/account" role="menuitem" onClick={close} className="menu-row py-2">
 <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-sm font-bold text-[#fff]">
 {/* Iniziale sotto la foto: resta visibile se l'immagine non carica. */}
 {initial}
 {avatarUrl && <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover" />}
 </span>
 <span className="min-w-0 flex-1">
 <span className="block truncate font-semibold">{displayName}</span>
 <span className="block truncate text-xs font-normal text-[var(--ink-muted)]">{email || "..."}</span>
 </span>
 </Link>

 <div className="flex items-center justify-between gap-3 px-2.5 pb-1 pt-1.5">
 <Link
 href="/dashboard/costs"
 role="menuitem"
 onClick={close}
 className="text-[13px] tabular-nums text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline"
 >
 {credits === "unlimited"
 ? usageCopy.unlimited
 : usageCopy.left.replace("{count}", credits === null ? "–" : credits.toLocaleString(locale))}
 </Link>
 <button
 type="button"
 role="menuitem"
 onClick={() => {
 close();
 setPricingOpen(true);
 }}
 className="shrink-0 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-[#fff] transition-colors hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
 >
 {dict.accountMenu.changePlan}
 </button>
 </div>

 <div className="menu-line" />

 {onOpenSettings ? (
 <button
 type="button"
 role="menuitem"
 onClick={() => {
 close();
 onOpenSettings();
 }}
 className="menu-row"
 >
 <Settings />
 <span className="flex-1 truncate">{dict.accountMenu.settings}</span>
 </button>
 ) : (
 <Link href="/settings" role="menuitem" onClick={close} className="menu-row">
 <Settings />
 <span className="flex-1 truncate">{dict.accountMenu.settings}</span>
 </Link>
 )}

 <button
 type="button"
 role="menuitem"
 aria-expanded={langOpen}
 onClick={() => setLangOpen((v) => !v)}
 className="menu-row"
 >
 <Globe />
 <span className="flex-1 truncate">{dict.accountMenu.language}</span>
 <span className="menu-mark">{LOCALE_LABELS[locale].long}</span>
 <ChevronRight
 className={`menu-mark -ms-2 transition-transform motion-reduce:transition-none ${langOpen ? "rotate-90" : ""}`}
 />
 </button>
 {langOpen &&
 LOCALES.map((code) => (
 <button
 key={code}
 type="button"
 role="menuitemradio"
 aria-checked={locale === code}
 onClick={() => {
 setLocale(code);
 setLangOpen(false);
 }}
 className="menu-row ps-10"
 >
 <span className="flex-1 truncate">{LOCALE_LABELS[code].long}</span>
 {locale === code && <Check className="menu-mark text-brand-500" />}
 </button>
 ))}

 {/* Aspetto: "Sistema" (vecchia scelta) mostra il tema in uso. */}
 <div className="flex items-center gap-3 py-1 pe-1.5 ps-2.5">
 <Palette size={18} className="text-[var(--ink-muted)]" />
 <span className="flex-1 truncate text-sm font-medium">{dict.chat.settingsAppearance}</span>
 <span
 role="radiogroup"
 aria-label={dict.chat.settingsAppearance}
 className="flex gap-0.5 rounded-full surface-tint-soft p-0.5"
 >
 {([
 { value: "light", label: dict.chat.settingsLight, Icon: Sun },
 { value: "dark", label: dict.chat.settingsDark, Icon: Moon },
 ] as const).map(({ value, label, Icon }) => {
 const selected = (theme === "system" ? resolvedTheme : theme) === value;
 return (
 <button
 key={value}
 type="button"
 role="radio"
 aria-checked={selected}
 aria-label={label}
 title={label}
 onClick={() => setTheme(value)}
 className={`touch-target flex h-7 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-brand-500 ${
 selected
 ? "bg-[var(--card)] text-[var(--ink)] shadow-sm [--icon-fill:var(--icon-lit)]"
 : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
 }`}
 >
 <Icon size={16} />
 </button>
 );
 })}
 </span>
 </div>

 <Link href="/help" role="menuitem" onClick={close} className="menu-row">
 <CircleHelp />
 <span className="flex-1 truncate">{dict.accountMenu.support}</span>
 </Link>

 <div className="menu-line" />

 <button
 type="button"
 role="menuitem"
 onClick={async () => {
 close();
 try {
 await createClient().auth.signOut();
 } catch {}
 // Il tema torna chiaro da solo: ci pensa ThemeProvider quando la sessione finisce.
 try {
 localStorage.removeItem("agentcloud_bg_style");
 } catch {}
 window.location.replace("/login");
 }}
 className="menu-row"
 >
 <LogOut />
 <span className="flex-1 truncate">{dict.accountMenu.signOut}</span>
 </button>
 </div>
 </>,
 document.body,
 )}

 {/* Popup prezzi: fuori dal menu, così resta aperto quando il menu si chiude */}
 <PricingDialog
 open={pricingOpen}
 onClose={() => {
 setPricingOpen(false);
 // Il bottone che ha aperto il popup vive nel menu, che a questo punto
 // è smontato: il focus torna sul trigger del menu account, non sul body.
 requestAnimationFrame(() => triggerRef.current?.focus());
 }}
 />
 </>
 );
}
