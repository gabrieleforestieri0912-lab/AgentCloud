"use client";

/**
 * Banner cookie (basso a destra) + pannello "Personalizza".
 *
 * - Non modale: la pagina resta usabile, il banner non sposta il layout
 *   (posizione fissa → CLS 0).
 * - Chiudere con X o ESC senza aver mai scelto = solo cookie necessari
 *   (mai un'accettazione implicita). Con un consenso già registrato la
 *   chiusura non lo modifica: per cambiare serve "Salva preferenze".
 * - Solo categorie con cookie/script reali (ACTIVE_CATEGORIES): finché
 *   non esiste uno script analytics/marketing la voce non compare.
 * - Testi in italiano (tabella fallback: UI in italiano, struttura pronta
 *   per i18n); i link del footer usano il dizionario come il resto.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ACTIVE_CATEGORIES,
  COOKIE_INVENTORY,
  CONSENT_MANAGE_EVENT,
} from "@/lib/consent/config";
import { useConsent } from "@/lib/consent/store";
import type { ConsentCategories, ConsentCategory } from "@/lib/consent/types";

const CATEGORY_LABELS: Record<ConsentCategory, string> = {
  necessary: "Necessari",
  preferences: "Preferenze",
  analytics: "Analitici",
  marketing: "Marketing",
};

const CATEGORY_DESCRIPTIONS: Record<ConsentCategory, string> = {
  necessary:
    "Sempre attivi: sessione, sicurezza, quota demo e flussi di accesso. Senza non il sito funziona.",
  preferences:
    "Ricordano scelte come la lingua e il metodo di accesso usato per ultimo.",
  analytics:
    "Misurano in forma anonima come viene usato il sito, per migliorarlo.",
  marketing: "Usati per mostrarti contenuti pertinenti su AgentCloud.",
};

/** Categorie visibili nell'UI: necessari + quelle con contenuto reale. */
const VISIBLE_CATEGORIES: ConsentCategory[] = [
  "necessary",
  ...ACTIVE_CATEGORIES,
];

function defaultDraft(): ConsentCategories {
  return {
    necessary: true,
    preferences: false,
    analytics: false,
    marketing: false,
  };
}

