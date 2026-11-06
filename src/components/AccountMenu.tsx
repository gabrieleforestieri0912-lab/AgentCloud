"use client";

/**
 * Menu account della sidebar (chat e dashboard).
 *
 * Riproduce fedelmente la struttura del design richiesto:
 *   - Intestazione utente con avatar (cerchio arancio / foto), nome, email e freccia
 *   - Box "Crediti disponibili" con numero in evidenza e tasto "⚡ Fai l'upgrade"
 *   - Impostazioni (icona ingranaggio)
 *   - Lingua (icona globo con lingua attiva e freccia)
 *   - Aspetto: toggle [Sole | Luna | Monitor] + anteprime schede [Semplice | Nuvole]
 *   - Aiuto (icona punto di domanda con link a /help)
 *   - Esci (icona logout)
 *
 * Nota: la voce "Scrivi a Ted" è stata rimossa come richiesto dall'utente.
 */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronRight,
  CircleHelp,
  Globe,
  LogOut,
  Monitor,
  Moon,
  Settings,
  Sun,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/constants";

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
  const [credits, setCredits] = useState<number>(50);
  const { dict, locale, setLocale } = useLanguage();
  const { theme, setTheme } = useTheme();

  // Background style: "nuvole" (default) o "semplice"
  const [bgStyle, setBgStyle] = useState<"nuvole" | "semplice">(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("agentcloud_bg_style");
      if (stored === "semplice" || stored === "nuvole") return stored;
    }
    return "nuvole";
  });

  const changeBgStyle = (style: "nuvole" | "semplice") => {
    setBgStyle(style);
    if (typeof window !== "undefined") {
      localStorage.setItem("agentcloud_bg_style", style);
      window.dispatchEvent(new Event("agentcloud_bg_style_change"));
    }
  };

  // Caricamento crediti utente (se disponibili dall'API)
  useEffect(() => {
    fetch("/api/user/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.tokenLimit === "number" && typeof data.tokensUsed === "number") {
          const remaining = Math.max(0, Math.round((data.tokenLimit - data.tokensUsed) / 1000));
          if (remaining > 0) setCredits(remaining);
        }
      })
      .catch(() => {});
  }, []);

  const open = openProp ?? internalOpen;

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
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-neutral-200 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer";
  const iconBase = "shrink-0 text-neutral-400";

  return (
    <>
      {/* Bottone di attivazione nella sidebar o nell'header */}
      {compactAvatar ? (
        <button
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          title={tooltip ?? displayName}
          className="touch-target flex h-8 w-8 items-center justify-center rounded-full bg-[#c2611a] text-xs font-bold text-white shrink-0 overflow-hidden ring-2 ring-black/5 hover:ring-brand-500/50 shadow-sm transition-all cursor-pointer"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
            />
          ) : (
            initial
          )}
        </button>
      ) : (
        <button
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          title={tooltip ?? undefined}
          className="w-full flex items-center gap-3 rounded-2xl p-2 hover:bg-white/[0.06] transition-all cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c2611a] text-sm font-bold text-white shrink-0 overflow-hidden ring-2 ring-white/10 shadow-sm">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
              />
            ) : (
              initial
            )}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-xs font-bold text-white leading-tight">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-neutral-400 leading-tight">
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
              className="fixed inset-0 z-40 cursor-default bg-black/20 backdrop-blur-[1px]"
            />

            <div
              role="menu"
              style={
                position === "bottom-left" && isDesktop && sidebarWidth
                  ? { left: sidebarWidth + 12 }
                  : undefined
              }
              className={`fixed z-50 w-[310px] overflow-hidden rounded-3xl border border-white/10 bg-[#161922] p-4 text-white shadow-2xl shadow-black/80 animate-scaleUp ${
                position === "top-right"
                  ? "top-16 right-4 max-sm:left-4 max-sm:right-4 max-sm:w-auto"
                  : "left-[268px] bottom-4 max-lg:left-4 max-lg:right-4 max-lg:w-auto max-lg:bottom-24"
              }`}
            >
              {/* Intestazione Utente */}
              <Link
                href="/account"
                onClick={close}
                className="flex items-center justify-between p-1 rounded-xl hover:bg-white/[0.05] transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c2611a] text-base font-bold text-white shrink-0 shadow-sm">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover rounded-full"
                        onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                      />
                    ) : (
                      initial
                    )}
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="truncate text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-neutral-400">
                      {email || "..."}
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-neutral-500 group-hover:text-white transition-colors shrink-0" />
              </Link>

              {/* Box Crediti Disponibili */}
              <div className="mt-3.5 mb-2 rounded-2xl border border-white/[0.08] bg-[#1d222e] p-3.5">
                <span className="block text-xs font-medium text-neutral-400">
                  Crediti disponibili
                </span>
                <span className="block text-3xl font-bold text-white my-1 tracking-tight">
                  {credits}
                </span>
                <Link
                  href="/#pricing"
                  onClick={close}
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2870ed] hover:bg-[#3b82f6] text-white font-bold py-2.5 px-4 text-sm shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Zap size={16} className="fill-white" />
                  <span>Fai l&apos;upgrade</span>
                </Link>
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
                  <span className="text-xs text-neutral-400 flex items-center gap-1 font-normal">
                    {LOCALE_LABELS[locale]?.long || "Italiano"}
                    <ChevronRight
                      size={15}
                      className={`transition-transform ${langOpen ? "rotate-90 text-white" : ""}`}
                    />
                  </span>
                </button>

                {langOpen && (
                  <div className="my-1.5 ml-8 border-l border-white/[0.08] pl-2 space-y-1">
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
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                            isActive
                              ? "bg-brand-500/15 text-brand-300"
                              : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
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
                      <span className="text-sm font-semibold text-neutral-200">Aspetto</span>
                    </div>

                    {/* Controlli modalità tema (Sole / Luna / Schermo) */}
                    <div className="flex items-center rounded-full bg-[#1e2330] p-1 border border-white/5">
                      <button
                        type="button"
                        onClick={() => setTheme("light")}
                        aria-label="Modalità Chiara"
                        className={`p-1.5 rounded-full transition-all ${
                          theme === "light"
                            ? "bg-white/20 text-white shadow-sm"
                            : "text-neutral-400 hover:text-white"
                        }`}
                        title="Chiaro"
                      >
                        <Sun size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme("dark")}
                        aria-label="Modalità Scura"
                        className={`p-1.5 rounded-full transition-all ${
                          theme === "dark"
                            ? "bg-white/20 text-white shadow-sm"
                            : "text-neutral-400 hover:text-white"
                        }`}
                        title="Scuro"
                      >
                        <Moon size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme("system")}
                        aria-label="Modalità Sistema"
                        className={`p-1.5 rounded-full transition-all ${
                          theme === "system"
                            ? "bg-white/20 text-white shadow-sm"
                            : "text-neutral-400 hover:text-white"
                        }`}
                        title="Sistema"
                      >
                        <Monitor size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Schede anteprima Sfondo: Semplice vs Nuvole */}
                  <div className="grid grid-cols-2 gap-2.5 px-1 pt-2">
                    {/* Opzione Semplice */}
                    <button
                      type="button"
                      onClick={() => changeBgStyle("semplice")}
                      className="group flex flex-col items-center gap-1.5 cursor-pointer text-left"
                    >
                      <div
                        className={`relative w-full h-16 rounded-xl border p-2 flex items-center justify-center gap-1.5 bg-[#181a20] transition-all overflow-hidden ${
                          bgStyle === "semplice"
                            ? "border-blue-500 ring-2 ring-blue-500/40"
                            : "border-white/10 hover:border-white/25"
                        }`}
                      >
                        <div className="w-5 h-11 rounded-md bg-[#252834]" />
                        <div className="w-12 h-11 rounded-md bg-[#252834]" />
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          bgStyle === "semplice" ? "text-white" : "text-neutral-400"
                        }`}
                      >
                        Semplice
                      </span>
                    </button>

                    {/* Opzione Nuvole */}
                    <button
                      type="button"
                      onClick={() => changeBgStyle("nuvole")}
                      className="group flex flex-col items-center gap-1.5 cursor-pointer text-left"
                    >
                      <div
                        className={`relative w-full h-16 rounded-xl border p-2 flex items-center justify-center gap-1.5 bg-gradient-to-br from-[#1a2b48] to-[#121c2e] transition-all overflow-hidden ${
                          bgStyle === "nuvole"
                            ? "border-blue-500 ring-2 ring-blue-500/40"
                            : "border-white/10 hover:border-white/25"
                        }`}
                      >
                        {/* Effetto nuvole soffuse in miniatura */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_70%)] pointer-events-none" />
                        <div className="w-5 h-11 rounded-md bg-white/15 backdrop-blur-[2px] border border-white/10" />
                        <div className="w-12 h-11 rounded-md bg-white/15 backdrop-blur-[2px] border border-white/10" />
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          bgStyle === "nuvole" ? "text-white" : "text-neutral-400"
                        }`}
                      >
                        Nuvole
                      </span>
                    </button>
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
                  <ChevronRight size={16} className="text-neutral-500" />
                </Link>

                {/* Divisore */}
                <div className="my-1.5 h-px bg-white/[0.08]" />

                {/* Esci */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    close();
                    try {
                      await createClient().auth.signOut();
                    } catch {}
                    try {
                      localStorage.removeItem("agentcloud_theme");
                      localStorage.removeItem("agentcloud_bg_style");
                    } catch {}
                    window.location.replace("/login");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14px] font-semibold text-neutral-300 transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                >
                  <LogOut size={18} className="text-neutral-400 hover:text-red-300" aria-hidden />
                  <span className="flex-1 truncate">Esci</span>
                </button>
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
