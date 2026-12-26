"use client";

/**
 * "Nuova automazione" aperta dalla chat (menu "+" o comando /pianifica).
 *
 * Crea la stessa pianificazione della pagina Automazioni, senza lasciare la
 * chat: le istruzioni arrivano già compilate dalla conversazione e l'utente
 * sceglie solo agente e frequenza. Il salvataggio passa da
 * POST /api/agents/schedules, quindi valgono le stesse regole del server
 * (frequenza minima, agente attivo, tetto di automazioni).
 */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Check, Clock, Info, X } from "@/components/icons";
import { t } from "@/lib/i18n/interpolate";
import { recipeAgentCopy } from "@/lib/automation-recipes";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import {
  SCHEDULE_TIMEZONES,
  cronFromTiming,
  defaultScheduleTimezone,
  weekdayNames,
  type SchedulePreset,
} from "@/lib/agents/schedule-draft";

export type AutomationRequest = {
  preset: Exclude<SchedulePreset, "custom">;
  weekday?: number;
  name: string;
  instructions: string;
  /** Le istruzioni sono state ricavate dalla chat (mostra l'avviso). */
  fromChat: boolean;
  agentSlug?: string;
  /** Orario proposto (HH:MM); default 09:00. */
  time?: string;
  /**
   * Agente per cui è pensata la richiesta (ricette): se l'utente non lo ha
   * attivo, il dialog lo dice e porta alla sua pagina.
   */
  recommendedAgent?: { slug: string; name: string };
};

type Props = {
  request: AutomationRequest;
  agents: { slug: string; name: string }[];
  isAuthenticated: boolean;
  locale: string;
  copy: ChatToolsCopy["automation"];
  onClose: () => void;
};

const fieldClass =
  "w-full rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500 sm:text-sm";
const labelClass = "mb-1 block text-[11px] font-bold text-[var(--ink-faint)]";

function errorText(code: string, copy: ChatToolsCopy["automation"]): string {
  if (code === "cron_too_frequent") return copy.errorTooFrequent;
  if (code === "agent_not_owned") return copy.errorAgentNotOwned;
  if (code === "instructions_required" || code === "instructions_too_long") return copy.errorInstructions;
  if (code === "name_invalid") return copy.errorName;
  if (code === "schedules_limit") return copy.errorLimit;
  return copy.errorGeneric;
}

