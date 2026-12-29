"use client";

import { useEffect, useRef, useState } from "react";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { COMPACT_THRESHOLD, type ContextUsage } from "./context-compaction";

/**
 * Indicatore del contesto della conversazione, come il pannello "Contesto"
 * di Claude: anello con la percentuale e scomposizione (messaggi, riepilogo,
 * prompt di sistema, strumenti, spazio libero) con "Compatta ora".
 */

type Copy = ChatToolsCopy["context"];

const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));

const percentOf = (usage: ContextUsage) => Math.min(100, Math.round(usage.ratio * 100));

function formatTokens(value: number, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
  } catch {
    return String(value);
  }
}

const SEGMENTS = [
  { key: "messages", color: "bg-sky-500" },
  { key: "summary", color: "bg-violet-500" },
  { key: "system", color: "bg-amber-500" },
  { key: "tools", color: "bg-emerald-500" },
] as const;

/** Barra suddivisa e legenda, con il pulsante "Compatta ora". */
export function ContextBreakdown({
  usage,
  copy,
  locale,
  compacting,
  onCompact,
}: {
  usage: ContextUsage;
  copy: Copy;
  locale: string;
  compacting: boolean;
  onCompact: () => void;
}) {
  const free = Math.max(0, usage.window - usage.used);
  const share = (n: number) => `${Math.min(100, (n / usage.window) * 100)}%`;
  return (
    <div className="space-y-2.5 text-[12px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-[var(--ink)]">{fill(copy.usage, { percent: percentOf(usage) })}</span>
        <span className="tabular-nums text-[var(--ink-muted)]">
          {fill(copy.tokens, { used: formatTokens(usage.used, locale), limit: formatTokens(usage.window, locale) })}
        </span>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full surface-tint-soft" aria-hidden="true">
        {SEGMENTS.map(({ key, color }) => (
          <span key={key} className={color} style={{ width: share(usage[key]) }} />
        ))}
      </div>
      <ul className="space-y-1">
        {SEGMENTS.filter(({ key }) => key !== "summary" || usage.summary > 0).map(({ key, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-sm ${color}`} aria-hidden="true" />
            <span className="flex-1 text-[var(--ink-muted)]">{copy[key]}</span>
            <span className="tabular-nums text-[var(--ink)]">{formatTokens(usage[key], locale)}</span>
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-sm surface-tint-soft" aria-hidden="true" />
          <span className="flex-1 text-[var(--ink-muted)]">{copy.free}</span>
          <span className="tabular-nums text-[var(--ink)]">{formatTokens(free, locale)}</span>
        </li>
      </ul>
      <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
        <span className="text-[11px] text-[var(--ink-faint)]" title={copy.estimate}>
          {fill(copy.autoAt, { percent: Math.round(COMPACT_THRESHOLD * 100) })}
        </span>
        <button
          type="button"
          onClick={onCompact}
          disabled={compacting}
          className="shrink-0 whitespace-nowrap rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover disabled:opacity-50"
        >
          {compacting ? copy.compacting : copy.compactNow}
        </button>
      </div>
    </div>
  );
}

/** Anello con la percentuale; al clic apre la scomposizione. */
export function ContextRing({
  usage,
  copy,
  locale,
  compacting,
  onCompact,
}: {
  usage: ContextUsage;
  copy: Copy;
  locale: string;
  compacting: boolean;
  onCompact: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !root.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const percent = percentOf(usage);
  const radius = 6;
  const length = 2 * Math.PI * radius;
  const label = fill(copy.indicator, { percent });
  const tone = usage.ratio >= COMPACT_THRESHOLD ? "text-amber-500" : "text-[var(--ink-muted)]";
  return (
    <div ref={root} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        aria-expanded={open}
        title={label}
        className={`touch-target flex h-8 items-center gap-1 rounded-full px-1.5 text-[11px] tabular-nums transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] ${tone}`}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
          <circle
            cx="8"
            cy="8"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={`${(percent / 100) * length} ${length}`}
            transform="rotate(-90 8 8)"
          />
        </svg>
        <span className="max-sm:hidden">{percent}%</span>
      </button>
      {open && (
        <div className="absolute bottom-full end-0 z-50 mb-2 w-72 rounded-xl border border-line surface-raised p-3 shadow-lg">
          <ContextBreakdown usage={usage} copy={copy} locale={locale} compacting={compacting} onCompact={onCompact} />
        </div>
      )}
    </div>
  );
}
