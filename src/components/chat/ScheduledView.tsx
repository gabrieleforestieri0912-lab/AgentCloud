"use client";

/**
 * Vista "Azioni pianificate" della chat: le automazioni dell'utente con le
 * loro ultime sessioni (run). Stessi dati e stesse regole della pagina
 * Automazioni: GET /api/agents/schedules e POST .../run-now.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, Plus, Rocket } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import ScheduleSessionList from "@/components/ScheduleSessionList";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import type { ScheduleSession } from "@/lib/agents/schedule-sessions";
import type { AgentScheduleRow } from "@/types/agents-db";

type Schedule = AgentScheduleRow & { sessions: ScheduleSession[] };

export type ScheduledViewProps = {
  agentName: (slug: string) => string;
  onNew: () => void;
  /** Cambia quando una nuova azione è stata creata: ricarica la lista. */
  reloadKey: number;
};

export default function ScheduledView({ agentName, onNew, reloadKey }: ScheduledViewProps) {
  const { locale } = useLanguage();
  const copy = chatToolsCopy(locale).scheduled;
  const [schedules, setSchedules] = useState<Schedule[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/agents/schedules", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { schedules?: Schedule[] };
      setSchedules(data.schedules ?? []);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch al mount e dopo una creazione
    void load();
  }, [load, reloadKey]);

  async function runNow(id: string) {
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/agents/schedules/${id}/run-now`, { method: "POST" });
      setNotice(res.ok ? copy.runStarted : copy.runFailed);
      await load();
    } catch {
      setNotice(copy.runFailed);
    } finally {
      setBusyId(null);
    }
  }

  const formatNext = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleString(locale, {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  return (
    <div className="flex-1 overflow-y-auto px-4 pt-20 pb-6 sm:px-6 sm:pt-16">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-hair bg-brand-500/15">
            <CalendarClock size={18} className="text-brand-300" />
          </span>
          <div className="min-w-[13rem] flex-1">
            <h2 className="mb-1 text-xl font-bold text-[var(--ink)]">
              {copy.title}{" "}
              {schedules && schedules.length > 0 && (
                <span className="text-sm text-[var(--ink-faint)]">· {schedules.length}</span>
              )}
            </h2>
            <p className="max-w-prose text-sm text-[var(--ink-faint)]">{copy.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/schedules"
              className="rounded-full border border-line-fine px-3.5 py-2 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:surface-tint-hair-hover"
            >
              {copy.manage}
            </Link>
            <button
              type="button"
              onClick={onNew}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-400"
            >
              <Plus size={13} strokeWidth={2.5} />
              {copy.newAction}
            </button>
          </div>
        </div>

        {notice && (
          <p role="status" className="rounded-xl border border-line-hair surface-sunken-30 px-4 py-2.5 text-xs text-[var(--ink-quiet)]">
            {notice}
          </p>
        )}

        {failed ? (
          <div className="rounded-xl border border-line-hair surface-sunken-30 px-4 py-6 text-center">
            <p className="text-sm text-[var(--ink-quiet)]">{copy.loadError}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-3 rounded-full border border-line-fine px-3.5 py-1.5 text-xs font-bold text-[var(--ink-quiet)] hover:surface-tint-hair-hover"
            >
              {copy.retry}
            </button>
          </div>
        ) : schedules === null ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl border border-line-hair surface-sunken-30" />
            ))}
          </div>
        ) : schedules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-fine px-6 py-12 text-center">
            <CalendarClock size={26} className="mx-auto text-neutral-600" aria-hidden />
            <p className="mt-3 text-sm font-bold text-[var(--ink-quiet)]">{copy.empty}</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--ink-faint)]">{copy.emptyHint}</p>
            <button
              type="button"
              onClick={onNew}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-400"
            >
              <Plus size={13} strokeWidth={2.5} />
              {copy.newAction}
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {schedules.map((s) => (
              <li key={s.id} className="rounded-2xl border border-line-hair surface-sunken-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-[var(--ink)]">{s.name}</h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          s.status === "active"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {s.status === "active" ? copy.active : copy.paused}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-faint)]">
                      {agentName(s.agent_slug)}
                      {s.status === "active" && (
                        <>
                          {" — "}
                          {copy.nextRun}{" "}
                          <span className="tabular-nums text-[var(--ink-quiet)]">{formatNext(s.next_run_at)}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => void runNow(s.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1.5 text-xs font-bold text-brand-300 transition-colors hover:bg-brand-500/25 disabled:opacity-40"
                  >
                    <Rocket size={13} />
                    {copy.runNow}
                  </button>
                </div>
                <div className="mt-3">
                  <ScheduleSessionList sessions={s.sessions} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
