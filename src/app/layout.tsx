/**
 * Layout radice dell'app: imposta lingua, metadati SEO (title/OG/Twitter),
 * dati strutturati JSON-LD e i provider globali (LanguageProvider + ThemeProvider).
 * L'html/lang segue la locale rilevata per richiesta, così ogni pagina eredita
 * gli stessi meta e lo stesso sfondo.
 */
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CartProvider } from "@/components/CartProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import AppShortcuts from "@/components/AppShortcuts";
import KeyboardShortcutsProvider from "@/components/KeyboardShortcutsProvider";
import { THEME_COLOR, themeInitScript } from "@/lib/theme-script";
import { getLocale, type Locale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  LOCALE_LABELS,
  LOCALES,
  localeDirection,
} from "@/lib/i18n/constants";
import { getSiteUrl } from "@/lib/site-url";
import { PLANS } from "@/lib/plans";
import { BRAND_DISAMBIGUATION, localeAlternates, ogImageFor } from "@/lib/seo";
import { headers } from "next/headers";
import { isDesktopAppUserAgent } from "@/lib/desktop-app";
import HashRedirect from "@/components/HashRedirect";
import Analytics from "@/components/Analytics";
import { SUPPORT_EMAIL } from "@/lib/email-config";

/** next/font: la famiglia testo e' il font di sistema richiesto
 * (-apple-system / BlinkMacSystemFont / system-ui / sans-serif, vedi globals.css);
 * JetBrains Mono resta self-hosted per il codice.
 * Scaricati in build, file .woff2 self-hosted con `display: swap`: niente CSS
 * esterno blocking e la famiglia di fallback è metricamente modificata
 * (size-adjust), così il testo non si sposta quando il font vero è pronto.
 * Le classi di variabile giungono su `<html>` (in basso). */
const jetbrainsMono = JetBrains_Mono({
 subsets: ["latin"],
 weight: ["400", "500", "700", "800"],
 variable: "--ff-jetbrains-mono",
 display: "swap",
});
const FONT_VARIABLES = `${jetbrainsMono.variable}`;

const BASE_URL = getSiteUrl();

const META: Record<Locale, { title: string; description: string }> = {
 it: {
 title: "AgentCloud | Agenti AI per piccole imprese",
 description:
 "Agenti AI per piccole imprese e professionisti: creano il sito, rispondono ai clienti e lavorano negli strumenti che usi già. Decidi tu. 7 giorni gratis.",
 },
 en: {
 title: "AgentCloud | AI agents for small businesses",
 description:
 "AI agents for small businesses and freelancers: they build your website, answer customers and work in the tools you already use. You decide. 7 days free.",
 },
 es: {
 title: "AgentCloud | Agentes IA para pequeñas empresas",
 description:
 "Agentes IA para pequeñas empresas y autónomos: crean tu web, responden a clientes y trabajan en las herramientas que ya usas. Tú decides. 7 días gratis.",
 },
 de: {
 title: "AgentCloud | KI-Agenten für kleine Unternehmen",
 description:
 "KI-Agenten für kleine Unternehmen und Selbstständige: Website erstellen, Kunden antworten, in deinen Tools arbeiten. Du entscheidest. 7 Tage gratis.",
 },
 fr: {
 title: "AgentCloud | Agents IA pour petites entreprises",
 description:
 "Agents IA pour petites entreprises et indépendants : ils créent votre site, répondent aux clients et travaillent dans vos outils. 7 jours gratuits.",
 },
 zh: {
 title: "AgentCloud | 面向企业的 AI 智能体",
 description:
 "AgentCloud 是部署 AI 智能体的平台，用于自动化工作流程、管理沟通并扩展运营 — 无需编写代码。",
 },
 ja: {
 title: "AgentCloud | ビジネスのための AI エージェント",
 description:
 "AgentCloud は AI エージェントを展開し、ワークフローの自動化、コミュニケーション管理、業務拡大を可能にするプラットフォームです — コード不要。",
 },
 ru: {
 title: "AgentCloud | AI-агенты для вашего бизнеса",
 description:
 "AgentCloud — платформа, которая разворачивает AI-агентов для автоматизации рабочих процессов, управления коммуникациями и масштабирования операций — без кода.",
 },
 fi: {
 title: "AgentCloud | AI-agentit yrityksellesi",
 description:
 "AgentCloud on alusta, joka ottaa käyttöön AI-agentteja työnkulkujen automatisoimiseksi, viestinnän hallitsemiseksi ja toiminnan skaalaamiseksi — ilman koodia.",
 },
 ro: {
 title: "AgentCloud | Agenți AI pentru afacerea ta",
 description:
 "AgentCloud este platforma care implementează agenți AI pentru a automatiza fluxurile de lucru, a gestiona comunicarea și a scala operațiunile — fără cod.",
 },
 hu: {
 title: "AgentCloud | AI-ügynökök a vállalkozásodnak",
 description:
 "Az AgentCloud platform AI-ügynököket telepít a munkafolyamatok automatizálásához, a kommunikáció kezeléséhez és a működés skálázásához — kód nélkül.",
 },
 ar: {
 title: "AgentCloud | وكلاء ذكاء اصطناعي لعملك",
 description:
 "AgentCloud منصة تنشر وكلاء الذكاء الاصطناعي لأتمتة سير العمل وإدارة الاتصالات وتوسيع العمليات — دون كتابة كود.",
 },
 sk: {
 title: "AgentCloud | AI agenti pre tvoj biznis",
 description:
 "AgentCloud je platforma, ktorá nasadzuje AI agentov na automatizáciu pracovných postupov, správu komunikácie a škálovanie operácií — bez kódu.",
 },
 pl: {
 title: "AgentCloud | Agenci AI dla Twojej firmy",
 description:
 "AgentCloud to platforma, która wdraża agentów AI do automatyzacji procesów, zarządzania komunikacją i skalowania operacji — bez kodu.",
 },
 el: {
 title: "AgentCloud | Πράκτορες AI για την επιχείρησή σου",
 description:
 "Το AgentCloud είναι η πλατφόρμα που αναπτύσσει πράκτορες AI για αυτοματοποίηση ροών εργασίας, διαχείριση επικοινωνιών και κλιμάκωση λειτουργιών — χωρίς κώδικα.",
 },
};

