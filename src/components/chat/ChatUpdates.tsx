"use client";

/**
 * Header della chat: "Novità" con il popup degli ultimi aggiornamenti e, dentro
 * il programma desktop, il pulsante per installare una nuova versione.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Download, Loader2, Megaphone, X } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { CHANGELOG_ENTRIES } from "@/content/changelog/entries";
import { useChangelogStatus } from "@/hooks/useChangelogStatus";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { t } from "@/lib/i18n/interpolate";
import { isNewerVersion } from "@/lib/desktop-release";
import { UPDATES_COPY } from "./updates-copy";

/** Voci nel popup: le altre stanno nella pagina delle novità. */
const SHOWN = 6;

function UpdateButton() {
  const { locale } = useLanguage();
  const copy = UPDATES_COPY[locale];
  const [release, setRelease] = useState<{ version: string; pageUrl: string } | null>(null);
  const [phase, setPhase] = useState<"idle" | "downloading" | "restarting" | "failed">("idle");
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const current = window.agentcloud?.versions?.app;
    if (!current) return;
    // Il programma resta aperto per giorni: si ricontrolla ogni ora.
    const check = () =>
      fetch("/api/desktop/latest")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { version: string | null; pageUrl: string | null } | null) => {
          if (data?.version && data.pageUrl && isNewerVersion(data.version, current)) {
            setRelease({ version: data.version, pageUrl: data.pageUrl });
          }
        })
        .catch(() => {});
    void check();
    const timer = window.setInterval(check, 3_600_000);
    const off = window.agentcloud?.update?.onProgress(setPercent);
    return () => {
      window.clearInterval(timer);
      off?.();
    };
  }, []);

  if (!release) return null;

  async function update() {
    const bridge = window.agentcloud;
    if (!release || !bridge) return;
    // Programmi fino alla 0.7: non sanno aggiornarsi da soli, si apre il download.
    if (!bridge.update) return void bridge.openExternal(release.pageUrl);
    setPercent(0);
    setPhase("downloading");
    const result = await bridge.update.install().catch(() => ({ ok: false as const, error: "failed" }));
    if (result.ok) return setPhase("restarting");
    if (result.error === "unsupported") {
      setPhase("idle");
      return void bridge.openExternal(release.pageUrl);
    }
    setPhase("failed");
  }

  const busy = phase === "downloading" || phase === "restarting";
  const label =
    phase === "downloading" ? t(copy.downloading, { percent: String(percent) })
    : phase === "restarting" ? copy.restarting
    : phase === "failed" ? copy.failed
    : copy.update;
  return (
    <button
      type="button"
      onClick={() => void update()}
      disabled={busy}
      title={t(copy.updateTitle, { version: release.version })}
      className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-500 px-3 text-xs font-bold tabular-nums text-[var(--ink)] transition-colors enabled:hover:bg-brand-400"
    >
      {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Download size={14} aria-hidden />}
      <span aria-live="polite">{label}</span>
    </button>
  );
}

function NewsDialog({ onClose }: { onClose: () => void }) {
  const { dict, locale } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);
  const title = dict.navbar.resources.changelog.label;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      opener?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 overlay-mid backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative flex max-h-[80dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-base font-bold text-[var(--ink)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="touch-target flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 divide-y divide-[var(--line,rgba(127,127,127,0.2))] overflow-y-auto overscroll-contain px-5">
          {CHANGELOG_ENTRIES.slice(0, SHOWN).map((entry) => (
            <article key={entry.id} className="py-5">
              <time dateTime={entry.isoDate} className="text-xs text-[var(--ink-faint)]">
                {new Date(`${entry.isoDate}T12:00:00`).toLocaleDateString(DATE_LOCALES[locale], { day: "numeric", month: "long", year: "numeric" })}
              </time>
              {/* Le voci pubbliche sono scritte solo in inglese. */}
              <div lang="en" dir="ltr">
                <h3 className="mt-1 text-sm font-bold text-[var(--ink)]">{entry.title}</h3>
                <ul className="mt-3 list-disc space-y-2 ps-4 text-sm leading-relaxed text-[var(--ink-muted)] marker:text-[var(--ink-faint)]">
                  {entry.changes.map((change, i) => (
                    <li key={i}>{typeof change === "string" ? change : change.text}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <Link href="/changelog" className="flex items-center justify-center gap-1.5 border-t border-line px-5 py-3 text-sm font-semibold text-[var(--ink)] hover:surface-tint-soft-hover">
          {UPDATES_COPY[locale].allNews}
          <ArrowRight size={14} className="rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </div>,
    document.body,
  );
}

export default function ChatUpdates() {
  const { dict } = useLanguage();
  const { hasNewEntries, markChangelogSeen } = useChangelogStatus();
  const [open, setOpen] = useState(false);
  const label = dict.navbar.resources.changelog.label;
  return (
    <>
      <UpdateButton />
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          void markChangelogSeen();
        }}
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        className="touch-target relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-semibold text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
      >
        <Megaphone size={15} aria-hidden />
        <span className="hidden md:inline">{label}</span>
        {hasNewEntries && <span aria-hidden className="absolute end-0.5 top-0.5 h-2 w-2 rounded-full bg-brand-500" />}
      </button>
      {open && <NewsDialog onClose={() => setOpen(false)} />}
    </>
  );
}
