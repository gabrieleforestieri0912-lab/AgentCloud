import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import MarketplaceGrid from "@/components/MarketplaceGrid";
import { BUNDLES } from "@/lib/bundles";
import BundleCard from "@/components/BundleCard";
import { Sparkles } from "lucide-react";
import { OwnedProvider } from "@/components/OwnedProvider";
// Pagina marketplace (lista agenti): server component che filtra il catalogo
// in base ai feature flag runtime e alla presenza del codice di accesso, poi
// passa il risultato alla griglia client.
import {
 AGENTS,
 AVAILABLE_AGENTS,
 COMING_SOON_AGENTS,
 localizeAgent,
} from "@/lib/agents";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";
import { getSessionUser } from "@/lib/supabase/server";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const { agentsPage } = getDictionary(locale);
 const title = agentsPage.metaTitle;
 const description = agentsPage.metaDescription;
 return pageSeo({ title, description, path: "/agents", locale });
}

// L'elenco dipende dai feature flag runtime (env var solo server), quindi va
// renderizzato per richiesta e non "cotto" in fase di build.

export default async function AgentsPage() {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 // Ownership risolta qui (stessa fonte di /api/user/owned, incluso l'accesso
 // totale degli admin) e passata alle card: così il primo paint mostra
 // già "Apri in chat" invece di far lampeggiare la CTA di acquisto.
 const sessionUser = await getSessionUser();
 const initialOwned = sessionUser?.id ? await getOwnedAgentSlugs(sessionUser.id, sessionUser) : [];
 // Tutti — inclusi i possessori del codice — vedono il marketplace diviso
 // come lo vede un cliente reale: una griglia "Disponibili ora" più una
 // sezione "In arrivo", così gli admin capiscono a colpo d'occhio quali
 // agenti il pubblico troverà bloccati. L'unica differenza per chi ha il
 // codice: comingSoonAccessible mantiene quelle card marcate ma cliccabili
 // (il codice le sblocca), invece di attenuate/bloccate. Navbar e menu
 // mobile elencano comunque il catalogo COMPLETO per chi ha il codice
 // (navAgents).
 const available = AVAILABLE_AGENTS.map((a) => localizeAgent(a, locale));
 const comingSoon = COMING_SOON_AGENTS.map((a) =>
 localizeAgent(a, locale),
 );
 const navAgents = (true ? AGENTS : AVAILABLE_AGENTS).map((a) =>
 localizeAgent(a, locale),
 );

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 {/* Sfondo pagina — stesso linguaggio della landing: gradiente + radiali +
 hairline in un layer fisso e non interattivo, così le bolle dei brand
 (z-0) restano visibili sopra il gradiente e sotto il contenuto (z-10). */}
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar marketplaceAgents={navAgents} />

 <section className="relative z-content px-4 pb-16 pt-28 sm:px-6 lg:px-8">
 <div className="mx-auto w-full max-w-[var(--container-narrow)] 3xl:max-w-[1400px]">
 <div className="mb-12 max-w-xl">
 <p className="text-sm font-semibold text-brand-400">
 {dict.agentsPage.badge}
 </p>
 <PageTitle title={dict.agentsPage.title} className="mt-4" />
 <p className="mt-6 text-lg leading-8 text-[var(--ink-muted)]">
 {dict.agentsPage.subtitle}
 </p>
 <div className="mt-8 flex flex-wrap gap-3">
 <Link
 href="/chat"
 className="inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 {dict.agentsPage.startChat}
 </Link>
 <Link
 href="/contact"
 className="inline-flex items-center justify-center rounded-full border border-line surface-raised px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:border-line-strong-hover"
 >
 {dict.agentsPage.requestDemo}
 </Link>
 </div>
 </div>

 {/* Griglia marketplace con filtri per categoria */}
 <OwnedProvider initialOwned={initialOwned}>
 <MarketplaceGrid
 availableAgents={available}
 comingSoonAgents={comingSoon}
 availableCount={available.length}
 comingSoonCount={comingSoon.length}
 availableLabel={dict.agentsPage.availableNow}
 comingSoonLabel={dict.agentsPage.comingSoon}
 comingSoonAccessible={true}
 />
 </OwnedProvider>

 {/* Sezione Bundle — offerte trimestrali e annuali */}
 <div className="mt-14 sm:mt-16">
 <div className="flex items-center gap-3 mb-8">
 <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
 <Sparkles size={20} />
 </span>
 <div>
 <h2 className="text-2xl font-bold text-[var(--ink)]">
 {dict.marketplacePage.bundlesAndSave}
 </h2>
 <p className="text-sm font-semibold text-[var(--ink-muted)]">
 {dict.marketplacePage.bundlesDesc}
 </p>
 </div>
 <Link
 href="/bundles"
 className="ms-auto inline-flex items-center gap-1.5 rounded-full border border-line surface-raised px-4 py-2 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:border-line-strong-hover hover:text-[var(--ink)]"
 >
 {dict.marketplacePage.viewAll}
 </Link>
 </div>
 <div className="grid gap-6 md:grid-cols-2">
 {BUNDLES.slice(0, 2).map((bundle) => (
 <BundleCard key={bundle.slug} bundle={bundle} />
 ))}
 </div>
 </div>

 {/* CTA agente personalizzato — ben visibile per chi non trova ciò
 they need know we'll build it for them. */}
 <div className="relative mt-14 sm:mt-16 overflow-hidden rounded-3xl border border-line-hair surface-raised p-10 text-center shadow-xl shadow-black/20 sm:p-14">
 <div className="pointer-events-none absolute inset-0 select-none page-aurora" />
 <div className="relative">
 <p className="mb-3 text-sm font-bold text-brand-400">
 {dict.marketplacePage.customTitle}
 </p>
 <h2 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
 {dict.marketplacePage.cantFindAgent}
 </h2>
 <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-[var(--ink-muted)]">
 {dict.marketplacePage.customDesc}
 </p>
 <div className="mt-8 flex flex-wrap justify-center gap-4">
 <Link
 href="/contact"
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 text-base font-bold text-[var(--ink)] shadow-lg shadow-brand-500/25 transition-colors hover:bg-brand-400"
 >
 {dict.marketplacePage.contactUs}
 </Link>
 <Link
 href="/chat"
 className="inline-flex items-center gap-2 rounded-full border border-line surface-sunken px-8 py-3.5 text-base font-bold text-[var(--ink)] transition-colors hover:border-line-strong-hover"
 >
 {dict.marketplacePage.askOurAI}
 </Link>
 </div>
 </div>
 </div>
 </div>
 </section>

 <Footer />
 </main>
 );
}
