"use client";

import Link from "@/components/LocaleLink";
import Image from "next/image";
import { ArrowLeft, Home, MessageSquare, Store, CreditCard, Compass } from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { fillLocales } from "@/lib/i18n/fallback";
import type { Locale } from "@/lib/i18n/constants";

type NotFoundCopy = {
 badge: string;
 title: string;
 description: string;
 homeBtn: string;
 chatBtn: string;
 agentsBtn: string;
 pricingBtn: string;
 quickLinks: string;
};

export default function NotFound() {
 const { locale } = useLanguage();

 const COPY: Record<Locale, NotFoundCopy> = fillLocales<NotFoundCopy>({
 it: {
 badge: "Errore 404",
 title: "Pagina non trovata",
 description:
 "La risorsa che stai cercando non esiste, è stata spostata o l'indirizzo inserito non è corretto.",
 homeBtn: "Torna alla Home",
 chatBtn: "Apri la Chat AI",
 agentsBtn: "Catalogo Agenti",
 pricingBtn: "Piani & Prezzi",
 quickLinks: "Collegamenti rapidi",
 },
 en: {
 badge: "404 Error",
 title: "Page not found",
 description:
 "The page you are looking for doesn't exist, has been moved, or the link is broken.",
 homeBtn: "Back to Home",
 chatBtn: "Open AI Chat",
 agentsBtn: "Agent Catalog",
 pricingBtn: "Plans & Pricing",
 quickLinks: "Quick links",
 },
 es: {
 badge: "Error 404",
 title: "Página no encontrada",
 description:
 "La página que buscas no existe, ha sido movida o el enlace es incorrecto.",
 homeBtn: "Volver al Inicio",
 chatBtn: "Abrir Chat IA",
 agentsBtn: "Catálogo de Agentes",
 pricingBtn: "Planes y Precios",
 quickLinks: "Enlaces rápidos",
 },
 de: {
 badge: "Fehler 404",
 title: "Seite nicht gefunden",
 description:
 "Die gesuchte Seite existiert nicht, wurde verschoben oder die URL ist ungültig.",
 homeBtn: "Zur Startseite",
 chatBtn: "KI-Chat öffnen",
 agentsBtn: "Agenten-Katalog",
 pricingBtn: "Preise & Tarife",
 quickLinks: "Schnellzugriff",
 },
 fr: {
 badge: "Erreur 404",
 title: "Page introuvable",
 description:
 "La page que vous cherchez n'existe pas, a été déplacée ou l'adresse est incorrecte.",
 homeBtn: "Retour à l'accueil",
 chatBtn: "Ouvrir le Chat IA",
 agentsBtn: "Catalogue d'agents",
 pricingBtn: "Plans & Tarifs",
 quickLinks: "Liens rapides",
 },
 zh: {
 badge: "404 错误",
 title: "页面不存在",
 description:
 "你访问的页面不存在、已被移动，或链接有误。",
 homeBtn: "返回首页",
 chatBtn: "打开 AI 聊天",
 agentsBtn: "智能体目录",
 pricingBtn: "方案与价格",
 quickLinks: "快速链接",
 },
 ja: {
 badge: "404 エラー",
 title: "ページが見つかりません",
 description:
 "お探しのページは存在しないか、移動したか、リンクが正しくありません。",
 homeBtn: "ホームに戻る",
 chatBtn: "AI チャットを開く",
 agentsBtn: "エージェント一覧",
 pricingBtn: "プランと料金",
 quickLinks: "クイックリンク",
 },
 ru: {
 badge: "Ошибка 404",
 title: "Страница не найдена",
 description:
 "Такой страницы нет, она перемещена или ссылка неверна.",
 homeBtn: "На главную",
 chatBtn: "Открыть AI-чат",
 agentsBtn: "Каталог агентов",
 pricingBtn: "Тарифы и цены",
 quickLinks: "Быстрые ссылки",
 },
 fi: {
 badge: "Virhe 404",
 title: "Sivua ei löytynyt",
 description:
 "Etsimääsi sivua ei ole, se on siirretty tai linkki on virheellinen.",
 homeBtn: "Takaisin etusivulle",
 chatBtn: "Avaa AI-chat",
 agentsBtn: "Agenttiluettelo",
 pricingBtn: "Paketit ja hinnat",
 quickLinks: "Pikalinkit",
 },
 ro: {
 badge: "Eroare 404",
 title: "Pagina nu a fost găsită",
 description:
 "Pagina pe care o cauți nu există, a fost mutată sau linkul este greșit.",
 homeBtn: "Înapoi la pagina principală",
 chatBtn: "Deschide chatul AI",
 agentsBtn: "Catalog de agenți",
 pricingBtn: "Planuri și prețuri",
 quickLinks: "Linkuri rapide",
 },
 hu: {
 badge: "404-es hiba",
 title: "Az oldal nem található",
 description:
 "A keresett oldal nem létezik, áthelyeztük, vagy hibás a link.",
 homeBtn: "Vissza a főoldalra",
 chatBtn: "AI-chat megnyitása",
 agentsBtn: "Ügynökkatalógus",
 pricingBtn: "Csomagok és árak",
 quickLinks: "Gyorslinkek",
 },
 ar: {
 badge: "خطأ 404",
 title: "الصفحة غير موجودة",
 description:
 "الصفحة التي تبحث عنها غير موجودة أو نُقلت أو أن الرابط غير صحيح.",
 homeBtn: "العودة إلى الرئيسية",
 chatBtn: "افتح دردشة AI",
 agentsBtn: "كتالوج الوكلاء",
 pricingBtn: "الخطط والأسعار",
 quickLinks: "روابط سريعة",
 },
 sk: {
 badge: "Chyba 404",
 title: "Stránka sa nenašla",
 description:
 "Stránka, ktorú hľadáš, neexistuje, bola presunutá alebo je odkaz nesprávny.",
 homeBtn: "Späť na úvod",
 chatBtn: "Otvoriť AI chat",
 agentsBtn: "Katalóg agentov",
 pricingBtn: "Plány a ceny",
 quickLinks: "Rýchle odkazy",
 },
 pl: {
 badge: "Błąd 404",
 title: "Nie znaleziono strony",
 description:
 "Strona, której szukasz, nie istnieje, została przeniesiona albo link jest nieprawidłowy.",
 homeBtn: "Wróć na stronę główną",
 chatBtn: "Otwórz czat AI",
 agentsBtn: "Katalog agentów",
 pricingBtn: "Plany i ceny",
 quickLinks: "Szybkie linki",
 },
 el: {
 badge: "Σφάλμα 404",
 title: "Η σελίδα δεν βρέθηκε",
 description:
 "Η σελίδα που ψάχνεις δεν υπάρχει, έχει μετακινηθεί ή ο σύνδεσμος είναι λανθασμένος.",
 homeBtn: "Πίσω στην αρχική",
 chatBtn: "Άνοιξε το AI chat",
 agentsBtn: "Κατάλογος πρακτόρων",
 pricingBtn: "Πλάνα και τιμές",
 quickLinks: "Γρήγοροι σύνδεσμοι",
 },
 });
 const copy = COPY[locale];

 return (
 <div className="relative flex min-h-dvh flex-col overflow-x-hidden surface-base text-[var(--ink)]">
 {/* Sfondo sfumato e ambient glow */}
 <div className="pointer-events-none fixed inset-0 z-0">
 <div className="absolute inset-0 opacity-70 page-aurora" />
 <div
 className="absolute inset-0"
 style={{
 backgroundImage:
 "linear-gradient(to bottom, color-mix(in srgb, var(--bg) 40%, transparent), color-mix(in srgb, var(--bg) 95%, transparent))",
 }}
 />
 </div>

 <Navbar />

 <main className="relative z-content flex flex-1 items-center justify-center px-4 pt-28 pb-20 sm:px-6">
 <div className="mx-auto w-full max-w-xl text-center">
 {/* Logo AgentCloud trasparente con animazione di fluttuazione */}
 <div className="relative mb-6 flex justify-center">
 <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-line surface-tint-hair p-4 backdrop-blur-2xl ">
 <Image
 src="/agentcloud-transparent.png"
 alt="AgentCloud"
 width={84}
 height={84}
 className="h-auto w-auto object-contain"
 priority
 />
 </div>
 </div>

 {/* Badge 404 */}
 <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-bold text-brand-300 shadow-sm">
 <Compass size={13} className="text-brand-400" />
 <span>{copy.badge}</span>
 </div>

 {/* Titolo e descrizione */}
 <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
 {copy.title}
 </h1>
 <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--ink-muted)]">
 {copy.description}
 </p>

 {/* Pulsanti di azione principali */}
 <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
 <Link
 href="/"
 className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-brand-500 to-secondary-700 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors active:scale-[0.98]"
 >
 <Home size={16} />
 {copy.homeBtn}
 </Link>

 <Link
 href="/chat"
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-5 py-3 text-sm font-bold text-[var(--ink)] backdrop-blur-md transition-colors hover:border-line-strong-hover hover:surface-tint-soft-hover"
 >
 <MessageSquare size={16} className="text-brand-400" />
 {copy.chatBtn}
 </Link>
 </div>

 {/* Sezione collegamenti secondari */}
 <div className="mt-12 rounded-2xl border border-line surface-glass-60 p-5 backdrop-blur-xl">
 <p className="mb-3 text-xs font-bold text-[var(--ink-faint)]">
 {copy.quickLinks}
 </p>
 <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
 <Link
 href="/agents"
 className="flex items-center justify-center gap-2 rounded-xl border border-line-hair surface-tint-faint px-3 py-2.5 text-xs font-semibold text-[var(--ink-quiet)] transition-colors hover:border-line-hover hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <Store size={14} className="text-brand-400" />
 {copy.agentsBtn}
 </Link>
 <Link
 href="/plans"
 className="flex items-center justify-center gap-2 rounded-xl border border-line-hair surface-tint-faint px-3 py-2.5 text-xs font-semibold text-[var(--ink-quiet)] transition-colors hover:border-line-hover hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <CreditCard size={14} className="text-emerald-400" />
 {copy.pricingBtn}
 </Link>
 <Link
 href="/dashboard"
 className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 rounded-xl border border-line-hair surface-tint-faint px-3 py-2.5 text-xs font-semibold text-[var(--ink-quiet)] transition-colors hover:border-line-hover hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <ArrowLeft size={14} className="text-purple-400" />
 Dashboard
 </Link>
 </div>
 </div>
 </div>
 </main>

 <Footer />
 </div>
 );
}

