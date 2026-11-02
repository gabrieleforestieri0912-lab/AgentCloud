import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageSquare, History } from "lucide-react";
import type { DocPage } from "@/lib/docs";

export default function DocNavigationFooter({
  prev,
  next,
  currentPageTitle,
}: {
  prev?: DocPage;
  next?: DocPage;
  currentPageTitle: string;
}) {
  const mailtoSubject = encodeURIComponent(
    `[Feedback Docs] ${currentPageTitle}`,
  );
  const mailtoHref = `mailto:info@agentcloud.agency?subject=${mailtoSubject}`;

  return (
    <div className="mt-16 border-t border-white/10 pt-8 space-y-6">
      {/* Previous / Next links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prev ? (
          <Link
            href={`/docs/${prev.slug.join("/")}`}
            className="group flex flex-col rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-brand-500/30 hover:bg-white/[0.04]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 group-hover:text-brand-300">
              <ArrowLeft size={13} />
              <span>Previous Page</span>
            </span>
            <span className="mt-1 text-sm font-bold text-white line-clamp-1">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={`/docs/${next.slug.join("/")}`}
            className="group flex flex-col items-end rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-right transition-all hover:border-brand-500/30 hover:bg-white/[0.04]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 group-hover:text-brand-300">
              <span>Next Page</span>
              <ArrowRight size={13} />
            </span>
            <span className="mt-1 text-sm font-bold text-white line-clamp-1">
              {next.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Helpful links bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4 text-xs text-neutral-400 border-t border-white/5">
        <a
          href={mailtoHref}
          className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <MessageSquare size={13} />
          <span>Report an issue or suggest edit</span>
        </a>

        <Link
          href="/changelog"
          className="inline-flex items-center gap-1.5 hover:text-brand-400 transition-colors"
        >
          <History size={13} />
          <span>Read recent platform updates in Changelog</span>
        </Link>
      </div>
    </div>
  );
}

