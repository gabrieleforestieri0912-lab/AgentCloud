import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/BrandLogo";
import { RiskBadge } from "@/components/skills/PluginsCatalog";
import SkillIcon from "@/components/skills/SkillIcon";
import { getLocale } from "@/lib/i18n/locale";
import { breadcrumbLd, pageSeo } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { t } from "@/lib/i18n/interpolate";
import { getPlugin, getSkill } from "@/lib/skills/data";
import { allCatalogSkills } from "@/lib/skills/catalog";
import { getAgentBySlug } from "@/lib/agents";
import { ArrowLeft, ArrowRight, Download, Sparkles, Package, ShieldCheck } from "@/components/icons";

export const revalidate = 300;

/**
 * Dettaglio di una singola competenza.
 *
 * I vecchi URL `/skills/<plugin>` (quando il catalogo mescolava pacchetti e
 * skill) reindirizzano a `/plugins/<plugin>`: nessun link esistente si rompe.
 */
export async function generateStaticParams() {
 return allCatalogSkills().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
 params,
}: {
 params: Promise<{ slug: string }>;
}): Promise<Metadata> {
 const { slug } = await params;
 const locale = await getLocale();
 const dict = getSkillsDictionary(locale);
 const skill = await getSkill(slug, locale);
 if (skill) {
 return pageSeo({
 title: `${skill.name} - ${dict.label}`,
 description: skill.description,
 path: `/skills/${skill.slug}`,
 locale,
 });
 }
 const plugin = await getPlugin(slug, locale);
 if (plugin) {
 return pageSeo({
 title: `${plugin.name} - ${dict.pluginsLabel}`,
 description: plugin.tagline,
 path: `/plugins/${plugin.slug}`,
 locale,
 });
 }
 return pageSeo({ title: dict.notFoundTitle, description: dict.notFoundBody, path: `/skills/${slug}`, locale });
}

