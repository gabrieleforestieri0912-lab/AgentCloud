"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Cloudy from "@/components/Cloudy";
import Footer from "@/components/Footer";
import { ArrowUp } from "@/components/icons";
import Link from "@/components/LocaleLink";
import { useLanguage } from "@/components/LanguageProvider";
import Navbar from "@/components/Navbar";
import { fillLocales } from "@/lib/i18n/fallback";
import { landingChatUrl } from "@/lib/landing-chat";

type NotFoundCopy = {
  title: string;
  description: string;
  ask: string;
  home: string;
  agents: string;
  pricing: string;
};

const COPY = fillLocales<NotFoundCopy>({
  it: {
    title: "Questa pagina non esiste",
    description: "Il link è sbagliato o la pagina è stata spostata. Scrivi cosa ti serve e continuiamo in chat.",
    ask: "Cosa stavi cercando?",
    home: "Torna alla home",
    agents: "Catalogo agenti",
    pricing: "Piani e prezzi",
  },
  en: {
    title: "This page doesn't exist",
    description: "The link is wrong or the page has moved. Write what you need and we'll carry on in chat.",
    ask: "What were you looking for?",
    home: "Back to home",
    agents: "Agent catalog",
    pricing: "Plans and pricing",
  },
  es: {
    title: "Esta página no existe",
    description: "El enlace es incorrecto o la página se ha movido. Escribe lo que necesitas y seguimos en el chat.",
    ask: "¿Qué estabas buscando?",
    home: "Volver al inicio",
    agents: "Catálogo de agentes",
    pricing: "Planes y precios",
  },
  de: {
    title: "Diese Seite gibt es nicht",
    description: "Der Link ist falsch oder die Seite wurde verschoben. Schreib, was du brauchst, und wir machen im Chat weiter.",
    ask: "Wonach hast du gesucht?",
    home: "Zur Startseite",
    agents: "Agenten-Katalog",
    pricing: "Tarife und Preise",
  },
  fr: {
    title: "Cette page n'existe pas",
    description: "Le lien est incorrect ou la page a été déplacée. Écrivez ce qu'il vous faut et on continue dans le chat.",
    ask: "Que cherchiez-vous ?",
    home: "Retour à l'accueil",
    agents: "Catalogue d'agents",
    pricing: "Plans et tarifs",
  },
  zh: {
    title: "这个页面不存在",
    description: "链接有误，或页面已被移动。写下你的需求，我们在聊天中继续。",
    ask: "你在找什么？",
    home: "返回首页",
    agents: "智能体目录",
    pricing: "方案与价格",
  },
  ja: {
    title: "このページは存在しません",
    description: "リンクが間違っているか、ページが移動しました。必要なことを書いていただければ、チャットで続けます。",
    ask: "何をお探しでしたか？",
    home: "ホームに戻る",
    agents: "エージェント一覧",
    pricing: "プランと料金",
  },
  ru: {
    title: "Такой страницы нет",
    description: "Ссылка неверна или страница перемещена. Напишите, что вам нужно, и продолжим в чате.",
    ask: "Что вы искали?",
    home: "На главную",
    agents: "Каталог агентов",
    pricing: "Тарифы и цены",
  },
  fi: {
    title: "Tätä sivua ei ole",
    description: "Linkki on virheellinen tai sivu on siirretty. Kirjoita, mitä tarvitset, niin jatketaan chatissa.",
    ask: "Mitä olit etsimässä?",
    home: "Takaisin etusivulle",
    agents: "Agenttiluettelo",
    pricing: "Paketit ja hinnat",
  },
  ro: {
    title: "Pagina aceasta nu există",
    description: "Linkul este greșit sau pagina a fost mutată. Scrie de ce ai nevoie și continuăm în chat.",
    ask: "Ce căutai?",
    home: "Înapoi la pagina principală",
    agents: "Catalog de agenți",
    pricing: "Planuri și prețuri",
  },
  hu: {
    title: "Ez az oldal nem létezik",
    description: "Hibás a link, vagy az oldalt áthelyeztük. Írd meg, mire van szükséged, és a chatben folytatjuk.",
    ask: "Mit kerestél?",
    home: "Vissza a főoldalra",
    agents: "Ügynökkatalógus",
    pricing: "Csomagok és árak",
  },
  ar: {
    title: "هذه الصفحة غير موجودة",
    description: "الرابط غير صحيح أو نُقلت الصفحة. اكتب ما تحتاجه ونكمل في الدردشة.",
    ask: "عمّ كنت تبحث؟",
    home: "العودة إلى الرئيسية",
    agents: "كتالوج الوكلاء",
    pricing: "الخطط والأسعار",
  },
  sk: {
    title: "Táto stránka neexistuje",
    description: "Odkaz je nesprávny alebo bola stránka presunutá. Napíš, čo potrebuješ, a budeme pokračovať v chate.",
    ask: "Čo hľadáš?",
    home: "Späť na úvod",
    agents: "Katalóg agentov",
    pricing: "Plány a ceny",
  },
  pl: {
    title: "Ta strona nie istnieje",
    description: "Link jest nieprawidłowy albo strona została przeniesiona. Napisz, czego potrzebujesz, a dokończymy na czacie.",
    ask: "Czego szukasz?",
    home: "Wróć na stronę główną",
    agents: "Katalog agentów",
    pricing: "Plany i ceny",
  },
  el: {
    title: "Αυτή η σελίδα δεν υπάρχει",
    description: "Ο σύνδεσμος είναι λάθος ή η σελίδα έχει μετακινηθεί. Γράψε τι χρειάζεσαι και συνεχίζουμε στο chat.",
    ask: "Τι έψαχνες;",
    home: "Πίσω στην αρχική",
    agents: "Κατάλογος πρακτόρων",
    pricing: "Πλάνα και τιμές",
  },
});

