"use client";

/**
 * Selettore lingua del footer (IT/EN/ES/DE/FR).
 *
 * Il trigger è testo semplice: nome della lingua per intero e freccia. La
 * freccia punta verso l'alto quando il menu si apre sopra (in fondo al
 * footer), verso il basso altrove. Nessun bordo, sfondo o pillola: lo stile
 * è quello del testo attorno. Il menu elenca tutte le lingue e chiude al
 * click fuori, con Escape o dopo la scelta.
 */
import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/constants";

export default function LanguageToggle({
  direction = "down",
}: {
  /** Verso in cui apre il menu: `up` serve in fondo al footer, dove aprendosi
   * verso il basso finirebbe fuori viewport. */
  direction?: "down" | "up";
}) {
  const { locale, setLocale, dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const active = LOCALE_LABELS[locale];
  const Chevron = direction === "up" ? ChevronUp : ChevronDown;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t(dict.common.chooseLanguage, { lang: active.long })}
        aria-haspopup="menu"
        aria-expanded={open}
        title={active.long}
        className="touch-target inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-faint)] transition-colors hover:text-[var(--ink)]"
      >
        <span>{active.long}</span>
        <Chevron size={14} aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t(dict.common.chooseLanguage, { lang: active.long })}
          className={`absolute start-0 z-modal max-h-72 min-w-40 overflow-y-auto rounded-xl border border-line surface-raised p-1 shadow-xl ${
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {LOCALES.map((code) => {
            const label = LOCALE_LABELS[code as Locale];
            const isActive = locale === code;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => {
                  setLocale(code as Locale);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? "bg-brand-500 text-white"
                    : "text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-white"
                }`}
              >
                <span>{label.long}</span>
                {isActive && <Check size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
