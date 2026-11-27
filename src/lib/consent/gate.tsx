"use client";

/**
 * Barriera di consenso per gli script di terze parti e per i componenti
 * che dipendono da una categoria.
 *
 * - `<ConsentGate category="analytics">…</ConsentGate>` monta i figli
 *   solo con consenso attivo: alla revoca i figli si smontano e le
 *   cleanup degli effect girano.
 * - `loadScriptOnConsent(src, …)` inietta/rimuove un `<script>` esterno
 *   in base al cookie, anche al di fuori del React tree.
 */

import { type ReactNode } from "react";
import { CONSENT_CHANGE_EVENT } from "./config";
import { readConsent } from "./storage";
import { useConsent } from "./store";
import type { ConsentCategory } from "./types";

export function ConsentGate({
  category,
  children,
}: {
  category: ConsentCategory;
  children: ReactNode;
}) {
  const { hasConsent } = useConsent();
  if (!hasConsent(category)) return null;
  return <>{children}</>;
}

function isAllowed(category: ConsentCategory): boolean {
  if (category === "necessary") return true;
  return readConsent()?.categories[category] === true;
}

function findScript(src: string): HTMLScriptElement | null {
  const nodes = document.querySelectorAll<HTMLScriptElement>(
    "script[data-consent-src]",
  );
  for (const el of nodes) {
    if (el.dataset.consentSrc === src) return el;
  }
  return null;
}

/**
 * Carica uno script esterno solo se la categoria è consentita e lo
 * rimuove alla revoca. Restituisce la funzione di teardown (stacca
 * l'ascoltatore).
 *
 * Nota: rimuovere il tag non annulla gli effetti già prodotti dallo
 * script (es. cookie già scritti da un vendor): gli script caricati qui
 * devono gestire la loro stessa teardown, se ne hanno una.
 */
export function loadScriptOnConsent(
  src: string,
  options: {
    category?: ConsentCategory;
    attrs?: Record<string, string>;
  } = {},
): () => void {
  if (typeof document === "undefined") return () => {};
  const { category = "analytics", attrs = {} } = options;

  const apply = () => {
    const existing = findScript(src);
    if (isAllowed(category)) {
      if (existing) return;
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      el.dataset.consentSrc = src;
      for (const [key, value] of Object.entries(attrs)) {
        el.setAttribute(key, value);
      }
      document.head.appendChild(el);
    } else {
      existing?.remove();
    }
  };

  apply();
  const onChange = () => apply();
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
}
