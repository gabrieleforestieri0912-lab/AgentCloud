"use client";

/**
 * Visitatori dei siti: card con il globo (panoramica) e pagina con tutte le
 * analitiche. Solo presentazione: i dati arrivano già aggregati
 * (`VisitorsData`, vedi lib/site-visits) dalla dashboard o dal Command Center.
 * Colori dai token del tema, così funziona in chiaro e in scuro.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import type { VisitorsCopy } from "@/lib/i18n/visitors";
import type { Period, VisitorsData } from "@/lib/site-visits";
import Globe, { type Ping } from "./Globe";

export const visitorsPanel = "rounded-2xl border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]";
const head = "border-b border-[var(--line)] px-4 py-3 text-sm font-semibold";
const GOOD = "font-medium text-[#15803d] dark:text-[#4ade80]";
const BAD = "font-medium text-[#b91c1c] dark:text-[#f87171]";

export function useVisitorFormats() {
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
      country: (code: string) => (code ? (region?.of(code) ?? code) : ""),
      duration: (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`,
    };
  }, [locale]);
}
type Fmt = ReturnType<typeof useVisitorFormats>;

function globeLabel(copy: VisitorsCopy, data: VisitorsData, fmt: Fmt) {
  if (data.countries.length === 0) return copy.globeEmpty;
  return t(copy.globeLabel, { countries: data.countries.slice(0, 5).map((c) => fmt.country(c.code)).join(", ") });
}

function Change({ data, copy, fmt }: { data: VisitorsData; copy: VisitorsCopy; fmt: Fmt }) {
  if (data.change === null) return null;
  return (
    <>
      <span className={data.change >= 0 ? GOOD : BAD}>{fmt.signed.format(data.change)}</span> {t(copy.vsPrevious, { n: data.period })}
    </>
  );
}

const LiveDot = () => <span className="h-1.5 w-1.5 animate-pulse motion-reduce:animate-none shrink-0 rounded-full bg-[#16a34a]" aria-hidden />;

/** Ora corrente, aggiornata ogni 30 secondi (per "2 min fa"). */
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/* ------------------------------------------------------------------ */

export type VisitorsCardProps = {
  data: VisitorsData;
  copy: VisitorsCopy;
  /** Dominio del sito o "N siti". */
  label: string;
  href: string;
  accent: string;
  pings: Ping[];
  live: number;
};

