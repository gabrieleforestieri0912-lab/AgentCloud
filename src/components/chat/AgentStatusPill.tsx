"use client";

/**
 * Stato dell'agente nell'intestazione della chat.
 *
 * Sostituisce l'etichetta col nome dell'agente quando ne è selezionato uno
 * attivo sull'account: accanto al nome un punto colorato dice com'è andata
 * l'ultima esecuzione automatica, e il bottone ▶ la rilancia subito
 * ("Esegui ora"). Il pannello che si apre dal nome mostra dettagli,
 * prossima esecuzione e, senza automazioni, il link per crearne una.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, CalendarPlus, Loader2, Play } from "@/components/icons";
import type { Locale } from "@/lib/i18n/constants";
import { agentOpsCopy } from "@/lib/i18n/agent-ops";

type Schedule = { id: string; name: string; status: string; next_run_at: string | null };
type LastRun = {
  id: string;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  errore: string | null;
};

type Props = {
  agentSlug: string;
  agentName: string;
  locale: Locale;
  onCreateSchedule: () => void;
};

const DOT: Record<string, string> = {
  succeeded: "bg-emerald-400",
  completed: "bg-emerald-400",
  failed: "bg-red-400",
  waiting_approval: "bg-amber-400",
  running: "bg-sky-400",
  queued: "bg-sky-400",
  cancelled: "bg-neutral-400",
};

function relative(iso: string | null, locale: string): string {
  if (!iso) return "";
  const diffSec = (new Date(iso).getTime() - Date.now()) / 1000;
  if (!Number.isFinite(diffSec)) return "";
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(Math.round(diffSec), "second");
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  return rtf.format(Math.round(diffSec / 86400), "day");
}

export default function AgentStatusPill({ agentSlug, agentName, locale, onCreateSchedule }: Props) {
  const copy = agentOpsCopy(locale).status;
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [lastRun, setLastRun] = useState<LastRun | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/agents/status?agent=${encodeURIComponent(agentSlug)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { schedules?: Schedule[]; lastRun?: LastRun | null };
      setSchedules(data.schedules ?? []);
      setLastRun(data.lastRun ?? null);
    } catch {
      // Rete assente: la pillola resta col solo nome.
    } finally {
      setLoaded(true);
    }
  }, [agentSlug]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  // Click fuori ed Esc chiudono il pannello.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function runNow(scheduleId: string) {
    setBusy(scheduleId);
    setMessage(null);
    try {
      const res = await fetch(`/api/agents/schedules/${scheduleId}/run-now`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        const text =
          data.error === "rate_limited"
            ? copy.errorRateLimited
            : data.error === "job_already_active"
              ? copy.errorBusy
              : copy.errorGeneric;
        setMessage({ tone: "error", text });
        return;
      }
      setMessage({ tone: "ok", text: copy.started });
      setOpen(false);
      void load();
    } catch {
      setMessage({ tone: "error", text: copy.errorGeneric });
    } finally {
      setBusy(null);
    }
  }

  const statusLabel = (status: string): string =>
    ({
      succeeded: copy.statusSucceeded,
      completed: copy.statusSucceeded,
      failed: copy.statusFailed,
      running: copy.statusRunning,
      waiting_approval: copy.statusWaiting,
      queued: copy.statusQueued,
      cancelled: copy.statusCancelled,
    })[status] ?? status;

  const lastWhen = lastRun ? relative(lastRun.finished_at ?? lastRun.started_at, locale) : "";
  const summary = lastRun ? `${statusLabel(lastRun.status)} · ${lastWhen}` : copy.never;
  const next = schedules.find((s) => s.status === "active" && s.next_run_at);
  const single = schedules.length === 1 ? schedules[0] : null;

  return (
    <div ref={ref} className="flex min-w-0 items-center gap-1 sm:relative sm:shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        title={`${copy.lastRun}: ${summary}`}
        className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-bold text-brand-300 transition-colors hover:bg-brand-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Bot size={10} className="shrink-0" aria-hidden />
        <span className="truncate">{agentName}</span>
        {loaded && lastRun && (
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${DOT[lastRun.status] ?? "bg-neutral-400"}`} />
        )}
        {loaded && (
          <span className="hidden font-semibold text-[var(--ink-faint)] md:inline">{summary}</span>
        )}
      </button>
      {loaded && schedules.length > 0 && (
        <button
          type="button"
          onClick={() => (single ? void runNow(single.id) : setOpen(true))}
          disabled={busy !== null}
          aria-label={copy.runNow}
          title={copy.runNow}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50"
        >
          {busy ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <Play size={12} aria-hidden />}
        </button>
      )}
      {message && !open && (
        <span
          role="status"
          className={`menu-panel absolute start-0 top-full z-modal mt-2 max-w-[80vw] px-2.5 py-1.5 text-[11px] font-semibold ${message.tone === "ok" ? "text-emerald-300" : "text-red-300"}`}
        >
          {message.text}
        </span>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={agentName}
          className="menu-panel absolute start-0 top-full z-modal mt-2 w-72 p-3"
        >
          <p className="text-[11px] font-semibold text-[var(--ink-faint)]">{copy.lastRun}</p>
          {lastRun ? (
            <div className="mt-0.5">
              <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--ink)]">
                <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[lastRun.status] ?? "bg-neutral-400"}`} />
                {statusLabel(lastRun.status)}
                <span className="font-semibold text-[var(--ink-faint)]">· {lastWhen}</span>
              </p>
              {lastRun.status === "failed" && lastRun.errore && (
                <p className="mt-1 line-clamp-2 text-xs text-red-300">{lastRun.errore}</p>
              )}
              <Link
                href={`/dashboard/runs/${lastRun.id}`}
                className="mt-1 inline-block text-xs font-bold text-[var(--ink-muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
              >
                {copy.viewRun}
              </Link>
            </div>
          ) : (
            <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{copy.never}</p>
          )}

          {next?.next_run_at && (
            <p className="mt-3 text-xs text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink-faint)]">{copy.nextRun}: </span>
              {next.name} · {relative(next.next_run_at, locale)}
            </p>
          )}

          <div className="mt-3 border-t border-line-hair pt-3">
            {schedules.length === 0 ? (
              <>
                <p className="text-xs text-[var(--ink-muted)]">{copy.noSchedule}</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onCreateSchedule();
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-brand-400"
                >
                  <CalendarPlus size={13} aria-hidden /> {copy.createSchedule}
                </button>
              </>
            ) : (
              <>
                {schedules.length > 1 && (
                  <p className="mb-1.5 text-[11px] font-semibold text-[var(--ink-faint)]">{copy.chooseSchedule}</p>
                )}
                <ul className="space-y-1">
                  {schedules.map((s) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--ink)]">{s.name}</span>
                      <button
                        type="button"
                        onClick={() => void runNow(s.id)}
                        disabled={busy !== null}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:bg-brand-400 disabled:opacity-50"
                      >
                        {busy === s.id ? <Loader2 size={11} className="animate-spin" aria-hidden /> : <Play size={11} aria-hidden />}
                        {busy === s.id ? copy.running : copy.runNow}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
