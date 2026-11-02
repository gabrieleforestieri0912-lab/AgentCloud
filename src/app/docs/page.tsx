import type { Metadata } from "next";
import Link from "next/link";
import {
  Rocket,
  ArrowRight,
  BookOpen,
  Sparkles,
  Plug,
  Bot,
  Zap,
  History,
} from "lucide-react";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import { DOC_SECTIONS, DOC_PAGES } from "@/content/docs";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageSeo({
    title: "Documentation — Guides, Architecture & API Reference",
    description:
      "Explore comprehensive documentation for AgentCloud: get started in minutes, configure autonomous AI agents, connect tools, and scale your workflows.",
    path: "/docs",
    locale,
  });
}

export default async function DocsIndexPage() {
  const quickLinks = [
    {
      title: "Start in 5 minutes",
      description: "Deploy and configure your first autonomous agent.",
      href: "/docs/getting-started/first-agent",
      icon: Zap,
    },
    {
      title: "Agent Marketplace",
      description: "Discover pre-trained specialists and execution rules.",
      href: "/docs/agents/marketplace-overview",
      icon: Bot,
    },
    {
      title: "Connect Integrations",
      description: "Link Shopify, Gmail, Slack, and Google Workspace.",
      href: "/docs/integrations/overview",
      icon: Plug,
    },
  ];

  return (
    <div className="p-6 sm:p-10 lg:p-12 max-w-4xl">
      {/* Breadcrumb / Category header */}
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-400 mb-3">
        <Sparkles size={13} />
        <span>AgentCloud Documentation</span>
      </div>

      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
        Build and scale with{" "}
        <span className="bg-linear-to-r from-brand-400 to-fuchsia-400 bg-clip-text text-transparent">
          Autonomous Agents
        </span>
      </h1>
      <p className="mt-4 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
        Everything you need to automate your company operations, orchestrate
        human-in-the-loop approvals, and link your business apps without writing code.
      </p>

      {/* Quick Launch Cards */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-5 transition-all hover:border-brand-500/40 hover:bg-white/[0.08]"
            >
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 group-hover:scale-110 transition-transform">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white group-hover:text-brand-300">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-neutral-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-brand-400">
                <span>Explore</span>
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Explore by section */}
      <div className="mt-16">
        <h2 className="text-xl font-bold text-white tracking-tight mb-6">
          Documentation Sections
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
                className="group flex flex-col justify-between rounded-2xl border border-white/5 bg-neutral-900/50 p-5 transition-all hover:border-white/20 hover:bg-neutral-900/80"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white group-hover:text-brand-300">
                      {section.title}
                    </h3>
                    <span className="text-xs text-neutral-400 font-mono">
                      {sectionPages.length} {sectionPages.length === 1 ? "page" : "pages"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {section.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-neutral-400 group-hover:text-white transition-colors">
                  <span>View section</span>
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
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-400 mb-1">
            <History size={14} />
            <span>Product Updates</span>
          </div>
          <h3 className="text-lg font-bold text-white">Looking for the latest features?</h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Check out our timeline of weekly agent releases, model enhancements, and bug fixes.
          </p>
        </div>
        <Link
          href="/changelog"
          className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-400"
        >
          <span>View Changelog</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}

