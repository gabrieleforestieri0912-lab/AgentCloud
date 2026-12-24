"use client";

/**
 * Menu account della sidebar (chat e dashboard).
 *
 * Riproduce fedelmente la struttura del design richiesto:
 * - Intestazione utente con avatar (cerchio arancio / foto), nome, email e freccia
 * - Box "Crediti disponibili" con numero in evidenza e tasto "Fai l'upgrade"
 * - Impostazioni (icona ingranaggio)
 * - Lingua (icona globo con lingua attiva e freccia)
 * - Aspetto: due anteprime, tema Chiaro o Scuro (vale su tutto il sito)
 * - Aiuto (icona punto di domanda con link a /help)
 * - Esci (icona logout)
 *
 * Nota: la voce "Scrivi a Ted" è stata rimossa come richiesto dall'utente.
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
 Sun,
 Zap,
} from "lucide-react";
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

 const itemBase =
 "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-[var(--ink-emphasis)] transition-colors hover:surface-white-faint hover:text-white cursor-pointer";
 const iconBase = "shrink-0 text-neutral-400";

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
 className="touch-target relative flex h-8 w-8 items-center justify-center rounded-full bg-[#c2611a] text-xs font-bold text-[#fff] shrink-0 overflow-hidden ring-2 ring-black/5 hover:ring-brand-500/50 shadow-sm transition-colors cursor-pointer"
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
 <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#c2611a] text-sm font-bold text-[#fff] shrink-0 overflow-hidden ring-2 ring-white/10 shadow-sm">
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
 className={`menu-panel fixed z-modal w-[310px] overflow-y-auto overscroll-contain p-4 text-[var(--ink)] ${
 position === "top-right"
 ? "top-16 right-4 max-h-[calc(100dvh-5rem)] max-sm:left-4 max-sm:right-4 max-sm:w-auto"
 : "left-[268px] bottom-4 max-h-[calc(100dvh-2rem)] max-lg:max-h-[calc(100dvh-7rem)] max-lg:left-4 max-lg:right-4 max-lg:w-auto max-lg:bottom-24"
 }`}
 >
 {/* Intestazione Utente */}
 <Link
 href="/account"
 onClick={close}
 className="flex items-center justify-between p-1 rounded-xl hover:surface-tint-hair-hover transition-colors group cursor-pointer"
 >
 <div className="flex items-center gap-3 min-w-0">
 <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#c2611a] text-base font-bold text-[#fff] shrink-0 shadow-sm">
 {/* Iniziale sotto la foto: resta visibile se l'immagine non carica. */}
 {initial}
 {avatarUrl && (
 <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover rounded-full" />
 )}
 </div>
 <div className="min-w-0 text-start">
 <p className="truncate text-sm font-bold text-[var(--ink)] group-hover:text-brand-300 transition-colors">
 {displayName}
 </p>
 <p className="truncate text-xs text-[var(--ink-muted)]">
 {email || "..."}
 </p>
 </div>
 </div>
 <ChevronRight size={18} className="text-[var(--ink-faint)] group-hover:text-[var(--ink)] transition-colors shrink-0" />
 </Link>

 {/* Box Crediti Disponibili */}
 <div className="mt-3.5 mb-2 rounded-2xl border border-line surface-tint p-3.5">
 <span className="block text-xs font-medium text-[var(--ink-muted)]">
 Crediti disponibili
 </span>
 <span className={`block font-bold text-[var(--ink)] my-1 tracking-tight ${credits === "unlimited" ? "text-lg" : "text-3xl"}`}>
 {credits === "unlimited" ? usageMeterCopy(locale).unlimited : (credits ?? "–")}
 </span>
 <button
 type="button"
 onClick={() => {
 close();
 setPricingOpen(true);
 }}
 className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary-700 hover:bg-secondary-900 text-[var(--ink)] font-bold py-2.5 px-4 text-sm shadow-md shadow-secondary-950/40 active:scale-[0.98] transition-colors cursor-pointer"
 >
 <Zap size={16} className="fill-white" />
 <span>Fai l&apos;upgrade</span>
 </button>
 </div>

 {/* Voci Menu */}
 <div className="space-y-0.5 pt-1">
 {/* Impostazioni */}
 {onOpenSettings ? (
 <button
 type="button"
 role="menuitem"
 onClick={() => {
 close();
 onOpenSettings();
 }}
 className={itemBase}
 >
 <Settings size={18} className={iconBase} aria-hidden />
 <span className="flex-1 truncate">Impostazioni</span>
 </button>
 ) : (
 <Link
 href="/settings"
 role="menuitem"
 onClick={close}
 className={itemBase}
 >
 <Settings size={18} className={iconBase} aria-hidden />
 <span className="flex-1 truncate">Impostazioni</span>
 </Link>
 )}

 {/* Lingua */}
 <button
 type="button"
 role="menuitem"
 aria-expanded={langOpen}
 onClick={() => setLangOpen((v) => !v)}
 className={itemBase}
 >
 <Globe size={18} className={iconBase} aria-hidden />
 <span className="flex-1 truncate">Lingua</span>
 <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1 font-normal">
 {LOCALE_LABELS[locale]?.long || "Italiano"}
 <ChevronRight
 size={15}
 className={`transition-transform ${langOpen ? "rotate-90 text-[var(--ink)]" : ""}`}
 />
 </span>
 </button>

 {langOpen && (
 <div className="my-1.5 ms-8 border-s border-line ps-2 space-y-1">
 {LOCALES.map((code) => {
 const isActive = locale === code;
 return (
 <button
 key={code}
 type="button"
 role="menuitemradio"
 aria-checked={isActive}
 onClick={() => {
 setLocale(code);
 setLangOpen(false);
 }}
 className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs font-semibold transition-colors ${
 isActive
 ? "bg-brand-500/15 text-brand-300"
 : "text-neutral-400 hover:surface-tint-hair-hover hover:text-white"
 }`}
 >
 <span className="truncate">{LOCALE_LABELS[code].long}</span>
 {isActive && <Check size={13} className="text-brand-300" />}
 </button>
 );
 })}
 </div>
 )}

 {/* Sezione Aspetto */}
 <div className="pt-1.5 pb-2">
 <div className="flex items-center justify-between px-3 py-1">
 <div className="flex items-center gap-3">
 <Sun size={18} className={iconBase} />
 <span className="text-sm font-semibold text-[var(--ink-emphasis)]">Aspetto</span>
 </div>
 </div>

 {/* Anteprime tema: Chiaro / Scuro. "Sistema" (vecchia scelta) mostra il tema in uso. */}
 <div className="grid grid-cols-2 gap-2.5 px-1 pt-2" role="radiogroup" aria-label="Aspetto">
 {([
 { value: "light", label: dict.chat.settingsLight, face: "bg-[#eef0f5]", panel: "bg-[#ffffff] border border-[#dde1ea]" },
 { value: "dark", label: dict.chat.settingsDark, face: "bg-[#0b0d13]", panel: "bg-[#1c2030] border border-[#262b3b]" },
 ] as const).map((option) => {
 const selected = (theme === "system" ? resolvedTheme : theme) === option.value;
 return (
 <button
 key={option.value}
 type="button"
 role="radio"
 aria-checked={selected}
 onClick={() => setTheme(option.value)}
 className="group flex flex-col items-center gap-1.5 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70"
 >
 <span
 className={`flex h-16 w-full items-center justify-center gap-1.5 rounded-xl border p-2 transition-colors ${option.face} ${
 selected ? "border-brand-500 ring-2 ring-brand-500/40" : "border-line hover:border-line-strong-hover"
 }`}
 >
 <span className={`h-11 w-5 rounded-md ${option.panel}`} />
 <span className={`h-11 w-12 rounded-md ${option.panel}`} />
 </span>
 <span className={`text-xs font-semibold ${selected ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
 {option.label}
 </span>
 </button>
 );
 })}
 </div>
 </div>

 {/* Aiuto */}
 <Link
 href="/help"
 role="menuitem"
 onClick={close}
 className={itemBase}
 >
 <CircleHelp size={18} className={iconBase} aria-hidden />
 <span className="flex-1 truncate">Aiuto</span>
 <ChevronRight size={16} className="text-[var(--ink-faint)]" />
 </Link>

 {/* Divisore */}
 <div className="my-1.5 h-px surface-tint-muted" />

 {/* Esci */}
 <button
 type="button"
 role="menuitem"
 onClick={async () => {
 close();
 try {
 await createClient().auth.signOut();
 } catch {}
 // Il tema scelto resta anche dopo l'uscita: vale su tutto il sito.
 try {
 localStorage.removeItem("agentcloud_bg_style");
 } catch {}
 window.location.replace("/login");
 }}
 className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-[14px] font-semibold text-[var(--ink-quiet)] transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
 >
 <LogOut size={18} className="text-[var(--ink-muted)] hover:text-red-300" aria-hidden />
 <span className="flex-1 truncate">Esci</span>
 </button>
 </div>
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
