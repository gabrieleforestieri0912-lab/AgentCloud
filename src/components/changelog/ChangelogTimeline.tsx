"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Tag,
  Calendar,
  ExternalLink,
  Link as LinkIcon,
  Check,
  Sparkles,
} from "lucide-react";
import type { ChangelogEntry, ChangelogTag } from "@/lib/changelog";

const ALL_TAGS: ChangelogTag[] = [
  "New",
  "Improved",
  "Fixed",
  "Security",
  "Coming soon",
];

const TAG_STYLES: Record<ChangelogTag, { bg: string; text: string; border: string }> = {
  New: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
  },
  Improved: {
    bg: "bg-brand-500/10",
    text: "text-brand-400",
    border: "border-brand-500/30",
  },
  Fixed: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  Security: {
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/30",
  },
  "Coming soon": {
    bg: "bg-neutral-500/10",
    text: "text-neutral-400",
    border: "border-neutral-500/30",
  },
};

export default function ChangelogTimeline({
  entries,
}: {
  entries: ChangelogEntry[];
}) {
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEntries =
    selectedTag === "All"
      ? entries
      : entries.filter((e) => e.tags.includes(selectedTag as ChangelogTag));

  const handleCopyAnchor = (id: string) => {
    const url = `${window.location.origin}/changelog#${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Tag filter pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-6">
        <span className="text-xs font-semibold text-neutral-400 mr-1 flex items-center gap-1.5">
          <Tag size={13} />
          <span>Filter:</span>
        </span>
        <button
          onClick={() => setSelectedTag("All")}
          className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
            selectedTag === "All"
              ? "bg-white text-neutral-950 font-bold"
              : "bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white"
          }`}
        >
          All Updates
        </button>
        {ALL_TAGS.map((tag) => {
          const isSelected = selectedTag === tag;
          return (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors border ${
                isSelected
                  ? `${TAG_STYLES[tag].bg} ${TAG_STYLES[tag].text} ${TAG_STYLES[tag].border} font-bold`
                  : "border-transparent bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Timeline items */}
      <div className="relative pl-6 sm:pl-8 border-l border-white/10 space-y-14">
        {filteredEntries.map((entry) => {
          return (
            <article
              key={entry.id}
              id={entry.id}
              className="relative scroll-mt-28 group"
            >
              {/* Timeline marker node */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-neutral-950 bg-brand-500 shadow-sm shadow-brand-500/50" />

              {/* Header meta */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs text-neutral-400">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Calendar size={13} className="text-brand-400" />
                  {entry.date}
                </span>

                {entry.version && (
                  <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-bold text-neutral-300">
                    {entry.version}
                  </span>
                )}

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1.5 ml-auto sm:ml-0">
                  {entry.tags.map((t) => {
                    const style = TAG_STYLES[t];
                    return (
                      <span
                        key={t}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.text} ${style.border}`}
                      >
                        {t}
                      </span>
                    );
                  })}
                </div>

                {/* Permanent Anchor link button: su touch resta sempre visibile
                    (sotto lg non esiste l'hover, con opacity-0 era irreperibile);
                    da desktop torna a comparire solo su hover/focus. */}
                <button
                  onClick={() => handleCopyAnchor(entry.id)}
                  className="opacity-100 transition-opacity p-1 text-neutral-400 hover:text-white ml-auto lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                  aria-label={`Copy link to update from ${entry.date}`}
                  title="Copy direct link"
                >
                  {copiedId === entry.id ? (
                    <Check size={14} className="text-emerald-400" />
                  ) : (
                    <LinkIcon size={14} />
                  )}
                </button>
              </div>

              {/* Title & Summary */}
              <h2 className="mt-2.5 text-xl sm:text-2xl font-bold tracking-tight text-white">
                <a
                  href={`#${entry.id}`}
                  className="hover:text-brand-300 transition-colors"
                >
                  {entry.title}
                </a>
              </h2>
              <p className="mt-2 text-sm sm:text-base text-neutral-300 leading-relaxed">
                {entry.summary}
              </p>

              {/* Change items bullet list */}
              <div className="mt-5 rounded-2xl border border-white/5 bg-neutral-900/60 p-5">
                <ul className="space-y-3">
                  {entry.changes.map((change, i) => {
                    const text = typeof change === "string" ? change : change.text;
                    const changeTag = typeof change === "string" ? undefined : change.tag;

                    return (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-300">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                        <span className="leading-relaxed">
                          {changeTag && (
                            <span className="font-semibold text-white mr-1.5">
                              [{changeTag}]
                            </span>
                          )}
                          {text}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Related Doc Link CTA */}
              {entry.docLink && (
                <div className="mt-4">
                  <Link
                    href={entry.docLink.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    <span>{entry.docLink.label}</span>
                    <ExternalLink size={13} />
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

