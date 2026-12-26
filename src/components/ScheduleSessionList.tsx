"use client";

/**
 * Sessioni recenti di un'azione pianificata: una riga per esecuzione, che
 * apre il Replay passo-passo. Usata dalla chat e dalla pagina Automazioni.
 */
import Link from "next/link";
import { ChevronRight } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import RunsStatusBadge, { runStatusLabel } from "@/components/RunsStatusBadge";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import type { ScheduleSession } from "@/lib/agents/schedule-sessions";

function duration(s: ScheduleSession): string {
  if (!s.started_at || !s.finished_at) return "";
  const sec = (Date.parse(s.finished_at) - Date.parse(s.started_at)) / 1000;
  if (!Number.isFinite(sec) || sec < 0) return "";
  return sec < 60 ? `${Math.max(1, Math.round(sec))} s` : `${Math.round(sec / 60)} min`;
}

export default function ScheduleSessionList({ sessions }: { sessions: ScheduleSession[] }) {
  const { dict, locale } = useLanguage();
  const copy = chatToolsCopy(locale).scheduled;
  const t = dict.agentRuns;

  return (
    <div>
      <p className="text-[11px] font-bold text-[var(--ink-faint)]">{copy.sessions}</p>
      {sessions.length === 0 ? (
        <p className="mt-1 text-xs text-[var(--ink-faint)]">{copy.noSessions}</p>
      ) : (
        <ol className="mt-1.5 overflow-hidden rounded-xl border border-line-hair">
          {sessions.map((s, i) => (
            <li key={s.id} className={i > 0 ? "border-t border-line-hair" : ""}>
              <Link
                href={`/dashboard/runs/${s.id}`}
                className="flex items-center gap-3 px-3 py-2 text-xs transition-colors hover:surface-hover-sunken focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-400"
              >
                <RunsStatusBadge status={s.status} label={runStatusLabel(t, s.status)} />
                <span className="tabular-nums text-[var(--ink-quiet)]">
                  {s.started_at
                    ? new Date(s.started_at).toLocaleString(locale, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </span>
                <span className="hidden truncate text-[var(--ink-faint)] sm:inline">
                  {s.trigger === "schedule" ? t.triggerSchedule : t.triggerManual}
                </span>
                <span className="ms-auto tabular-nums text-[var(--ink-faint)]">{duration(s)}</span>
                <ChevronRight size={13} className="shrink-0 text-neutral-600" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
