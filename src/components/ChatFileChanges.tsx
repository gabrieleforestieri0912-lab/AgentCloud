"use client";

import type { ChangedLine } from "@/lib/chat-diff";

export type ChatFileChange = {
  slug: string;
  name: string;
  lines: ChangedLine[];
};

export default function ChatFileChanges({
  files,
  title,
  addedLabel,
  removedLabel,
}: {
  files: ChatFileChange[];
  title: string;
  addedLabel: string;
  removedLabel: string;
}) {
  if (files.length === 0) return null;

  const addedCount = files.reduce(
    (total, file) =>
      total + file.lines.filter((line) => line.kind === "added").length,
    0,
  );
  const removedCount = files.reduce(
    (total, file) =>
      total + file.lines.filter((line) => line.kind === "removed").length,
    0,
  );

  return (
    <section
      aria-label={title}
      aria-live="polite"
      className="mb-2 w-full overflow-hidden rounded-xl border border-white/10 bg-neutral-900/90 text-start shadow-lg backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
        <span className="truncate text-xs font-bold text-[var(--ink)]">{title}</span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] font-bold">
          <span className="text-emerald-400">+{addedCount}</span>
          <span className="text-red-400">−{removedCount}</span>
          <span className="sr-only">
            {addedLabel}: {addedCount}, {removedLabel}: {removedCount}
          </span>
        </span>
      </div>
      <div className="max-h-40 overflow-auto">
        {files.map((file) => (
          <div key={file.slug}>
            <div className="sticky top-0 z-content border-b border-white/5 bg-neutral-900/95 px-3 py-1 text-[11px] font-semibold text-[var(--ink-muted)]">
              {file.name}
            </div>
            <div className="min-w-max py-1 font-mono text-[11px] leading-5">
              {file.lines.map((line, index) => {
                const added = line.kind === "added";
                return (
                  <div
                    key={`${line.kind}-${line.lineNumber}-${index}`}
                    className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 px-2 ${
                      added
                        ? "bg-emerald-500/10 text-emerald-300"
                        : "bg-red-500/10 text-red-300"
                    }`}
                  >
                    <span className="select-none text-end opacity-60">
                      {added ? "+" : "−"}
                      {line.lineNumber}
                    </span>
                    <pre className="m-0 whitespace-pre">{line.text || " "}</pre>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
