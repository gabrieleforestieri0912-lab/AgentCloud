"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { UsageWindow, UsageWindows } from "@/lib/billing/usage-windows";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";

/** Risposta di /api/agent/limit, ridotta a quello che serve al pannello. */
export type UsageLimits = {
  windows: (UsageWindows & { planName: string | null }) | null;
  trial: { used: number; limit: number; endsAt: string; expired: boolean } | null;
  /** Admin e beta: i limiti si vedono ma non bloccano. */
  unenforced: boolean;
};

const RADIUS = 7;
const LENGTH = 2 * Math.PI * RADIUS;
const percentOf = (ratio: number) => Math.min(100, Math.floor(ratio * 100));

function LimitRow({ label, detail, ratio }: { label: string; detail: string; ratio: number }) {
  const percent = percentOf(ratio);
  const tone = ratio >= 1 ? "bg-red-500" : ratio >= 0.8 ? "bg-amber-500" : "bg-brand-500";
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
        <span className="text-[var(--ink)]">{label}</span>
        <span className="ms-auto text-[var(--ink-muted)]">
          {detail}
          <span className="ms-2 tabular-nums">{percent}%</span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-1.5 h-1 overflow-hidden rounded-full surface-tint-soft"
      >
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** Anello accanto all'account; al clic apre i limiti del piano, come su Claude. */
export default function UsageMeter({ limits, onOpen }: { limits: UsageLimits | null; onOpen: () => void }) {
  const { locale } = useLanguage();
  const copy = usageMeterCopy(locale);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Ospiti: nessun account, nessun limite da mostrare qui.
  if (!limits || (!limits.windows && !limits.trial && !limits.unenforced)) return null;
  const { windows, trial, unenforced } = limits;

  const ratio = windows
    ? Math.max(windows.session.ratio, windows.weekly.ratio)
    : trial
      ? trial.used / trial.limit
      : 0;
  const label = copy.button.replace("{percent}", String(percentOf(ratio)));
  const tone = ratio >= 1 ? "text-red-500" : ratio >= 0.8 ? "text-amber-500" : "text-brand-500";

  const format = (template: string, iso: string, options: Intl.DateTimeFormatOptions) =>
    template.replace("{date}", new Date(iso).toLocaleString(DATE_LOCALES[locale], options));
  const resetText = (window: UsageWindow, template: string, options: Intl.DateTimeFormatOptions) =>
    window.resetAt ? format(template, window.resetAt, options) : copy.notStarted;
  const time = { hour: "2-digit", minute: "2-digit" } as const;
  const title = trial ? copy.trialTitle : windows?.planName ? `${copy.title} · ${windows.planName}` : copy.title;

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => {
          if (!open) onOpen();
          setOpen(!open);
        }}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={label}
        className={`touch-target flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover ${open ? "surface-tint-soft" : ""}`}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className={tone}>
          <circle cx="9" cy="9" r={RADIUS} fill="none" stroke="var(--ink-faint)" strokeOpacity="0.4" strokeWidth="2" />
          {ratio > 0 && (
            <circle
              cx="9"
              cy="9"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={`${Math.min(1, ratio) * LENGTH} ${LENGTH}`}
              transform="rotate(-90 9 9)"
            />
          )}
        </svg>
      </button>
      {open &&
        createPortal(
          <>
            <div className="fixed inset-0 z-header" onClick={() => setOpen(false)} />
            <div
              role="dialog"
              aria-label={title}
              className="menu-panel fixed bottom-[68px] start-2 z-modal w-[380px] max-w-[calc(100vw-1rem)] space-y-4 p-4"
            >
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="text-[var(--ink-muted)]">{title}</span>
                <Link href="/dashboard" className="flex shrink-0 items-center gap-1 text-[var(--ink)] hover:underline">
                  {copy.seeAll}
                  <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
              </div>
              {windows && (
                <>
                  <LimitRow
                    label={copy.session}
                    detail={resetText(windows.session, copy.resetsAt, time)}
                    ratio={windows.session.ratio}
                  />
                  <LimitRow
                    label={copy.weekly}
                    detail={resetText(windows.weekly, copy.resetsOn, { weekday: "short", ...time })}
                    ratio={windows.weekly.ratio}
                  />
                </>
              )}
              {trial && (
                <LimitRow
                  label={copy.trialCredits}
                  detail={
                    trial.expired
                      ? copy.trialEnded
                      : format(copy.trialEnds, trial.endsAt, { day: "numeric", month: "short" })
                  }
                  ratio={trial.used / trial.limit}
                />
              )}
              {unenforced && <p className="text-[12px] text-[var(--ink-muted)]">{copy.unenforced}</p>}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
