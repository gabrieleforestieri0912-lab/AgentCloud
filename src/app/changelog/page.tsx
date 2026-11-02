import type { Metadata } from "next";
import Link from "next/link";
import { History, Rss, ArrowRight, BookOpen } from "lucide-react";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import { CHANGELOG_ENTRIES } from "@/content/changelog/entries";
import ChangelogTimeline from "@/components/changelog/ChangelogTimeline";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageSeo({
    title: "Changelog — New Releases, Features & Fixes",
    description:
      "Stay up to date with new autonomous agent capabilities, integrations, workspace features, and reliability updates on AgentCloud.",
    path: "/changelog",
    locale,
  });
}

export default async function ChangelogPage() {
  return (
    <div>
      {/* Hero Header */}
      <header className="mb-12 border-b border-white/10 pb-10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-400 mb-3">
          <History size={14} />
          <span>Product Updates & Releases</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Changelog
            </h1>
            <p className="mt-3 text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed">
              New features, workflow automations, and performance improvements
              shipped to AgentCloud every week.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              <BookOpen size={14} />
              <span>Docs</span>
            </Link>

            <Link
              href="/changelog/rss.xml"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3.5 py-2 text-xs font-semibold text-brand-300 hover:bg-brand-500/20 transition-colors"
            >
              <Rss size={14} />
              <span>RSS Feed</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Timeline with Filter */}
      <ChangelogTimeline entries={CHANGELOG_ENTRIES} />
    </div>
  );
}

