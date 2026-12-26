"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Repeat, X } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { CalendarEvent, Project } from "@/lib/command-center/mock";
import { useStore } from "./store";
import { AGENT_TINT, AgentAvatar, AgentName, btn, panel } from "./ui";

type Mode = "day" | "week" | "month";
const DAY = 86_400_000;
const FIRST_HOUR = 6;
const LAST_HOUR = 24;
const ROW = 48; // px per ora

function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function startOfWeek(ts: number) {
  const d = new Date(startOfDay(ts));
  return d.getTime() - ((d.getDay() + 6) % 7) * DAY;
}
function addDays(ts: number, n: number) {
  const d = new Date(ts);
  d.setDate(d.getDate() + n);
  return d.getTime();
}
/** Valore per <input type="datetime-local"> nell'ora locale. */
function toLocalInput(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function CalendarView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const { locale } = useLanguage();
  const { data } = useStore();
  const [mode, setMode] = useState<Mode>("week");
  const [anchor, setAnchor] = useState(() => Date.now());
  const [openId, setOpenId] = useState<string | null>(null);
  const [nowMs] = useState(() => Date.now());
  const events = data.events.filter((e) => e.projectId === project.id);
  const open = events.find((e) => e.id === openId) ?? null;

  const move = (dir: 1 | -1) => {
    if (mode === "day") setAnchor((a) => addDays(a, dir));
    else if (mode === "week") setAnchor((a) => addDays(a, 7 * dir));
    else
      setAnchor((a) => {
        const d = new Date(a);
        d.setDate(1);
        d.setMonth(d.getMonth() + dir);
        return d.getTime();
      });
  };

  const title =
    mode === "month"
      ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(anchor)
      : mode === "day"
        ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(anchor)
        : (() => {
            const s = startOfWeek(anchor);
            const f = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
            return `${f.format(s)} – ${f.format(addDays(s, 6))}`;
          })();

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button type="button" className={btn.ghost} onClick={() => setAnchor(Date.now())}>{copy.calendar.today}</button>
          <button type="button" className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-200/60" onClick={() => move(-1)} aria-label={copy.calendar.prev}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-200/60" onClick={() => move(1)} aria-label={copy.calendar.next}>
            <ChevronRight size={16} />
          </button>
        </div>
        <h2 className="text-base font-semibold capitalize tracking-tight" aria-live="polite">{title}</h2>
        <div role="tablist" aria-label={copy.calendar.title} className="ml-auto inline-flex rounded-lg border border-zinc-200 bg-white p-0.5">
          {(["day", "week", "month"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-md px-2.5 py-1 text-sm transition-colors ${mode === m ? "bg-zinc-950 text-fixed-white" : "text-zinc-600 hover:text-zinc-950"}`}
            >
              {copy.calendar[m]}
            </button>
          ))}
        </div>
      </div>

      <div className={`${panel} overflow-hidden`}>
        {mode === "month" ? (
          <MonthGrid now={nowMs} anchor={anchor} events={events} copy={copy} locale={locale} onOpen={setOpenId} />
        ) : (
          <TimeGrid now={nowMs} days={mode === "day" ? [startOfDay(anchor)] : Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i))} events={events} locale={locale} onOpen={setOpenId} />
        )}
      </div>

      {open && <EventDialog key={open.id} e={open} copy={copy} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function EventChip({ e, onOpen, compact }: { e: CalendarEvent; onOpen: (id: string) => void; compact?: boolean }) {
  const tint = AGENT_TINT[e.agent] ?? "#52525b";
  const time = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(e.at);
  return (
    <button
      type="button"
      onClick={() => onOpen(e.id)}
      className={`group block w-full overflow-hidden rounded-md border-l-[3px] text-left transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-brand-500 ${compact ? "px-1.5 py-0.5" : "h-full px-2 py-1"} ${e.paused ? "opacity-55" : ""}`}
      style={{
        borderColor: tint,
        background: e.paused
          ? "repeating-linear-gradient(135deg,#f4f4f5 0 6px,#ececef 6px 12px)"
          : `color-mix(in srgb, ${tint} 11%, white)`,
      }}
    >
      <span className="flex items-center gap-1 text-[11px] tabular-nums text-zinc-500">
        {time}
        {e.repeat && <Repeat size={10} aria-hidden />}
        {e.paused && <Pause size={10} aria-hidden />}
      </span>
      <span className={`block truncate text-xs font-medium text-zinc-900 ${e.paused ? "line-through decoration-zinc-400" : ""}`}>{e.title}</span>
    </button>
  );
}

function TimeGrid({ now: nowMs, days, events, locale, onOpen }: { now: number; days: number[]; events: CalendarEvent[]; locale: string; onOpen: (id: string) => void }) {
  const today = startOfDay(nowMs);
  const head = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" });
  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i);
  const scroller = useRef<HTMLDivElement>(null);
  const nowTop = ((new Date(nowMs).getHours() + new Date(nowMs).getMinutes() / 60) - FIRST_HOUR) * ROW;
  useEffect(() => {
    scroller.current?.scrollTo({ top: Math.max(0, nowTop - ROW * 2) });
  }, [nowTop]);
  const cols = `56px repeat(${days.length}, minmax(${days.length > 1 ? 110 : 0}px, 1fr))`;
  return (
    <div className="overflow-x-auto">
      <div className="min-w-fit">
        <div className="grid border-b border-zinc-200 bg-zinc-50/60" style={{ gridTemplateColumns: cols }}>
          <div />
          {days.map((d) => (
            <div key={d} className={`px-2 py-2 text-xs capitalize ${d === today ? "font-semibold text-brand-500" : "text-zinc-500"}`}>
              {head.format(d)}
            </div>
          ))}
        </div>
        <div ref={scroller} className="max-h-[560px] overflow-y-auto">
          <div className="relative grid" style={{ gridTemplateColumns: cols }}>
            <div>
              {hours.map((h) => (
                <div key={h} className="relative text-right text-[11px] tabular-nums text-zinc-400" style={{ height: ROW }}>
                  <span className="absolute -top-2 right-2">{h > FIRST_HOUR ? `${String(h).padStart(2, "0")}:00` : ""}</span>
                </div>
              ))}
            </div>
            {days.map((d) => {
              const dayEvents = events.filter((e) => e.at >= d && e.at < d + DAY);
              return (
                <div key={d} className={`relative border-l border-zinc-100 ${d === today ? "bg-brand-50/30" : ""}`}>
                  {hours.map((h) => (
                    <div key={h} className="border-t border-zinc-100" style={{ height: ROW }} />
                  ))}
                  {dayEvents.map((e) => {
                    const dt = new Date(e.at);
                    const top = Math.max(0, (dt.getHours() + dt.getMinutes() / 60 - FIRST_HOUR) * ROW);
                    const height = Math.max(42, (e.minutes / 60) * ROW);
                    return (
                      <div key={e.id} className="absolute inset-x-1" style={{ top: top + 1, height: height - 2 }}>
                        <EventChip e={e} onOpen={onOpen} />
                      </div>
                    );
                  })}
                  {d === today && nowTop > 0 && nowTop < hours.length * ROW && (
                    <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: nowTop }} aria-hidden>
                      <span className="-ml-1 h-2 w-2 rounded-full bg-[#dc2626]" />
                      <span className="h-px flex-1 bg-[#dc2626]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthGrid({
  now, anchor, events, copy, locale, onOpen,
}: { now: number; anchor: number; events: CalendarEvent[]; copy: CommandCenterCopy; locale: string; onOpen: (id: string) => void }) {
  const first = new Date(anchor);
  first.setDate(1);
  const month = first.getMonth();
  const start = startOfWeek(first.getTime());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const today = startOfDay(now);
  const wd = new Intl.DateTimeFormat(locale, { weekday: "short" });
  return (
    <div>
      <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50/60">
        {cells.slice(0, 7).map((d) => (
          <div key={d} className="px-2 py-2 text-xs capitalize text-zinc-500">{wd.format(d)}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          const list = events.filter((e) => e.at >= d && e.at < d + DAY).sort((a, b) => a.at - b.at);
          const out = new Date(d).getMonth() !== month;
          return (
            <div key={d} className={`min-h-[104px] border-zinc-100 p-1.5 ${i % 7 ? "border-l" : ""} ${i >= 7 ? "border-t" : ""} ${out ? "bg-zinc-50/70" : ""}`}>
              <div className={`mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px] tabular-nums ${d === today ? "bg-brand-500 font-semibold text-fixed-white" : out ? "text-zinc-300" : "text-zinc-500"}`}>
                {new Date(d).getDate()}
              </div>
              <div className="space-y-0.5">
                {list.slice(0, 2).map((e) => (
                  <EventChip key={e.id} e={e} onOpen={onOpen} compact />
                ))}
                {list.length > 2 && <div className="px-1 text-[11px] text-zinc-500">{t(copy.calendar.more, { n: String(list.length - 2) })}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EventDialog({ e, copy, onClose }: { e: CalendarEvent; copy: CommandCenterCopy; onClose: () => void }) {
  const { locale } = useLanguage();
  const { updateEvent, notify } = useStore();
  const [when, setWhen] = useState(toLocalInput(e.at));
  const [instructions, setInstructions] = useState(e.instructions);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const save = () => {
    const at = new Date(when).getTime();
    updateEvent(e.id, { at: Number.isNaN(at) ? e.at : at, instructions });
    notify(copy.calendar.savedToast);
    onClose();
  };
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(ev) => ev.target === ref.current && onClose()}
      className="cc-pop m-auto w-[min(440px,calc(100vw-32px))] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl shadow-zinc-950/20 backdrop:bg-zinc-950/30"
      aria-labelledby="cc-ev-title"
    >
      <div className="flex items-start gap-3 border-b border-zinc-100 px-5 py-4">
        <AgentAvatar slug={e.agent} size={32} />
        <div className="min-w-0 flex-1">
          <h3 id="cc-ev-title" className="text-sm font-semibold leading-snug">{e.title}</h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            <AgentName slug={e.agent} locale={locale} />
          </p>
        </div>
        <button type="button" onClick={onClose} className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900" aria-label={copy.calendar.close}>
          <X size={16} />
        </button>
      </div>
      <div className="space-y-4 px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <Repeat size={13} className="text-zinc-400" />
          {e.repeat ?? copy.calendar.once}
        </div>
        <label className="block">
          <span className="text-xs font-medium text-zinc-600">{copy.calendar.when}</span>
          <input
            type="datetime-local"
            value={when}
            onChange={(ev) => setWhen(ev.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-zinc-600">{copy.calendar.instructions}</span>
          <textarea
            value={instructions}
            onChange={(ev) => setInstructions(ev.target.value)}
            rows={4}
            className="mt-1 w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm leading-relaxed outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
      </div>
      <div className="flex items-center gap-2 border-t border-zinc-100 px-5 py-3">
        <button
          type="button"
          className={btn.ghost}
          onClick={() => {
            updateEvent(e.id, { paused: !e.paused });
            notify(e.paused ? copy.calendar.resumedToast : copy.calendar.pausedToast);
            onClose();
          }}
        >
          {e.paused ? <Play size={13} /> : <Pause size={13} />}
          {e.paused ? copy.calendar.resume : copy.calendar.pause}
        </button>
        <button type="button" className={`${btn.primary} ml-auto`} onClick={save}>
          {copy.calendar.save}
        </button>
      </div>
    </dialog>
  );
}
