import { getLocale } from "@/lib/i18n/locale";

/**
 * Scheletro mostrato subito al click tra le sezioni della dashboard, mentre il
 * server prepara la pagina. La cornice (sidebar e header) resta quella del
 * layout; qui c'è solo la forma del contenuto: titolo e pannelli.
 * Con questo confine Next precarica le pagine fino a qui, quindi il cambio
 * di sezione risponde immediatamente.
 */

const LABEL: Record<string, string> = {
  it: "Caricamento…",
  en: "Loading…",
  es: "Cargando…",
  de: "Wird geladen…",
  fr: "Chargement…",
  zh: "加载中…",
  ja: "読み込み中…",
  ru: "Загрузка…",
  fi: "Ladataan…",
  ro: "Se încarcă…",
  hu: "Betöltés…",
  ar: "جارٍ التحميل…",
  sk: "Načítava sa…",
  pl: "Wczytywanie…",
  el: "Φόρτωση…",
};

const block = "rounded-lg surface-tint animate-pulse motion-reduce:animate-none";

export default async function DashboardLoading() {
  const locale = await getLocale();
  return (
    <section
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="px-4 pb-16 pt-8 sm:px-6 lg:px-8"
    >
      <span className="sr-only">{LABEL[locale] ?? LABEL.en}</span>
      <div aria-hidden className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
        <div className={`${block} h-9 w-56`} />
        <div className={`${block} mt-3 h-4 w-80 max-w-full`} />
        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className={`${block} h-56`} />
          <div className="grid gap-4">
            <div className={`${block} h-24`} />
            <div className={`${block} h-28`} />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <div className={`${block} h-20`} />
          <div className={`${block} h-20`} />
          <div className={`${block} h-20`} />
        </div>
      </div>
    </section>
  );
}