/** Card della panoramica: numeri a sinistra, globo che esce dal bordo destro. */
export function VisitorsCard({ data, copy, label, href, accent, pings, live }: VisitorsCardProps) {
  const fmt = useVisitorFormats();
  const rows: [string, string, boolean][] = [
    [copy.visits, fmt.nf.format(data.visits), false],
    [copy.pageviews, fmt.nf.format(data.pageviews), false],
    [copy.live, fmt.nf.format(live), true],
    [copy.topCountry, data.countries[0] ? fmt.country(data.countries[0].code) : "—", false],
  ];
  return (
    <section className={`${visitorsPanel} relative overflow-hidden`} aria-labelledby="visitors-card-title">
      <div className="relative z-10 flex flex-col p-5 sm:max-w-[58%] lg:p-6">
        <div className="flex items-baseline gap-2">
          <h2 id="visitors-card-title" className="text-lg font-semibold tracking-tight">
            <Link href={href} className="rounded-sm hover:underline">
              {copy.title}
            </Link>
          </h2>
          <span className="text-xs text-[var(--ink-faint)]">{data.period === 7 ? copy.period7 : copy.period30}</span>
        </div>
        <p className="mt-0.5 truncate font-mono text-xs text-[var(--ink-faint)]">{label}</p>
        <dl className="mt-5 space-y-2.5">
          {rows.map(([name, value, isLive]) => (
            <div key={name} className="flex items-baseline justify-between gap-6">
              <dt className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
                {isLive && <LiveDot />}
                {name}
              </dt>
              <dd className="text-sm font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {data.change !== null && (
          <p className="mt-4 text-xs text-[var(--ink-faint)]">
            <Change data={data} copy={copy} fmt={fmt} />
          </p>
        )}
      </div>
      <Link
        href={href}
        aria-label={copy.openAll}
        title={copy.openAll}
        className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-[var(--ink-faint)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]"
      >
        <ArrowUpRight size={16} />
      </Link>
      {/* Il globo esce dal bordo destro: si vede un emisfero, non un francobollo. */}
      <div className="pointer-events-none absolute -right-16 top-1/2 hidden h-[300px] w-[300px] -translate-y-1/2 sm:block lg:-right-10">
        <Globe cities={data.cities} pings={pings} accent={accent} label={globeLabel(copy, data, fmt)} className="pointer-events-auto h-full w-full" />
      </div>
    </section>
  );
}

/** Al posto della card quando non c'è ancora un sito pubblicato. */
export function VisitorsEmpty({ copy, text, action }: { copy: VisitorsCopy; text: string; action: ReactNode }) {
  return (
    <section className={`${visitorsPanel} flex flex-col items-start gap-3 p-5 lg:p-6`}>
      <h2 className="text-lg font-semibold tracking-tight">{copy.title}</h2>
      <p className="max-w-prose text-sm text-[var(--ink-muted)]">{text}</p>
      {action}
    </section>
  );
}

/* ------------------------------------------------------------------ */

export type VisitorsDetailProps = {
  data: VisitorsData;
  copy: VisitorsCopy;
  accent: string;
  pings: Ping[];
  live: number;
  period: Period;
  onPeriod: (p: Period) => void;
  /** Riga in alto a sinistra: dominio o scelta del sito. */
  toolbar: ReactNode;
};

/** Pagina completa: numeri chiave, globo, paesi, ultime visite, andamento, pagine, provenienza, dispositivi. */
export function VisitorsDetail({ data, copy, accent, pings, live, period, onPeriod, toolbar }: VisitorsDetailProps) {
  const fmt = useVisitorFormats();
  const kpis: { label: string; value: string; note?: ReactNode }[] = [
    { label: copy.visits, value: fmt.nf.format(data.visits), note: <Change data={data} copy={copy} fmt={fmt} /> },
    { label: copy.pageviews, value: fmt.nf.format(data.pageviews) },
    data.avgSeconds !== null
      ? { label: copy.avgTime, value: fmt.duration(data.avgSeconds) }
      : { label: copy.live, value: fmt.nf.format(live) },
    { label: copy.bounce, value: data.bounce === null ? "—" : fmt.pct.format(data.bounce) },
  ];
  const sourceName = (n: string) => (n === "direct" ? copy.direct : n);
  const now = useNow();
  const ago = (at: number) => {
    const m = Math.floor((now - at) / 60_000);
    return m < 1 ? copy.justNow : t(copy.minutesAgo, { n: m });
  };
  const recent = data.recent.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-6 text-[var(--ink)]">
      <div className="flex flex-wrap items-center gap-3">
        {toolbar}
        <span className="inline-flex items-center gap-1.5 text-sm text-[#15803d] dark:text-[#4ade80]" aria-live="polite">
          <LiveDot />
          <span className="font-semibold tabular-nums">{fmt.nf.format(live)}</span> {copy.live.toLowerCase()}
        </span>
        <div role="radiogroup" aria-label={copy.periodLabel} className="ml-auto inline-flex rounded-lg border border-[var(--line)] bg-[var(--card)] p-0.5 text-sm">
          {([7, 30] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => onPeriod(p)}
              className={`rounded-md px-3 py-1 transition-colors ${
                period === p ? "bg-[var(--ink)] text-[var(--card)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {p === 7 ? copy.period7 : copy.period30}
            </button>
          ))}
        </div>
      </div>

      <section className={`${visitorsPanel} grid grid-cols-2 divide-[var(--line)] md:grid-cols-4 md:divide-x`} aria-label={copy.title}>
        {kpis.map((k) => (
          <div key={k.label} className="p-4 lg:p-5">
            <div className="text-xs text-[var(--ink-muted)]">{k.label}</div>
            <div className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums">{k.value}</div>
            {k.note && <div className="mt-1.5 text-xs text-[var(--ink-faint)]">{k.note}</div>}
          </div>
        ))}
      </section>

      {data.visits === 0 && (
        <p className={`${visitorsPanel} px-4 py-3 text-sm text-[var(--ink-muted)]`}>{copy.noVisits}</p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className={`${visitorsPanel} flex flex-col items-center overflow-hidden p-4`} aria-label={copy.countries}>
          <Globe cities={data.cities} pings={pings} accent={accent} label={globeLabel(copy, data, fmt)} className="aspect-square w-full max-w-[440px]" />
          <p className="mt-1 text-xs text-[var(--ink-faint)]">{copy.dragHint}</p>
        </section>
        <div className="space-y-6">
          <section className={visitorsPanel}>
            <h2 className={head}>{copy.countries}</h2>
            <BarList
              rows={data.countries.slice(0, 6).map((c) => ({ key: c.code, label: fmt.country(c.code), value: c.visits }))}
              total={data.visits}
              accent={accent}
              fmt={fmt}
              empty={copy.none}
            />
          </section>
          <section className={visitorsPanel}>
            <h2 className={head}>{copy.recent}</h2>
            {recent.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[var(--ink-faint)]">{copy.none}</p>
            ) : (
              <ul className="divide-y divide-[var(--line)]" aria-live="polite">
                {recent.map((v) => (
                  <li key={v.id} className="flex items-center gap-3 px-4 py-2 text-sm">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">
                      {v.city ? `${v.city}, ` : ""}
                      <span className="text-[var(--ink-muted)]">{fmt.country(v.country) || "—"}</span>
                    </span>
                    <span className="max-w-[40%] truncate font-mono text-xs text-[var(--ink-muted)]">{v.path}</span>
                    <span className="w-16 shrink-0 text-right text-xs text-[var(--ink-faint)]">{ago(v.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className={visitorsPanel} aria-labelledby="visitors-daily-title">
        <h2 id="visitors-daily-title" className={head}>{copy.daily}</h2>
        <DailyBars days={data.days} accent={accent} fmt={fmt} />
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className={visitorsPanel}>
          <h2 className={head}>{copy.pages}</h2>
          <BarList
            rows={data.pages.map((p) => ({ key: p.path, label: p.path, value: p.views, mono: true }))}
            total={data.pageviews}
            accent={accent}
            fmt={fmt}
            empty={copy.none}
          />
        </section>
        <section className={visitorsPanel}>
          <h2 className={head}>{copy.sources}</h2>
          <BarList
            rows={data.sources.map((x) => ({ key: x.name, label: sourceName(x.name), value: x.visits }))}
            total={data.visits}
            accent={accent}
            fmt={fmt}
            empty={copy.none}
          />
        </section>
        <section className={visitorsPanel}>
          <h2 className={head}>{copy.devices}</h2>
          <Devices devices={data.devices} copy={copy} accent={accent} fmt={fmt} />
        </section>
      </div>
    </div>
  );
}

/** Righe con barra di sfondo proporzionale: nome a sinistra, numero e quota a destra. */
function BarList({
  rows, total, accent, fmt, empty,
}: { rows: { key: string; label: string; value: number; mono?: boolean }[]; total: number; accent: string; fmt: Fmt; empty: string }) {
  if (rows.length === 0) return <p className="px-4 py-3 text-sm text-[var(--ink-faint)]">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-1 p-2">
      {rows.map((r) => (
        <li key={r.key} className="relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2.5 py-1.5 text-sm">
          <span aria-hidden className="absolute inset-y-0 left-0 rounded-md opacity-[0.14]" style={{ width: `${(r.value / max) * 100}%`, background: accent }} />
          <span className={`relative min-w-0 truncate ${r.mono ? "font-mono text-xs" : ""}`}>{r.label}</span>
          <span className="relative shrink-0 tabular-nums text-[var(--ink-muted)]">
            {fmt.nf.format(r.value)}
            <span className="ml-2 inline-block w-9 text-right text-xs text-[var(--ink-faint)]">{fmt.pct.format(total ? r.value / total : 0)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function DailyBars({ days, accent, fmt }: { days: { at: number; visits: number }[]; accent: string; fmt: Fmt }) {
  const max = Math.max(...days.map((d) => d.visits), 1);
  const dayFmt = new Intl.DateTimeFormat(fmt.locale, days.length > 7 ? { day: "numeric" } : { weekday: "short", day: "numeric" });
  const fullFmt = new Intl.DateTimeFormat(fmt.locale, { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="px-4 pb-3 pt-6">
      <ol className="flex h-44 items-end gap-1 sm:gap-1.5">
        {days.map((d, i) => (
          <li key={d.at} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] text-[var(--card)] opacity-0 transition-opacity group-hover:opacity-100">
              {fmt.nf.format(d.visits)}
            </span>
            <span
              title={`${fullFmt.format(d.at)}: ${fmt.nf.format(d.visits)}`}
              className="block rounded-t-[3px]"
              // Oggi la giornata non è finita: barra più chiara.
              style={{ height: `${Math.max(2, (d.visits / max) * 100)}%`, background: accent, opacity: i === days.length - 1 ? 0.45 : 0.85 }}
            />
          </li>
        ))}
      </ol>
      <ol className="mt-1.5 flex gap-1 sm:gap-1.5" aria-hidden>
        {days.map((d, i) => (
          <li key={d.at} className="min-w-0 flex-1 truncate text-center text-[11px] capitalize text-[var(--ink-faint)]">
            {days.length <= 7 || i % 3 === 2 || i === days.length - 1 ? dayFmt.format(d.at) : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}

const SHADES = [0.9, 0.5, 0.25];

function Devices({ devices, copy, accent, fmt }: { devices: VisitorsData["devices"]; copy: VisitorsCopy; accent: string; fmt: Fmt }) {
  if (devices.length === 0) return <p className="px-4 py-3 text-sm text-[var(--ink-faint)]">{copy.none}</p>;
  return (
    <div className="p-4">
      {/* Una sola barra divisa: le quote si leggono come parti di un intero. */}
      <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden>
        {devices.map((d, i) => (
          <span key={d.kind} style={{ width: `${d.share * 100}%`, background: accent, opacity: SHADES[i] ?? 0.2 }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {devices.map((d, i) => (
          <li key={d.kind} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: accent, opacity: SHADES[i] ?? 0.2 }} aria-hidden />
            <span className="flex-1">{copy[d.kind]}</span>
            <span className="tabular-nums text-[var(--ink-muted)]">{fmt.pct.format(d.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
