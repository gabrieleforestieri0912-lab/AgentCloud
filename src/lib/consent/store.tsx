"use client";

/**
 * Store del consenso (Context: nel progetto non c'è Zustand e non
 * introduciamo una dipendenza per uno stato di una decina di righe).
 *
 * Ogni azione persiste il cookie (`storage.ts`) ed emette
 * `consentchange` su `window`, così `gate.tsx` può caricare/rimuovere
 * gli script di terze parti senza dipendere dal React tree.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CONSENT_CHANGE_EVENT, CONSENT_VERSION } from "./config";
import { clearConsent, readConsent, writeConsent } from "./storage";
import type { ConsentCategories, ConsentState } from "./types";

interface ConsentContextValue {
  /** Stato corrente; `null` finché non c'è un consenso valido registrato. */
  consent: ConsentState | null;
  /** `true` se esiste un consenso valido (accettato o rifiutato). */
  hasDecision: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (categories: Partial<ConsentCategories>) => void;
  /** Revoca tutto: cancella il cookie e torna a "nessuna decisione". */
  reset: () => void;
  hasConsent: (category: keyof ConsentCategories) => boolean;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

const ALL_CATEGORIES: ConsentCategories = {
  necessary: true,
  preferences: true,
  analytics: true,
  marketing: true,
};

function buildState(categories: ConsentCategories): ConsentState {
  return {
    version: CONSENT_VERSION,
    timestamp: Date.now(),
    categories: { ...categories, necessary: true },
  };
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  // `null` anche lato client al primo render: il cookie si legge in un
  // effect, così server e client coincidono (niente hydration mismatch).
  const [consent, setConsent] = useState<ConsentState | null>(null);

  useEffect(() => {
    setConsent(readConsent());
  }, []);

  const commit = useCallback((next: ConsentState | null) => {
    setConsent(next);
    if (next) writeConsent(next);
    else clearConsent();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(CONSENT_CHANGE_EVENT, { detail: next }),
      );
    }
  }, []);

  const acceptAll = useCallback(
    () => commit(buildState(ALL_CATEGORIES)),
    [commit],
  );

  const rejectAll = useCallback(
    () =>
      commit(
        buildState({
          necessary: true,
          preferences: false,
          analytics: false,
          marketing: false,
        }),
      ),
    [commit],
  );

  const savePreferences = useCallback(
    (categories: Partial<ConsentCategories>) =>
      commit(
        buildState({
          ...ALL_CATEGORIES,
          ...categories,
          necessary: true,
        }),
      ),
    [commit],
  );

  const reset = useCallback(() => commit(null), [commit]);

  const hasConsent = useCallback(
    (category: keyof ConsentCategories) =>
      category === "necessary" || consent?.categories[category] === true,
    [consent],
  );

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      hasDecision: consent !== null,
      acceptAll,
      rejectAll,
      savePreferences,
      reset,
      hasConsent,
    }),
    [consent, acceptAll, rejectAll, savePreferences, reset, hasConsent],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
    </ConsentContext.Provider>
  );
}

/** Hook del consenso; va usato solo dentro componenti client. */
export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent richiede <ConsentProvider> nell'albero");
  }
  return ctx;
}
