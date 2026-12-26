import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import { RiskBadge } from "@/components/skills/PluginsCatalog";
import SkillsList from "@/components/skills/SkillsList";
import SkillUploader from "@/components/skills/SkillUploader";
import { createAdminClient } from "@/lib/supabase/admin";
import { listSkillRows } from "@/lib/skills/repository";
import { getSessionUser } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import {
 agentOptions,
 flattenSkills,
 getPlugins,
 integrationOptions,
 pluginCategories,
} from "@/lib/skills/data";
import { ArrowRight, Sparkles } from "@/components/icons";

/**
 * Catalogo delle singole competenze.
 *
 * Qui ci sono SOLO le skill (una card per competenza): i pacchetti vivono in
 * `/plugins`, così le due viste non si mischiano. Pagina pubblica in cache
 * per qualche minuto, come il resto del catalogo.
 */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const dict = getSkillsDictionary(locale);
 return pageSeo({
 title: dict.metaTitle,
 description: dict.metaDescription,
 path: "/skills",
 locale,
 });
}

export default async function SkillsPage() {
 const locale = await getLocale();
 const dict = getSkillsDictionary(locale);
 // Serve solo per mostrare o nascondere l'upload: la validazione e la
 // scrittura restano dietro sessione nella route.
 const user = await getSessionUser();
 const userId = user?.id ?? null;
 const ownedAgentSlugs = userId ? await getOwnedAgentSlugs(userId, user) : [];
 const ownedAgents = ownedAgentSlugs.map((slug) => ({
 slug,
 name: AGENT_RUNTIME[slug]?.name ?? slug,
 }));

 const plugins = await getPlugins(locale);
 const skills = flattenSkills(plugins);
 const admin = createAdminClient();
 const ownSkills =
 userId && admin
 ? ((await listSkillRows(admin, {
 owner: "user",
 riskLevel: null,
 pluginSlug: null,
 viewerAccountId: userId,
 }))?.rows ?? [])
 : [];
 // I filtri riusano le opzioni dei plugin (le skill ereditano categoria,
 // agenti e integrazioni dal pacchetto padre): i conteggi restano quelli
 // dei pacchetti, non delle skill.
 const categories = pluginCategories(plugins);
 const agents = agentOptions(plugins);
 const integrations = integrationOptions(plugins);

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 {/* Sfondo: stesso layer fisso di /integrations e /agents (gradiente
 scuro + radiali + hairline). Le bolle stanno sopra il gradiente e
 sotto il contenuto. */}
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />
 <section className="relative z-content px-4 pb-16 pt-28 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 {/* Hero */}
 <div className="mb-10 text-center">
 <div className="mb-4 flex items-center justify-center gap-2">
 <Sparkles size={13} className="text-brand-400" />
 <span className="text-xs font-bold text-brand-400">
 {dict.label}
 </span>
 </div>
 <PageTitle title={dict.heroTitle} className="mx-auto max-w-4xl" />
 <p className="mx-auto mt-3 max-w-2xl text-lg leading-8 text-[var(--ink-muted)]">
 {dict.heroSubtitle}
 </p>
 <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--ink-faint)]">
 {dict.heroNote}
 </p>
 <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
 <Link
 href="/plugins"
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 {dict.browsePlugins} <ArrowRight size={14} />
 </Link>
 <span className="text-sm font-semibold text-[var(--ink-faint)]">
 {plugins.length} · {skills.length}
 </span>
 </div>
 </div>

 <SkillsList
 skills={skills}
 categories={categories}
 agents={agents}
 integrations={integrations}
 locale={locale}
 />

 {userId && (
 <section className="mt-10 rounded-lg border border-line-hair surface-raised p-5 shadow-sm">
 <h2 className="text-lg font-bold text-[var(--ink)]">{dict.ownSkillsTitle}</h2>
 {ownSkills.length === 0 ? (
 <p className="mt-2 text-sm text-[var(--ink-muted)]">{dict.ownSkillsEmpty}</p>
 ) : (
 <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
 {ownSkills.map((s) => (
 <li key={String(s.slug)}>
 <Link
 href={`/skills/${s.slug}`}
 className="block rounded-md border border-line-hair surface-veil-40 p-4 transition-colors hover:border-line-hover"
 >
 <div className="flex flex-wrap items-center gap-2">
 <p className="font-bold text-[var(--ink)]">{String(s.name ?? s.slug)}</p>
 <RiskBadge risk={String(s.risk_level ?? "low")} dict={dict} />
 <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-300">
 {dict.ownerUser}
 </span>
 </div>
 <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-faint)]">
 {String(s.description ?? "")}
 </p>
 {s.agent_target === "all" && (
 <p className="mt-2 text-xs font-semibold text-brand-300">{dict.globalSkillBadge}</p>
 )}
 {s.agent_target === "agent" && typeof s.agent_slug === "string" && (
 <p className="mt-2 text-xs font-semibold text-brand-300">
 {dict.agentSkillBadge} {AGENT_RUNTIME[s.agent_slug]?.name ?? s.agent_slug}
 </p>
 )}
 </Link>
 </li>
 ))}
 </ul>
 )}
 </section>
 )}

 {/* Carica la tua competenza: sotto il catalogo — è un'azione per
 utenti autenticati, non una card del catalogo. */}
 <div className="mt-10">
 <SkillUploader
 signedIn={Boolean(userId)}
 dict={dict}
 locale={locale}
 agents={ownedAgents}
 />
 </div>
 </div>
 </section>
 <Footer />
 </main>
 );
}
