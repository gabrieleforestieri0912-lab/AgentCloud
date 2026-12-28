"use client";

/**
 * Avanti e indietro per l'app desktop, dove non c'è la barra del browser.
 * Il CSS le mostra solo dentro il programma (`data-desktop-app` su <html>).
 */
import { useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { fillLocales } from "@/lib/i18n/fallback";

const COPY = fillLocales<{ back: string; forward: string }>({
  it: { back: "Indietro", forward: "Avanti" },
  en: { back: "Back", forward: "Forward" },
  es: { back: "Atrás", forward: "Adelante" },
  fr: { back: "Précédent", forward: "Suivant" },
  de: { back: "Zurück", forward: "Vorwärts" },
  zh: { back: "后退", forward: "前进" },
  ja: { back: "戻る", forward: "進む" },
  ru: { back: "Назад", forward: "Вперёд" },
  fi: { back: "Takaisin", forward: "Eteenpäin" },
  ro: { back: "Înapoi", forward: "Înainte" },
  hu: { back: "Vissza", forward: "Előre" },
  ar: { back: "رجوع", forward: "تقدم" },
  sk: { back: "Späť", forward: "Dopredu" },
  pl: { back: "Wstecz", forward: "Dalej" },
  el: { back: "Πίσω", forward: "Εμπρός" },
});

/** Navigation API: c'è in Electron (Chromium), non in tutti i browser. */
type NavigationApi = EventTarget & { canGoBack: boolean; canGoForward: boolean };
const navigationApi = () => (window as unknown as { navigation?: NavigationApi }).navigation;

function subscribe(onChange: () => void): () => void {
  const nav = navigationApi();
  nav?.addEventListener("currententrychange", onChange);
  return () => nav?.removeEventListener("currententrychange", onChange);
}

const BUTTON =
  "flex h-7 w-7 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors enabled:hover:surface-tint-soft-hover enabled:hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-35";

export default function DesktopNavButtons() {
  const { locale } = useLanguage();
  const copy = COPY[locale];
  const canGoBack = useSyncExternalStore(subscribe, () => navigationApi()?.canGoBack ?? false, () => false);
  const canGoForward = useSyncExternalStore(subscribe, () => navigationApi()?.canGoForward ?? false, () => false);
  return (
    <div className="hidden shrink-0 items-center [html[data-desktop-app]_&]:flex">
      <button type="button" onClick={() => window.history.back()} disabled={!canGoBack} aria-label={copy.back} title={copy.back} className={BUTTON}>
        <ChevronLeft size={18} className="rtl:rotate-180" />
      </button>
      <button type="button" onClick={() => window.history.forward()} disabled={!canGoForward} aria-label={copy.forward} title={copy.forward} className={BUTTON}>
        <ChevronRight size={18} className="rtl:rotate-180" />
      </button>
    </div>
  );
}