export const viewport: Viewport = {
 width: "device-width",
 initialScale: 1,
 // viewport-fit=cover: le pagine si estendono sotto le "notch"/barre di
 // sistema di iPhone; senza questa direttiva tutti gli
 // env(safe-area-inset-*) usati nel sito valgono zero (input e footer
 // incollati ai bordi arrotondati).
 viewportFit: "cover",
 // La tastiera di Chrome/Android rimpicciolisce il layout invece di
 // sovrapporsi: il composer della chat si solleva sopra la tastiera senza
 // JavaScript. (iOS lo fa già di suo: gestito lato chat con visualViewport.)
 interactiveWidget: "resizes-content",
 themeColor: THEME_COLOR.light,
};

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const meta = META[locale];
 // Token di verifica di Google Search Console (metodo "tag HTML").
 // Valorizzando GOOGLE_SITE_VERIFICATION (o NEXT_PUBLIC_…) con il token del
 // proprio account il meta tag viene emesso in <head> su tutte le pagine:
 // è così che Google verifica la proprietà del dominio dell'home page
 // durante la revisione OAuth. Senza la variabile non viene emesso nulla.
 const siteVerification =
 process.env.GOOGLE_SITE_VERIFICATION ||
 process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
 const title = {
 default: meta.title,
 template: "%s | AgentCloud",
 };
 const description = meta.description;
 const { canonical } = localeAlternates("/", locale);
 const images = [ogImageFor("/", locale)];
 return {
 metadataBase: new URL(BASE_URL),
 title,
 description,
 // Il favicon è brand/favicon.png (quadrato nero arrotondato, logo
 // bianco): la versione in public/ è ridimensionata e ottimizzata da
 // quella sorgente. È l'immagine che Google mostra accanto ai risultati
 // di ricerca (legge il <link rel="icon"> della home): per aggiornarla
 // dopo un cambio serve un re-crawl della home da Search Console.
 icons: {
 icon: { url: "/favicon.png", sizes: "512x512", type: "image/png" },
 // Quadrata piena: gli angoli li arrotonda iOS.
 apple: "/apple-touch-icon.png",
 },
 openGraph: {
 type: "website",
 siteName: "AgentCloud",
 title: meta.title,
 description,
 url: canonical,
 locale: LOCALE_LABELS[locale]?.og ?? "en_US",
 images,
 },
 twitter: {
 card: "summary_large_image",
 title: meta.title,
 description,
 images,
 },
 robots: {
 index: true,
 follow: true,
 googleBot: {
 index: true,
 follow: true,
 "max-video-preview": -1,
 "max-image-preview": "large",
 "max-snippet": -1,
 },
 },
 alternates: {
 canonical,
 },
 ...(siteVerification
 ? { verification: { google: siteVerification } }
 : {}),
 };
}

