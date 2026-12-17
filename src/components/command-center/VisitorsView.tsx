"use client";

/**
 * Visitatori del sito ospitato: card con il globo nella Panoramica e pagina
 * completa con tutte le analitiche. Dati dimostrativi (lib/command-center/visitors).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Globe2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { Project } from "@/lib/command-center/mock";
import { periodStats, pickCity, siteAnalytics, type Period, type SiteAnalytics } from "@/lib/command-center/visitors";
import Globe, { type Ping } from "./Globe";
import { btn, panel } from "./ui";

type Visit = Ping & { city: string; country: string; path: string };

const VISIT_EVERY_MS = 2600;

/** Visite che arrivano mentre la pagina è aperta: alimentano onde, elenco e contatore. */
function useLiveVisits(a: SiteAnalytics) {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [live, setLive] = useState(a.live);
  const seq = useRef(0);
  useEffect(() => {
    if (!a.domain) return;
    const iv = setInterval(() => {
      const c = pickCity(a.cities, Math.random());
      const page = a.pages[Math.floor(Math.random() * Math.min(a.pages.length, 4))];
      const v: Visit = { id: ++seq.current, lat: c.lat, lon: c.lon, at: Date.now(), city: c.name, country: c.country, path: page.path };
      setVisits((prev) => [v, ...prev].slice(0, 8));
      setLive((n) => Math.max(1, Math.min(a.live + 4, n + (Math.random() < 0.55 ? 1 : -1))));
    }, VISIT_EVERY_MS);
    return () => clearInterval(iv);
  }, [a]);
  return { visits, live };
}