export default function CookieConsent() {
  const {
    hydrated,
    hasDecision,
    consent,
    acceptAll,
    rejectAll,
    savePreferences,
  } = useConsent();
  // `open` è derivato, non impostato in un effect: banner automatico solo
  // dopo l'idratazione e solo senza consenso valido (chi ha già scelto non
  // rivede il popup), più l'apertura esplicita da "Gestisci cookie".
  const [manageOpen, setManageOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draft, setDraft] = useState<ConsentCategories>(defaultDraft);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;

  const open = manageOpen || (hydrated && !hasDecision);

  // "Gestisci cookie" nel footer: riapre il pannello con le scelte correnti.
  useEffect(() => {
    const onManage = () => {
      setDraft(
        consent?.categories ?? { ...defaultDraft(), necessary: true },
      );
      setCustomizing(true);
      setManageOpen(true);
      // Il banner non è modale: il focus va sul pannello solo quando
      // l'utente lo ha aperto esplicitamente, non al primo caricamento.
      requestAnimationFrame(() => panelRef.current?.focus());
    };
    window.addEventListener(CONSENT_MANAGE_EVENT, onManage);
    return () => window.removeEventListener(CONSENT_MANAGE_EVENT, onManage);
  }, [consent]);

  const closeAfterDecision = useCallback(() => {
    setManageOpen(false);
    setCustomizing(false);
  }, []);

  // ESC: con un consenso già registrato chiude senza toccarlo; senza,
  // registra "solo necessari" come da specifica.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (hasDecision) closeAfterDecision();
      else {
        rejectAll();
        closeAfterDecision();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hasDecision, rejectAll, closeAfterDecision]);

  const dismiss = useCallback(() => {
    // X sul banner senza consenso = solo necessari (mai accettazione).
    if (!hasDecision) rejectAll();
    closeAfterDecision();
  }, [hasDecision, rejectAll, closeAfterDecision]);

  const toggleDraft = (category: ConsentCategory) => {
    setDraft((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  if (!hydrated) return null;

  const animate = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
          tabIndex={-1}
          className={
            "fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto " +
            "rounded-t-2xl border border-line p-5 shadow-2xl " +
            "pb-[calc(1.25rem+env(safe-area-inset-bottom))] " +
            "sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[380px] " +
            "sm:rounded-2xl sm:pb-5 " +
            // Classe progetto: nel tema chiaro il token "surface-raised"
            // e un gradiente, che la scorciatoia bg-color ignorerebbe,
            "surface-raised text-[var(--ink)] " +
            "focus:outline-none"
          }
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          {...animate}
        >
          {/* Chiudi: solo necessari, mai accettazione */}
          <button
            type="button"
            onClick={dismiss}
            aria-label="Chiudi e usa solo cookie necessari"
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover-chip)] hover:text-[var(--ink)]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d="M1 1l12 12M13 1L1 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <h2
            id="cookie-consent-title"
            className="pr-8 text-base font-bold tracking-tight"
          >
            Cookie e privacy
          </h2>
          <p
            id="cookie-consent-desc"
            className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]"
          >
            Usiamo cookie tecnici necessari al funzionamento del sito.
            <br />
            Solo con il tuo consenso ricordiamo le preferenze e misuriamo
            l&apos;uso del sito.
          </p>
          <p className="mt-2 flex gap-3 text-sm">
            <Link
              href="/cookie-policy"
              className="font-semibold underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Cookie Policy
            </Link>
            <Link
              href="/privacy"
              className="font-semibold underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Privacy Policy
            </Link>
          </p>

          {customizing && (
            <div className="mt-4 space-y-4 border-t border-line pt-4">
              {VISIBLE_CATEGORIES.map((category) => {
                const locked = category === "necessary";
                const cookies = COOKIE_INVENTORY.filter(
                  (c) => c.category === category,
                );
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold">
                        {CATEGORY_LABELS[category]}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={locked || draft[category]}
                        aria-label={`${CATEGORY_LABELS[category]}: ${locked ? "sempre attivo" : draft[category] ? "attivo" : "non attivo"}`}
                        disabled={locked}
                        onClick={() => toggleDraft(category)}
                        className={
                          "relative h-6 w-11 shrink-0 rounded-full transition-colors " +
                          (locked || draft[category]
                            ? "bg-brand-500"
                            // --chip è solido in entrambi i temi
                            // (--surface-sunken è un gradient nel chiaro).
                            : "bg-[var(--chip)]") +
                          (locked ? " opacity-60" : "")
                        }
                      >
                        <span
                          className={
                            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform " +
                            (draft[category] ? "translate-x-5" : "")
                          }
                        />
                      </button>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {CATEGORY_DESCRIPTIONS[category]}
                    </p>
                    {cookies.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-xs text-[var(--ink-faint)]">
                        {cookies.map((c) => (
                          <li key={c.name}>
                            <code className="font-mono">{c.name}</code> —{" "}
                            {c.duration}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Tre azioni: rifiuta e accetta hanno lo stesso peso visivo,
              personalizza ha le stesse dimensioni. */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                rejectAll();
                closeAfterDecision();
              }}
              className="min-h-11 rounded-full bg-brand-500 px-2 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-brand-400 o3d-button"
            >
              Rifiuta tutti
            </button>
            <button
              type="button"
              onClick={() => setCustomizing((v) => !v)}
              aria-expanded={customizing}
              className="min-h-11 rounded-full border border-line-strong px-2 py-2.5 text-[13px] font-bold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover-chip)]"
            >
              Personalizza
            </button>
            <button
              type="button"
              onClick={() => {
                acceptAll();
                closeAfterDecision();
              }}
              className="min-h-11 rounded-full bg-brand-500 px-2 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-brand-400 o3d-button"
            >
              Accetta tutti
            </button>
          </div>

          {customizing && (
            <button
              type="button"
              onClick={() => {
                savePreferences(draft);
                closeAfterDecision();
              }}
              className="mt-2 min-h-11 w-full rounded-full border border-line-strong px-4 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover-chip)]"
            >
              Salva preferenze
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
