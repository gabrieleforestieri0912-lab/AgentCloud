"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Pause, Play } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { Locale } from "@/lib/i18n/constants";
import { liveActivityPool, type Activity, type Project } from "@/lib/command-center/mock";
import { useStore } from "./store";
import { VisitorsCard } from "./VisitorsView";
import { AgentAvatar, AgentName, StatusBadge, panel, timeAgo } from "./ui";

const FEED_EVERY_MS = 7000;
const RUN_FOR_MS = 4000;

export default function OverviewView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const { locale } = useLanguage();
  const { data, lang, agentState } = useStore();
  const pendingApprovals = data.inbox.filter((m) => m.projectId === project.id && m.draft && m.status === "pending").length;
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const nf = new Intl.NumberFormat(locale);
  const metrics = [
    { label: copy.overview.carts, value: nf.format(project.metrics.carts), sub: project.metrics.cartsValue ? money.format(project.metrics.cartsValue) : copy.overview.last7 },
    { label: copy.overview.tickets, value: nf.format(project.metrics.tickets), sub: copy.overview.last7 },
    { label: copy.overview.hours, value: nf.format(project.metrics.hours), sub: copy.overview.last7 },
  ];
  const [now] = useState(() => Date.now());
  const upcoming = data.events
    .filter((e) => e.projectId === project.id && !e.paused && e.at > now)
    .sort((a, b) => a.at - b.at)
    .slice(0, 4);
  const timeFmt = new Intl.DateTimeFormat(locale, { weekday: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Metriche in una fascia sola: si leggono come una riga, non come quattro card. */}
      <section className={`${panel} grid grid-cols-2 divide-zinc-200 md:grid-cols-4 md:divide-x`} aria-label={copy.overview.title}>
        {metrics.map((m) => (
          <div key={m.label} className="p-4 lg:p-5">
            <div className="text-xs text-zinc-500">{m.label}</div>
            <div className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums">{m.value}</div>
            <div className="mt-1.5 text-xs text-zinc-400">{m.sub}</div>
          </div>
        ))}
        <Link
          href={`/command-center/${project.id}/inbox`}
          className="group p-4 transition-colors hover:bg-[#fffbeb] lg:p-5 focus-visible:outline-2 focus-visible:outline-brand-500"
        >
          <div className="flex items-center gap-1 text-xs text-[#b45309]">
            {copy.overview.approvals}
            <ArrowUpRight size={13} className="opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <div className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[#b45309]">{pendingApprovals}</div>
          <div className="mt-1.5 text-xs text-zinc-400">{copy.overview.openInbox}</div>
        </Link>
      </section>

      <VisitorsCard copy={copy} project={project} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <LiveFeed copy={copy} project={project} lang={lang} />
        <div className="space-y-6">
          <section className={panel}>
            <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.overview.team}</h2>
            <ul className="divide-y divide-zinc-100">
              {project.agents.map((a) => (
                <li key={a.slug} className="flex items-start gap-3 px-4 py-2.5">
                  <AgentAvatar slug={a.slug} size={26} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm">
                      <AgentName slug={a.slug} locale={locale} />
                    </div>
                    <div className="mt-1">
                      <StatusBadge state={agentState(project.id, a.slug, a.state)} copy={copy} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className={panel}>
            <h2 className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 text-sm font-semibold">
              {copy.calendar.title}
              <Link href={`/command-center/${project.id}/calendar`} className="text-xs font-normal text-brand-500 hover:underline">
                {copy.calendar.week}
              </Link>
            </h2>
            {upcoming.length === 0 ? (
              <p className="px-4 py-4 text-sm text-zinc-500">{copy.calendar.noEvents}</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex gap-3 px-4 py-2.5">
                    <AgentAvatar slug={e.agent} size={22} />
                    <div className="min-w-0">
                      <div className="truncate text-sm">{e.title}</div>
                      <div className="text-xs capitalize text-zinc-500 tabular-nums">{timeFmt.format(e.at)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/** Il pezzo forte della panoramica: cosa stanno facendo gli agenti, adesso. */
function LiveFeed({ copy, project, lang }: { copy: CommandCenterCopy; project: Project; lang: "it" | "en" }) {
  const { locale } = useLanguage();
  const { data, addActivity, finishActivity } = useStore();
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // Le voci arrivate dopo l'apertura entrano con un'evidenziazione.
  const [openedAt] = useState(() => Date.now());
  const turn = useRef(0);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (paused) return;
    const pool = liveActivityPool(lang).filter((x) => x.projectId === project.id);
    if (pool.length === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const iv = setInterval(() => {
      const item = pool[turn.current++ % pool.length];
      const id = addActivity({ ...item, status: "running" });
      setNow(Date.now());
      timers.push(setTimeout(() => finishActivity(id), RUN_FOR_MS));
    }, FEED_EVERY_MS);
    return () => {
      clearInterval(iv);
      timers.forEach(clearTimeout);
    };
  }, [paused, project.id, lang, addActivity, finishActivity]);

  const items = data.activity.filter((a) => a.projectId === project.id).sort((a, b) => b.at - a.at).slice(0, 14);
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });

  return (
    <section className={`${panel} overflow-hidden`} aria-labelledby="cc-feed-title">
      <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3">
        <h2 id="cc-feed-title" className="text-sm font-semibold">{copy.overview.feed}</h2>
        <span className={`inline-flex items-center gap-1.5 text-xs ${paused ? "text-zinc-400" : "text-[#15803d]"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${paused ? "bg-zinc-300" : "cc-pulse bg-[#16a34a]"}`} aria-hidden />
          {copy.overview.live}
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="ml-auto rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          aria-label={paused ? copy.overview.resume : copy.overview.pause}
          title={paused ? copy.overview.resume : copy.overview.pause}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <ol className="relative" aria-live="polite">
        {items.map((a, i) => (
          <FeedRow key={a.id} a={a} copy={copy} locale={locale} now={now} clock={clock} last={i === items.length - 1} fresh={a.at >= openedAt} />
        ))}
      </ol>
    </section>
  );
}

const STATUS_TEXT: Record<Activity["status"], string> = {
  running: "text-brand-500",
  done: "text-zinc-400",
  waiting_approval: "text-[#b45309]",
  failed: "text-[#b91c1c]",
};

function FeedRow({
  a, copy, locale, now, clock, last, fresh,
}: { a: Activity; copy: CommandCenterCopy; locale: Locale; now: number; clock: Intl.DateTimeFormat; last: boolean; fresh: boolean }) {
  const label = {
    running: copy.overview.running,
    done: copy.overview.done,
    waiting_approval: copy.overview.needsApproval,
    failed: copy.overview.failed,
  }[a.status];
  return (
    <li className={`grid grid-cols-[52px_28px_minmax(0,1fr)] gap-x-3 px-4 ${fresh ? "cc-row" : ""}`}>
      <time dateTime={new Date(a.at).toISOString()} className="pt-3.5 text-right text-xs tabular-nums text-zinc-400" title={timeAgo(a.at, now, locale)}>
        {clock.format(a.at)}
      </time>
      {/* Binario verticale: collega le azioni in sequenza come un registro. */}
      <div className="relative flex justify-center pt-2.5">
        {!last && <span className="absolute top-9 bottom-0 w-px bg-zinc-200" aria-hidden />}
        <AgentAvatar slug={a.agent} size={26} />
      </div>
      <div className="min-w-0 border-b border-zinc-100 py-3">
        <p className="text-sm leading-snug text-zinc-900">{a.text}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
          <AgentName slug={a.agent} locale={locale} />
          <span className={`inline-flex items-center gap-1 font-medium ${STATUS_TEXT[a.status]}`}>
            {a.status === "running" && <Loader2 size={11} className="animate-spin motion-reduce:animate-none" />}
            {label}
          </span>
        </p>
      </div>
    </li>
  );
}