function useFormats() {
  const { locale } = useLanguage();
  return useMemo(() => {
    let region: Intl.DisplayNames | null = null;
    try {
      region = new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      region = null;
    }
    return {
      locale,
      nf: new Intl.NumberFormat(locale),
      pct: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }),
      signed: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }),
      country: (code: string) => region?.of(code) ?? code,
      duration: (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`,
    };
  }, [locale]);
}

function globeLabel(copy: CommandCenterCopy, countries: { code: string }[], name: (c: string) => string) {
  return t(copy.visitors.globeLabel, { countries: countries.slice(0, 5).map((c) => name(c.code)).join(", ") });
}

/* ------------------------------------------------------------------ */
/* Card della Panoramica                                               */
/* ------------------------------------------------------------------ */

export function VisitorsCard({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const [now] = useState(() => Date.now());
  const a = useMemo(() => siteAnalytics(project.id, now), [project.id, now]);
  const s = useMemo(() => periodStats(a, 7), [a]);
  const { visits, live } = useLiveVisits(a);
  const f = useFormats();
  const href = `/command-center/${project.id}/visitors`;

  if (!a.domain) return <NoSite copy={copy} project={project} />;

  const rows: [string, string][] = [
    [copy.visitors.visits, f.nf.format(s.visits)],
    [copy.visitors.pageviews, f.nf.format(s.pageviews)],
    [copy.visitors.live, f.nf.format(live)],
    [copy.visitors.topCountry, s.countries[0] ? f.country(s.countries[0].code) : "—"],
  ];

  return (
    <section className={`${panel} relative overflow-hidden`} aria-labelledby="cc-visitors-title">
      <div className="relative z-10 flex flex-col p-5 sm:max-w-[58%] lg:p-6">
        <div className="flex items-baseline gap-2">
          <h2 id="cc-visitors-title" className="text-lg font-semibold tracking-tight">
            <Link href={href} className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-brand-500">
              {copy.visitors.title}
            </Link>
          </h2>
          <span className="text-xs text-zinc-500">{copy.visitors.period7}</span>
        </div>
        <p className="mt-0.5 truncate font-mono text-xs text-zinc-400">{a.domain}</p>
        <dl className="mt-5 space-y-2.5">
          {rows.map(([label, value], i) => (
            <div key={label} className="flex items-baseline justify-between gap-6">
              <dt className="flex items-center gap-2 text-sm text-zinc-600">
                {i === 2 && <span className="cc-pulse h-1.5 w-1.5 rounded-full bg-[#16a34a]" aria-hidden />}
                {label}
              </dt>
              <dd className="text-sm font-semibold tabular-nums text-zinc-950">{value}</dd>
            </div>
          ))}
        </dl>
        {s.change !== null && (
          <p className="mt-4 text-xs text-zinc-500">
            <span className={s.change >= 0 ? "font-medium text-[#15803d]" : "font-medium text-[#b91c1c]"}>{f.signed.format(s.change)}</span>{" "}
            {t(copy.visitors.vsPrevious, { n: 7 })}
          </p>
        )}
      </div>
      <Link
        href={href}
        aria-label={copy.visitors.openAll}
        title={copy.visitors.openAll}
        className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <ArrowUpRight size={16} />
      </Link>
      {/* Il globo esce dal bordo destro: si vede l'emisfero, non un francobollo. */}
      <div className="pointer-events-none absolute -right-16 top-1/2 hidden h-[300px] w-[300px] -translate-y-1/2 sm:block lg:-right-10">
        <Globe
          cities={a.cities}
          pings={visits}
          accent={project.color}
          label={globeLabel(copy, s.countries, f.country)}
          className="pointer-events-auto h-full w-full"
        />
      </div>
    </section>
  );
}

function NoSite({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  return (
    <section className={`${panel} flex flex-col items-start gap-3 p-5`}>
      <h2 className="text-lg font-semibold tracking-tight">{copy.visitors.title}</h2>
      <p className="max-w-prose text-sm text-zinc-600">{copy.visitors.noSite}</p>
      <Link href={`/command-center/${project.id}/site`} className={btn.ghost}>
        <Globe2 size={13} />
        {copy.visitors.openSite}
      </Link>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Pagina completa                                                     */
/* ------------------------------------------------------------------ */

export default function VisitorsView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const [now] = useState(() => Date.now());
  const [period, setPeriod] = useState<Period>(7);
  const a = useMemo(() => siteAnalytics(project.id, now), [project.id, now]);
  const s = useMemo(() => periodStats(a, period), [a, period]);
  const { visits, live } = useLiveVisits(a);
  const f = useFormats();

  if (!a.domain) return <div className="mx-auto max-w-6xl"><NoSite copy={copy} project={project} /></div>;

  const kpis: { label: string; value: string; note?: React.ReactNode }[] = [
    {
      label: copy.visitors.visits,
      value: f.nf.format(s.visits),
      note:
        s.change === null ? null : (
          <>
            <span className={s.change >= 0 ? "font-medium text-[#15803d]" : "font-medium text-[#b91c1c]"}>{f.signed.format(s.change)}</span>{" "}
            {t(copy.visitors.vsPrevious, { n: period })}
          </>
        ),
    },
    { label: copy.visitors.pageviews, value: f.nf.format(s.pageviews) },
    { label: copy.visitors.avgTime, value: f.duration(a.avgSeconds) },
    { label: copy.visitors.bounce, value: f.pct.format(a.bounce) },
  ];
  const sourceName = (n: string) => (n === "direct" ? copy.visitors.direct : n);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={`https://${a.domain}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-sm text-zinc-700 hover:text-zinc-950 hover:underline"
        >
          {a.domain}
          <ArrowUpRight size={13} />
        </a>
        <span className="inline-flex items-center gap-1.5 text-sm text-[#15803d]" aria-live="polite">
          <span className="cc-pulse h-1.5 w-1.5 rounded-full bg-[#16a34a]" aria-hidden />
          <span className="font-semibold tabular-nums">{f.nf.format(live)}</span> {copy.visitors.live.toLowerCase()}
        </span>
        <div role="radiogroup" aria-label={copy.visitors.periodLabel} className="ml-auto inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 text-sm">
          {([7, 30] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={`rounded-md px-3 py-1 transition-colors ${period === p ? "bg-zinc-950 text-fixed-white" : "text-zinc-600 hover:text-zinc-950"}`}
            >
              {p === 7 ? copy.visitors.period7 : copy.visitors.period30}
            </button>
          ))}
        </div>
      </div>

      <section className={`${panel} grid grid-cols-2 divide-zinc-200 md:grid-cols-4 md:divide-x`} aria-label={copy.visitors.title}>
        {kpis.map((k) => (
          <div key={k.label} className="p-4 lg:p-5">
            <div className="text-xs text-zinc-500">{k.label}</div>
            <div className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums">{k.value}</div>
            {k.note && <div className="mt-1.5 text-xs text-zinc-500">{k.note}</div>}
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className={`${panel} flex flex-col items-center overflow-hidden p-4`} aria-label={copy.visitors.countries}>
          <Globe
            cities={a.cities}
            pings={visits}
            accent={project.color}
            label={globeLabel(copy, s.countries, f.country)}
            className="aspect-square w-full max-w-[440px]"
          />
          <p className="mt-1 text-xs text-zinc-400">{copy.visitors.dragHint}</p>
        </section>
        <div className="space-y-6">
          <section className={panel}>
            <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.countries}</h2>
            <BarList
              rows={s.countries.slice(0, 6).map((c) => ({ key: c.code, label: f.country(c.code), value: c.visits }))}
              total={s.visits}
              color={project.color}
              fmt={f}
            />
          </section>
          <section className={panel}>
            <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.recent}</h2>
            {visits.length === 0 ? (
              <p className="px-4 py-3 text-sm text-zinc-500">…</p>
            ) : (
              <ul className="divide-y divide-zinc-100" aria-live="polite">
                {visits.slice(0, 5).map((v, i) => (
                  <li key={v.id} className={`flex items-center gap-3 px-4 py-2 text-sm ${i === 0 ? "cc-row" : ""}`}>
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: project.color }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">
                      {v.city}, <span className="text-zinc-500">{f.country(v.country)}</span>
                    </span>
                    <span className="truncate font-mono text-xs text-zinc-500">{v.path}</span>
                    {i === 0 && <span className="shrink-0 text-xs text-zinc-400">{copy.visitors.justNow}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className={panel} aria-labelledby="cc-daily-title">
        <h2 id="cc-daily-title" className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.daily}</h2>
        <DailyBars days={s.days} color={project.color} fmt={f} />
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className={panel}>
          <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.pages}</h2>
          <BarList
            rows={s.pages.map((p) => ({ key: p.path, label: p.path, value: p.views, mono: true }))}
            total={s.pageviews}
            color={project.color}
            fmt={f}
          />
        </section>
        <section className={panel}>
          <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.sources}</h2>
          <BarList
            rows={s.sources.map((x) => ({ key: x.name, label: sourceName(x.name), value: x.visits }))}
            total={s.visits}
            color={project.color}
            fmt={f}
          />
        </section>
        <section className={panel}>
          <h2 className="border-b border-zinc-100 px-4 py-3 text-sm font-semibold">{copy.visitors.devices}</h2>
          <Devices devices={a.devices} copy={copy} color={project.color} fmt={f} />
        </section>
      </div>
    </div>
  );
}

type Fmt = ReturnType<typeof useFormats>;

/** Righe con barra di sfondo proporzionale: nome a sinistra, numero a destra. */
function BarList({
  rows, total, color, fmt,
}: { rows: { key: string; label: string; value: number; mono?: boolean }[]; total: number; color: string; fmt: Fmt }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-1 p-2">
      {rows.map((r) => (
        <li key={r.key} className="relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2.5 py-1.5 text-sm">
          <span aria-hidden className="absolute inset-y-0 left-0 rounded-md opacity-[0.12]" style={{ width: `${(r.value / max) * 100}%`, background: color }} />
          <span className={`relative min-w-0 truncate ${r.mono ? "font-mono text-xs" : ""}`}>{r.label}</span>
          <span className="relative shrink-0 tabular-nums text-zinc-600">
            {fmt.nf.format(r.value)}
            <span className="ml-2 inline-block w-9 text-right text-xs text-zinc-400">{fmt.pct.format(total ? r.value / total : 0)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function DailyBars({ days, color, fmt }: { days: { at: number; visits: number }[]; color: string; fmt: Fmt }) {
  const max = Math.max(...days.map((d) => d.visits), 1);
  const dayFmt = new Intl.DateTimeFormat(fmt.locale, days.length > 7 ? { day: "numeric" } : { weekday: "short", day: "numeric" });
  const fullFmt = new Intl.DateTimeFormat(fmt.locale, { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="px-4 pb-3 pt-4">
      <ol className="flex h-44 items-end gap-1 sm:gap-1.5">
        {days.map((d, i) => {
          const today = i === days.length - 1;
          return (
            <li key={d.at} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
              <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-zinc-950 px-1.5 py-0.5 text-[11px] text-fixed-white opacity-0 transition-opacity group-hover:opacity-100">
                {fmt.nf.format(d.visits)}
              </span>
              <span
                title={`${fullFmt.format(d.at)}: ${fmt.nf.format(d.visits)}`}
                className="block rounded-t-[3px]"
                style={{ height: `${Math.max(2, (d.visits / max) * 100)}%`, background: color, opacity: today ? 0.45 : 0.85 }}
              />
            </li>
          );
        })}
      </ol>
      <ol className="mt-1.5 flex gap-1 sm:gap-1.5" aria-hidden>
        {days.map((d, i) => (
          <li key={d.at} className="min-w-0 flex-1 truncate text-center text-[11px] capitalize text-zinc-400">
            {days.length <= 7 || i % 3 === 2 || i === days.length - 1 ? dayFmt.format(d.at) : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Devices({
  devices, copy, color, fmt,
}: { devices: SiteAnalytics["devices"]; copy: CommandCenterCopy; color: string; fmt: Fmt }) {
  return (
    <div className="p-4">
      {/* Una sola barra divisa: le tre quote si leggono come parti di un intero. */}
      <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-100" aria-hidden>
        {devices.map((d, i) => (
          <span key={d.kind} style={{ width: `${d.share * 100}%`, background: color, opacity: [0.9, 0.5, 0.25][i] ?? 0.2 }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {devices.map((d, i) => (
          <li key={d.kind} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color, opacity: [0.9, 0.5, 0.25][i] ?? 0.2 }} aria-hidden />
            <span className="flex-1">{copy.visitors[d.kind]}</span>
            <span className="tabular-nums text-zinc-600">{fmt.pct.format(d.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