export default function AutomationDialog({
  request,
  agents,
  isAuthenticated,
  locale,
  copy,
  onClose,
}: Props) {
  const [name, setName] = useState(request.name.slice(0, 120));
  const [agentSlug, setAgentSlug] = useState(
    agents.find((a) => a.slug === request.agentSlug)?.slug ?? agents[0]?.slug ?? "",
  );
  const [instructions, setInstructions] = useState(request.instructions);
  const [preset, setPreset] = useState<AutomationRequest["preset"]>(request.preset);
  const [time, setTime] = useState(request.time ?? "09:00");
  const [weekday, setWeekday] = useState(request.weekday ?? 1);
  const [timezone, setTimezone] = useState(defaultScheduleTimezone);
  const [preview, setPreview] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const cron = useMemo(
    () => cronFromTiming({ preset, time, weekday, cron: "" }),
    [preset, time, weekday],
  );
  const days = useMemo(() => weekdayNames(locale), [locale]);

  // Anteprima delle prossime esecuzioni: la calcola il server con lo stesso
  // modulo dello scheduler, così ciò che si vede è ciò che succederà.
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      fetch(
        `/api/agents/schedules/preview?cron=${encodeURIComponent(cron)}&timezone=${encodeURIComponent(timezone)}`,
      )
        .then((r) => (r.ok ? r.json() : { upcoming: [] }))
        .then((data: { upcoming?: string[] }) => {
          if (!cancelled) setPreview((data.upcoming ?? []).slice(0, 3));
        })
        .catch(() => {
          if (!cancelled) setPreview([]);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cron, timezone, isAuthenticated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit() {
    if (!name.trim()) return setError(copy.errorName);
    if (!instructions.trim()) return setError(copy.errorInstructions);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/agents/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), agentSlug, instructions: instructions.trim(), cron, timezone }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(errorText(String(data.error ?? ""), copy));
        return;
      }
      setCreated(true);
    } catch {
      setError(copy.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  const presets: [AutomationRequest["preset"], string][] = [
    ["daily", copy.daily],
    ["weekdays", copy.weekdays],
    ["weekly", copy.weekly],
    ["hourly", copy.hourly],
  ];

  const formatRun = (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString(locale, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: timezone });
  };

  let body: React.ReactNode;
  if (!isAuthenticated) {
    body = (
      <div className="mt-4 space-y-3 text-sm text-[var(--ink-muted)]">
        <p>{copy.loginRequired}</p>
        <Link href="/login?next=/chat" className="inline-flex rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-[var(--ink)] hover:bg-brand-400">
          {copy.login}
        </Link>
      </div>
    );
  } else if (agents.length === 0) {
    const rec = request.recommendedAgent;
    body = (
      <div className="mt-4 space-y-3 text-sm text-[var(--ink-muted)]">
        <p>{copy.noAgents}</p>
        <div className="flex flex-wrap gap-2">
          {rec && (
            <Link href={`/agents/${rec.slug}`} className="inline-flex rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-[var(--ink)] hover:bg-brand-400">
              {t(recipeAgentCopy(locale).activateAgent, { agent: rec.name })}
            </Link>
          )}
          <Link
            href="/agents"
            className={
              rec
                ? "inline-flex rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
                : "inline-flex rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
            }
          >
            {copy.browseAgents}
          </Link>
        </div>
      </div>
    );
  } else if (created) {
    body = (
      <div className="mt-4 space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <Check size={16} className="text-emerald-400" /> {copy.created}
        </p>
        <p className="text-sm text-[var(--ink-muted)]">{copy.createdHint}</p>
        <div className="flex gap-2">
          <Link href="/dashboard/schedules" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-[var(--ink)] hover:bg-brand-400">
            {copy.openSchedules}
          </Link>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-2 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]">
            {copy.close}
          </button>
        </div>
      </div>
    );
  } else {
    body = (
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {request.recommendedAgent &&
          !agents.some((a) => a.slug === request.recommendedAgent?.slug) && (
            <p className="flex items-start gap-2 rounded-xl border border-line-hair surface-sunken-50 px-3 py-2 text-xs leading-5 text-[var(--ink-muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--ink-faint)]" aria-hidden />
              <span>
                {t(recipeAgentCopy(locale).needsAgent, { agent: request.recommendedAgent.name })}{" "}
                <Link href={`/agents/${request.recommendedAgent.slug}`} className="font-bold text-[var(--ink)] underline underline-offset-2">
                  {t(recipeAgentCopy(locale).activateAgent, { agent: request.recommendedAgent.name })}
                </Link>
              </span>
            </p>
          )}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>{copy.name}</span>
            <input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder={copy.namePlaceholder} className={fieldClass} />
          </label>
          <label className="block">
            <span className={labelClass}>{copy.agent}</span>
            <select value={agentSlug} onChange={(e) => setAgentSlug(e.target.value)} className={fieldClass}>
              {agents.map((a) => (
                <option key={a.slug} value={a.slug}>{a.name}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className={labelClass}>{copy.instructions}</span>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={copy.instructionsPlaceholder}
            rows={4}
            maxLength={8000}
            className={`${fieldClass} resize-y leading-relaxed`}
          />
          {request.fromChat && instructions && (
            <span className="mt-1 block text-[11px] text-[var(--ink-faint)]">{copy.instructionsFromChat}</span>
          )}
        </label>
        <fieldset>
          <legend className={labelClass}>{copy.when}</legend>
          <div className="flex flex-wrap gap-1.5">
            {presets.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={preset === value}
                onClick={() => setPreset(value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  preset === value
                    ? "border-brand-400/60 bg-brand-500/15 text-brand-300"
                    : "border-line text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          {preset !== "hourly" && (
            <label className="block">
              <span className={labelClass}>{copy.time}</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={fieldClass} />
            </label>
          )}
          {preset === "weekly" && (
            <label className="block">
              <span className={labelClass}>{copy.weekday}</span>
              <select value={weekday} onChange={(e) => setWeekday(Number(e.target.value))} className={fieldClass}>
                {days.map((day, i) => (
                  <option key={day} value={i}>{day}</option>
                ))}
              </select>
            </label>
          )}
          <label className="block">
            <span className={labelClass}>{copy.timezone}</span>
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={fieldClass}>
              {SCHEDULE_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="rounded-xl border border-line surface-sunken-50 px-3 py-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-faint)]">
            <Clock size={12} /> {copy.preview}
          </p>
          {preview === null ? (
            <p className="mt-1 text-xs text-[var(--ink-faint)]">…</p>
          ) : preview.length > 0 ? (
            <ul className="mt-1 space-y-0.5 text-xs text-[var(--ink-muted)]">
              {preview.map((iso) => (
                <li key={iso}>{formatRun(iso)}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-[var(--ink-faint)]">{copy.previewEmpty}</p>
          )}
        </div>
        {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="flex-1 rounded-full bg-brand-500 px-3 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 disabled:opacity-50"
          >
            {busy ? copy.creating : copy.create}
          </button>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-2 text-xs font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]">
            {copy.cancel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="automation-dialog-title">
      <button type="button" aria-label={copy.close} className="absolute inset-0 cursor-default overlay-soft" onClick={onClose} />
      <div className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line surface-raised p-5 shadow-2xl shadow-black/60">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
            <CalendarClock size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="automation-dialog-title" className="text-sm font-bold text-[var(--ink)]">{copy.dialogTitle}</h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{copy.dialogSubtitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={copy.close} className="rounded-lg p-1 text-[var(--ink-faint)] hover:text-[var(--ink)]">
            <X size={16} />
          </button>
        </div>
        {body}
      </div>
    </div>
  );
}
