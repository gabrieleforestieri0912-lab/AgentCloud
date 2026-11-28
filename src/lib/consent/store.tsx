"use client";

/**
 * Store del consenso (Context: nel progetto non c'è Zustand e non
 * introduciamo una dipendenza per uno stato di una decina di righe).
 *
 * Lo stato è derivato con `useSyncExternalStore` dal cookie (record
 * autoritativo) e dall'evento `consentchange`: nessun `setState` dentro
 * un effect, nessun hydration mismatch (lo snapshot lato server è `null`
 * e React lo usa durante l'idratazione).
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CONSENT_CHANGE_EVENT, CONSENT_COOKIE_NAME, CONSENT_VERSION } from "./config";
import { clearConsent, readConsent, writeConsent } from "./storage";
import type { ConsentAction, ConsentCategories, ConsentState } from "./types";

interface ConsentContextValue {
  /** Stato corrente; `null` finché non c'è un consenso valido registrato. */
  consent: ConsentState | null;
  /** `true` se esiste un consenso valido (accettato o rifiutato). */
  hasDecision: boolean;
  /**
   * `true` dopo l'idratazione: prima di questo il popup non deve
   * mostrarsi (altrimenti comparirebbe anche nel HTML del server).
   */
  hydrated: boolean;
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

/** Valore grezzo del solo cookie `ac_consent` (chiave di cache). */
function consentRaw(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`));
  return match ? match.slice(CONSENT_COOKIE_NAME.length + 1) : null;
}

// Cache: `getSnapshot` deve restituire lo stesso riferimento finché il
// cookie non cambia, altrimenti React entra in loop di render.
let lastRaw: string | null | undefined;
let lastState: ConsentState | null = null;

function getSnapshot(): ConsentState | null {
  const raw = consentRaw();
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastState = readConsent();
  }
  return lastState;
}

function getServerSnapshot(): ConsentState | null {
  return null;
}

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
}

/** `true` sul client, `false` sul server e durante l'idratazione. */
const subscribeNothing = () => () => {};
const getClientFlag = () => true;
const getServerFlag = () => false;

/**
 * Log best-effort della decisione su `/api/consent-log`: la prova del
 * consenso è per noi, non per l'utente, quindi un errore di rete non
 * deve mai impedire di registrare la scelta (che resta nel cookie).
 */
function logConsent(action: ConsentAction, state: ConsentState): void {
  if (typeof fetch === "undefined") return;
  void fetch("/api/consent-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      version: state.version,
      categories: state.categories,
    }),
    keepalive: true,
  }).catch(() => {
    // best effort: il consenso è già salvato nel cookie
  });
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeNothing,
    getClientFlag,
    getServerFlag,
  );

  const commit = useCallback((next: ConsentState | null, action?: ConsentAction) => {
    if (next) writeConsent(next);
    else clearConsent();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(CONSENT_CHANGE_EVENT, { detail: next }),
      );
    }
    if (action && next) logConsent(action, next);
  }, []);

  const acceptAll = useCallback(
    () => commit(buildState(ALL_CATEGORIES), "accept_all"),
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
        "reject_all",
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
        "custom",
      ),
    [commit],
  );

  const reset = useCallback(() => {
    // La revoca logga lo stato che viene annullato, prima di cancellarlo.
    if (consent) logConsent("revoke", consent);
    commit(null);
  }, [consent, commit]);

  const hasConsent = useCallback(
    (category: keyof ConsentCategories) =>
      category === "necessary" || consent?.categories[category] === true,
    [consent],
  );

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      hasDecision: consent !== null,
      hydrated,
      acceptAll,
      rejectAll,
      savePreferences,
      reset,
      hasConsent,
    }),
    [consent, hydrated, acceptAll, rejectAll, savePreferences, reset, hasConsent],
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