const noop = () => () => {};

/** La 404 è uno scambio in chat: l'indirizzo cercato è il messaggio, Cloudy risponde. */
export default function NotFound() {
  const { locale, dict } = useLanguage();
  const router = useRouter();
  const [text, setText] = useState("");
  // La 404 è prerenderizzata: l'indirizzo vero lo conosce solo il browser. Resta
  // codificato, così un link malevolo non può scrivere frasi leggibili nella pagina.
  const path = useSyncExternalStore(noop, () => window.location.pathname, () => "");
  const copy = COPY[locale];
  const prompt = text.trim();

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip surface-base text-[var(--ink)]">
      <Navbar />

      <main id="main-content" className="flex flex-1 items-center px-4 pb-20 pt-28 sm:px-6">
        <div className="mx-auto w-full max-w-4xl">
          <p className="flex justify-end">
            <span
              dir="ltr"
              className={`max-w-[85%] truncate rounded-[22px] rounded-ee-sm border border-line surface-tint px-5 py-3 text-base font-medium text-[var(--ink-muted)] sm:text-lg ${
                path ? "animate-msg-send" : "invisible"
              }`}
            >
              {path || "/"}
            </span>
          </p>

          <div className="animate-msg-send mt-6 flex items-end gap-2 [animation-delay:250ms] sm:gap-4">
            <Cloudy size={88} className="h-12 w-12 sm:h-22 sm:w-22" />
            <h1 className="hero-title-badge min-w-0 text-balance rounded-[22px] rounded-es-sm px-5 py-4 text-[clamp(1.75rem,7.4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-fixed-white sm:px-8 sm:pb-7 sm:pt-6">
              {copy.title}
            </h1>
          </div>

          <div className="mt-8 sm:ps-26">
            <p className="max-w-xl text-base font-medium leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              {copy.description}
            </p>

            <form
              className="o3d-panel mt-6 flex items-center gap-2 rounded-full border border-line py-2 pe-2 ps-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (prompt) router.push(landingChatUrl(prompt));
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label={copy.ask}
                placeholder={copy.ask}
                className="no-focus-ring min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
              />
              <button
                type="submit"
                aria-label={dict.cta.send}
                disabled={!prompt}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                  prompt ? "bg-brand-500 text-white hover:bg-brand-600" : "surface-sunken text-[var(--ink-faint)]"
                }`}
              >
                <ArrowUp size={18} aria-hidden="true" />
              </button>
            </form>

            <nav aria-label={copy.title} className="mt-6 flex flex-wrap gap-2.5">
              {[
                ["/", copy.home],
                ["/agents", copy.agents],
                ["/plans", copy.pricing],
                ["/dashboard", "Dashboard"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="o3d-button o3d-button--white inline-flex items-center rounded-full px-4 text-[13px] font-semibold"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