const jsonLd = (locale: Locale) => {
 const meta = META[locale];
 return {
 "@context": "https://schema.org",
 "@graph": [
 {
 "@type": "Organization",
 "@id": `${BASE_URL}/#organization`,
 name: "AgentCloud",
 alternateName: "agentcloud.agency",
 disambiguatingDescription: BRAND_DISAMBIGUATION,
 url: BASE_URL,
 logo: `${BASE_URL}/agentcloud.png`,
 image: ogImageFor("/", locale).url,
 slogan: meta.title,
 description: meta.description,
 email: SUPPORT_EMAIL,
 areaServed: [
 { "@type": "Country", name: "Italy" },
 "Worldwide",
 ],
 address: {
 "@type": "PostalAddress",
 addressCountry: "IT",
 },
 availableLanguage: [...LOCALES],
 contactPoint: {
 "@type": "ContactPoint",
 contactType: "sales",
 email: SUPPORT_EMAIL,
 areaServed: "Worldwide",
 availableLanguage: [...LOCALES],
 },
 // SameAs ancora l'entità per i motori generativi (ChatGPT, Perplexity,
 // Claude) e i knowledge graph tradizionali. Elencati solo profili reali
 // e verificabili.
 sameAs: [
 "https://github.com/gabrieleforestieri0912-lab/AgentCloud",
 "https://x.com/AgentCloud2k",
 "https://www.instagram.com/_agentcloud/",
 "https://www.linkedin.com/company/agentcloud-agency/",
 ],
 },
 {
 "@type": "WebSite",
 "@id": `${BASE_URL}/#website`,
 url: BASE_URL,
 name: "AgentCloud",
 alternateName: "agentcloud.agency",
 description: meta.description,
 inLanguage: [...LOCALES],
 publisher: { "@id": `${BASE_URL}/#organization` },
 potentialAction: {
 "@type": "SearchAction",
 target: {
 "@type": "EntryPoint",
 urlTemplate: `${BASE_URL}/agents?q={search_term_string}`,
 },
 "query-input": "required name=search_term_string",
 },
 },
 {
 "@type": "SoftwareApplication",
 name: "AgentCloud",
 applicationCategory: "BusinessApplication",
 operatingSystem: "Web",
 url: BASE_URL,
 description: meta.description,
 availableLanguage: [...LOCALES],
 offers: {
 "@type": "AggregateOffer",
 lowPrice: PLANS[0].priceMonthly,
 highPrice: PLANS[PLANS.length - 1].priceMonthly,
 offerCount: PLANS.length,
 priceCurrency: "EUR",
 url: `${BASE_URL}/plans`,
 availability: "https://schema.org/InStock",
 },
 provider: { "@id": `${BASE_URL}/#organization` },
 },
 {
 "@type": "Service",
 name: "AI agents for businesses",
 serviceType: "AI agent automation",
 areaServed: [
 { "@type": "Country", name: "Italy" },
 "Worldwide",
 ],
 availableLanguage: [...LOCALES],
 provider: { "@id": `${BASE_URL}/#organization` },
 hasOfferCatalog: {
 "@type": "OfferCatalog",
 name: "AgentCloud AI Agents",
 itemListElement: {
 "@type": "Offer",
 itemOffered: {
 "@type": "SoftwareApplication",
 name: "AgentCloud",
 applicationCategory: "BusinessApplication",
 },
 url: `${BASE_URL}/agents`,
 },
 },
 },
 ],
 };
};

export default async function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 const locale = await getLocale();
 const desktopApp = isDesktopAppUserAgent((await headers()).get("user-agent"));
 const structuredData = jsonLd(locale);
 // In produzione il dominio c'è sempre: www.agentcloud.agency può essere
 // servito da un progetto Vercel senza la variabile, e Plausible spariva.
 const plausibleDomain =
 process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ||
 (process.env.NODE_ENV === "production" ? "agentcloud.agency" : "");
 return (
 // `suppressHydrationWarning` è necessario: `themeInitScript` scrive la
 // classe del tema su <html> prima dell'idratazione, quindi il DOM non
 // coincide con il markup del server. Senza il flag React recupera
 // ri-renderizzando l'albero dal boundary, causando un lampo di tema
 // sbagliato e la perdita dello stato client. Vedi
 // node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 <html
 lang={locale}
 dir={localeDirection(locale)}
 data-scroll-behavior="smooth"
 // App desktop: alcune pagine (accesso) si mostrano in versione
 // essenziale, senza la parte promozionale (vedi globals.css).
 data-desktop-app={desktopApp ? "" : undefined}
 suppressHydrationWarning
 className={FONT_VARIABLES}
 >
 <head>
 {/* I font NON arrivano più dal CSS esterno di Google Fonts: era una
 risorsa render-blocking su ogni pagina. Ora sono self-hosted via
 next/font (le variabili --ff-* sono sul <html>, usate in
 globals.css): niente richiesta cross-origin bloccante e il
 fallback ha le metriche corrette, quindi niente rimescolamento
 al rilascio. */}
 <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
 />
 {/* Snippet Plausible nell'HTML iniziale (come da installazione
 ufficiale): la verifica di Plausible lo cerca lì. La coda raccoglie
 gli eventi inviati prima che lo script sia caricato. */}
 {plausibleDomain && (
 <>
 <script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.js" />
 <script
 dangerouslySetInnerHTML={{
 __html:
 "window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}",
 }}
 />
 </>
 )}
 </head>
 <body className="antialiased surface-base text-neutral-900">
 {/* Niente `key={locale}`: rimontare il provider a ogni cambio lingua
 azzererebbe lo stato client (conversazioni chat, scroll, menu) e
 ri-renderizzerebbe l'intero albero. Il provider cambia sul posto e
 chiama router.refresh() così i contenuti server si aggiornano. */}
 <LanguageProvider initialLocale={locale} initialDictionary={getDictionary(locale)}>
 <ThemeProvider>
 <KeyboardShortcutsProvider>
 <CartProvider>
{children}
</CartProvider>
 </KeyboardShortcutsProvider>
 </ThemeProvider>
 </LanguageProvider>
 <AppShortcuts />
 {plausibleDomain && <Analytics />}
 <HashRedirect />
 </body>
 </html>
 );
}