export default async function SkillDetailPage({
 params,
}: {
 params: Promise<{ slug: string }>;
}) {
 const { slug } = await params;
 const locale = await getLocale();
 const dict = getSkillsDictionary(locale);

 // Retrocompatibilità: prima i plugin vivevano sotto /skills.
 const pluginMatch = await getPlugin(slug, locale);
 if (pluginMatch) redirect(`/plugins/${pluginMatch.slug}`);

 const skill = await getSkill(slug, locale);
 if (!skill) notFound();
 const plugin = skill.plugin;

 const primaryAgents = plugin.agents.filter((a) => a.fit === "primary");
 const secondaryAgents = plugin.agents.filter((a) => a.fit === "secondary");

 /** Nome leggibile dell'agente, con fallback sullo slug se non in catalogo. */
 const agentName = (agentSlug: string) => {
 const agent = getAgentBySlug(agentSlug);
 return agent?.name ?? agentSlug;
 };

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 <JsonLd data={breadcrumbLd(locale, [[dict.label, "/skills"], [skill.name, `/skills/${skill.slug}`]])} />
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />
 <section className="relative z-content px-4 pb-16 pt-28 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 <Link
 href="/skills"
 className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
 >
 <ArrowLeft size={14} /> {dict.backToCatalog}
 </Link>

 {/* Hero della skill */}
 <div className="rounded-3xl border border-line-hair surface-raised p-8 shadow-xl shadow-black/20">
 <div className="min-w-0 flex-1">
 <div className="flex flex-wrap items-center gap-2">
 <span className="rounded-full surface-tint px-2.5 py-1 text-xs font-bold text-[var(--ink-quiet)]">
 {plugin.category}
 </span>
 <span className="rounded-full surface-tint px-2.5 py-1 text-xs font-bold text-[var(--ink-quiet)]">
 {dict.version} {plugin.version}
 </span>
 {plugin.author && (
 <span className="rounded-full surface-tint px-2.5 py-1 text-xs font-bold text-[var(--ink-quiet)]">
 {t(dict.createdBy, { author: plugin.author })}
 </span>
 )}
 <RiskBadge risk={skill.risk} dict={dict} />
 </div>
 <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
 {skill.name}
 </h1>
 <p className="mt-3 max-w-3xl leading-7 text-[var(--ink-muted)]">{skill.description}</p>

 <Link
 href={`/plugins/${plugin.slug}`}
 className="mt-4 inline-flex items-center gap-1.5 rounded-full surface-tint px-3 py-1.5 text-xs font-bold text-[var(--ink-emphasis)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Package size={13} />
 {dict.parentPlugin}: {plugin.name}
 </Link>

 <div className="mt-6 flex flex-wrap items-center gap-3">
 <a
 href={`/api/skills/${skill.slug}/download`}
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 <Download size={15} /> {dict.download}
 </a>
 {primaryAgents[0] && (
 <Link
 href={`/agents/${primaryAgents[0].slug}`}
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover"
 >
 {dict.install} · {agentName(primaryAgents[0].slug)} <ArrowRight size={14} />
 </Link>
 )}
 </div>
 </div>
 </div>

 <div className="mt-8 grid gap-6 lg:grid-cols-3">
 <div className="space-y-6 lg:col-span-2">
 {/* Procedura */}
 {skill.procedure.length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Sparkles size={16} className="text-brand-400" />
 {dict.procedureTitle}
 </h2>
 <ol className="mt-4 space-y-2.5">
 {skill.procedure.map((step, i) => (
 <li key={i} className="flex gap-3 text-sm leading-6 text-[var(--ink-quiet)]">
 <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-300">
 {i + 1}
 </span>
 {step}
 </li>
 ))}
 </ol>
 </section>
 )}

 {/* Regole */}
 {skill.rules.length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)]">{dict.rulesTitle}</h2>
 <ul className="mt-4 space-y-2">
 {skill.rules.map((rule, i) => (
 <li key={i} className="text-sm leading-6 text-[var(--ink-quiet)]">
 · {rule}
 </li>
 ))}
 </ul>
 </section>
 )}

 {/* Output atteso */}
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)]">{dict.outputTitle}</h2>
 <p className="mt-3 text-sm leading-6 text-[var(--ink-quiet)]">{skill.output}</p>
 </section>

 {/* Quando non usarla */}
 {skill.whenNot.length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)]">{dict.whenNotTitle}</h2>
 <ul className="mt-4 space-y-2">
 {skill.whenNot.map((w, i) => (
 <li key={i} className="text-sm leading-6 text-[var(--ink-muted)]">
 · {w}
 </li>
 ))}
 </ul>
 </section>
 )}

 {/* Esempio */}
 {skill.example && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)]">{dict.chatExamples}</h2>
 <p className="mt-3 text-sm italic leading-6 text-[var(--ink-quiet)]">
 «{skill.example}»
 </p>
 </section>
 )}
 </div>

 <aside className="space-y-6">
 {/* Pacchetto padre */}
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-base font-bold text-[var(--ink)]">{dict.parentPlugin}</h2>
 <Link
 href={`/plugins/${plugin.slug}`}
 className="mt-3 block rounded-xl border border-line-hair surface-tint-faint p-4 transition-colors hover:border-brand-500/30 hover:surface-tint-hair-hover"
 >
 <span className="flex items-center gap-3">
 <span aria-hidden className="text-brand-300">
 <SkillIcon icon={plugin.icon} size={20} />
 </span>
 <span className="min-w-0">
 <span className="block text-sm font-bold text-[var(--ink)]">{plugin.name}</span>
 <span className="mt-0.5 block text-xs leading-5 text-[var(--ink-faint)]">
 {plugin.tagline}
 </span>
 </span>
 </span>
 <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-400">
 {dict.viewPlugin} <ArrowRight size={12} />
 </span>
 </Link>
 </section>

 {/* Agenti consigliati */}
 {[...primaryAgents, ...secondaryAgents].length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-base font-bold text-[var(--ink)]">{dict.recommendedAgents}</h2>
 <ul className="mt-4 space-y-3">
 {[...primaryAgents, ...secondaryAgents].map((a) => (
 <li key={a.slug}>
 <Link
 href={`/agents/${a.slug}`}
 className="block rounded-xl border border-line-hair surface-tint-faint p-3 transition-colors hover:border-brand-500/30 hover:surface-tint-hair-hover"
 >
 <span className="flex items-center justify-between gap-2">
 <span className="text-sm font-bold text-[var(--ink)]">{agentName(a.slug)}</span>
 <span
 className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
 a.fit === "primary"
 ? "bg-brand-500/15 text-brand-300"
 : "surface-tint text-neutral-500"
 }`}
 >
 {a.fit === "primary" ? dict.fitPrimary : dict.fitSecondary}
 </span>
 </span>
 <span className="mt-1 block text-xs leading-5 text-[var(--ink-faint)]">
 {a.rationale}
 </span>
 </Link>
 </li>
 ))}
 </ul>
 </section>
 )}

 {/* Permessi */}
 {skill.permissions.length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-base font-bold text-[var(--ink)]">
 <ShieldCheck size={15} className="text-brand-400" />
 {dict.permissions}
 </h2>
 <div className="mt-3 flex flex-wrap gap-1.5">
 {skill.permissions.map((p) => (
 <span
 key={p}
 className="rounded-full surface-tint px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
 >
 {p}
 </span>
 ))}
 </div>
 </section>
 )}

 {/* Integrazioni del pacchetto */}
 {plugin.resolvedIntegrations.length > 0 && (
 <section className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-base font-bold text-[var(--ink)]">{dict.recommendedIntegrations}</h2>
 <ul className="mt-4 space-y-2.5">
 {plugin.resolvedIntegrations.map((i) => (
 <li key={i.brand} className="flex items-center gap-3">
 <span
 className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg surface-tint ${
 i.available ? "" : "opacity-40 grayscale"
 }`}
 >
 <BrandLogo slug={i.brand} size={16} />
 </span>
 <span className="min-w-0 flex-1">
 <span className="block text-sm font-bold text-[var(--ink)]">{i.name}</span>
 <span className="block text-xs leading-5 text-[var(--ink-faint)]">
 {i.rationale}
 </span>
 </span>
 </li>
 ))}
 </ul>
 </section>
 )}
 </aside>
 </div>
 </div>
 </section>
 <Footer />
 </main>
 );
}
