import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageSquare, History } from "@/components/icons";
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
 <div className="mt-16 border-t border-line pt-8 space-y-6">
 {/* Previous / Next links */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {prev ? (
 <Link
 href={`/docs/${prev.slug.join("/")}`}
 className="group flex flex-col rounded-2xl border border-line-hair surface-tint-faint p-4 transition-colors hover:border-brand-500/30 hover:surface-tint-hair-hover"
 >
 <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] group-hover:text-brand-300">
 <ArrowLeft size={13} />
 <span>Previous Page</span>
 </span>
 <span className="mt-1 text-sm font-bold text-[var(--ink)] line-clamp-1">
 {prev.title}
 </span>
 </Link>
 ) : (
 <div />
 )}

 {next ? (
 <Link
 href={`/docs/${next.slug.join("/")}`}
 className="group flex flex-col items-end rounded-2xl border border-line-hair surface-tint-faint p-4 text-end transition-colors hover:border-brand-500/30 hover:surface-tint-hair-hover"
 >
 <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] group-hover:text-brand-300">
 <span>Next Page</span>
 <ArrowRight size={13} />
 </span>
 <span className="mt-1 text-sm font-bold text-[var(--ink)] line-clamp-1">
 {next.title}
 </span>
 </Link>
 ) : (
 <div />
 )}
 </div>

 {/* Helpful links bar */}
 <div className="flex flex-wrap items-center justify-between gap-4 py-4 text-xs text-[var(--ink-muted)] border-t border-line-hair">
 <a
 href={mailtoHref}
 className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors"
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

