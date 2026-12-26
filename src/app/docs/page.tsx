import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import {
 Rocket,
 ArrowRight,
 BookOpen,
 Sparkles,
 Plug,
 Bot,
 Zap,
 History,
} from "@/components/icons";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";
import { DOC_SECTIONS, DOC_PAGES } from "@/content/docs";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const { docsIndex } = getDictionary(locale);
 return pageSeo({
 title: docsIndex.metaTitle,
 description: docsIndex.metaDescription,
 path: "/docs",
 locale,
 });
}

export default async function DocsIndexPage() {
 const locale = await getLocale();
 const { docsIndex } = getDictionary(locale);
 const quickLinks = [
 {
 ...docsIndex.quickLinks[0],
 href: "/docs/getting-started/first-agent",
 icon: Zap,
 },
 {
 ...docsIndex.quickLinks[1],
 href: "/docs/agents/marketplace-overview",
 icon: Bot,
 },
 {
 ...docsIndex.quickLinks[2],
 href: "/docs/integrations/overview",
 icon: Plug,
 },
 ];

 return (
 <div className="p-6 sm:p-10 lg:p-12 max-w-4xl">
 {/* Breadcrumb / Category header */}
 <div className="flex items-center gap-2 text-xs font-semibold text-brand-400 mb-3">
 <Sparkles size={13} />
 <span>{docsIndex.breadcrumb}</span>
 </div>

 <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--ink)]">
 {docsIndex.titleLead}{" "}
 <span className="text-brand-400">
 {docsIndex.titleAccent}
 </span>
 </h1>
 <p className="mt-4 text-base sm:text-lg text-[var(--ink-quiet)] leading-relaxed max-w-2xl">
 {docsIndex.intro}
 </p>

 {/* Quick Launch Cards */}
 <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
 {quickLinks.map((item) => {
 const Icon = item.icon;
 return (
 <Link
 key={item.href}
 href={item.href}
 className="group flex flex-col justify-between rounded-2xl border border-line surface-tint p-5 transition-colors hover:border-brand-500/40 hover:surface-white-faint"
 >
 <div>
 <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 group- transition-transform">
 <Icon size={18} />
 </span>
 <h3 className="mt-4 text-sm font-bold text-[var(--ink)] group-hover:text-brand-300">
 {item.title}
 </h3>
 <p className="mt-1 text-xs text-[var(--ink-muted)] leading-relaxed">
 {item.description}
 </p>
 </div>
 <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-brand-400">
 <span>{docsIndex.explore}</span>
 <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
 </div>
 </Link>
 );
 })}
 </div>

 {/* Explore by section */}
 <div className="mt-16">
 <h2 className="text-xl font-bold text-[var(--ink)] tracking-tight mb-6">
 {docsIndex.sectionsTitle}
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {DOC_SECTIONS.map((section) => {
 const sectionPages = DOC_PAGES.filter(
 (p) => p.sectionId === section.id,
 );
 const firstPage = sectionPages[0];
 const targetHref = firstPage
 ? `/docs/${firstPage.slug.join("/")}`
 : "/docs";

 return (
 <Link
 key={section.id}
 href={targetHref}
 className="group flex flex-col justify-between rounded-2xl border border-line-hair surface-glass-50 p-5 transition-colors hover:border-line-strong-hover hover:surface-hover-glass-strong"
 >
 <div>
 <div className="flex items-center justify-between">
 <h3 className="text-base font-bold text-[var(--ink)] group-hover:text-brand-300">
 {section.title}
 </h3>
 <span className="text-xs text-[var(--ink-muted)] font-mono">
 {t(
 sectionPages.length === 1
 ? docsIndex.pageCountOne
 : docsIndex.pageCountOther,
 { count: sectionPages.length },
 )}
 </span>
 </div>
 <p className="mt-2 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
 {section.description}
 </p>
 </div>
 <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-colors">
 <span>{docsIndex.viewSection}</span>
 <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
 </div>
 </Link>
 );
 })}
 </div>
 </div>

 {/* Changelog Callout Banner */}
 <div className="mt-14 rounded-2xl border border-brand-500/20 bg-linear-to-r from-brand-500/10 via-purple-500/5 to-transparent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-400 mb-1">
 <History size={14} />
 <span>{docsIndex.updatesBadge}</span>
 </div>
 <h3 className="text-lg font-bold text-[var(--ink)]">{docsIndex.updatesTitle}</h3>
 <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
 {docsIndex.updatesText}
 </p>
 </div>
 <Link
 href="/changelog"
 className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 <span>{docsIndex.viewChangelog}</span>
 <ArrowRight size={13} />
 </Link>
 </div>
 </div>
 );
}

