"use client";

/**
 * Visitatori dei siti pubblicati dall'utente, con i dati veri di
 * /api/sites/analytics: card per la home della dashboard e pagina completa.
 * Si aggiorna ogni 30 secondi; le visite nuove accendono un'onda sul globo.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { visitorsCopy } from "@/lib/i18n/visitors";
import type { Period, VisitorsData } from "@/lib/site-visits";
import type { Ping } from "./Globe";
import { VisitorsCard, VisitorsDetail, VisitorsEmpty, visitorsPanel } from "./VisitorsPanels";

type Site = { slug: string; title: string; url: string };
type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; sites: Site[]; data: VisitorsData | null };

const ACCENT = "#2f6be0";
const REFRESH_MS = 30_000;

function useSiteAnalytics(period: Period, slug: string | null) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [pings, setPings] = useState<Ping[]>([]);
  // Visite già viste: solo quelle nuove diventano onde sul globo.
  const seen = useRef<Set<number> | null>(null);

  const load = useCallback(async () => {
    const q = new URLSearchParams({ period: String(period) });
    if (slug) q.set("slug", slug);
    try {
      const res = await fetch(`/api/sites/analytics?${q}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { sites: Site[]; data: VisitorsData | null };
      const recent = body.data?.recent ?? [];
      if (seen.current) {
        const fresh = recent.filter((v) => !seen.current!.has(v.id) && v.lat !== null && v.lon !== null);
        if (fresh.length) {
          const now = Date.now();
          // Sfalsate di poco: più visite insieme non partono come un'onda sola.
          setPings((p) => [...fresh.map((v, i) => ({ id: v.id, lat: v.lat!, lon: v.lon!, at: now + i * 400 })), ...p].slice(0, 20));
        }
      }
      seen.current = new Set(recent.map((v) => v.id));
      setState({ status: "ready", sites: body.sites, data: body.data });
    } catch {
      setState((s) => (s.status === "ready" ? s : { status: "error" }));
    }
  }, [period, slug]);

  useEffect(() => {
    seen.current = null;
    void load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  return { state, pings, reload: load };
}

function siteLabel(sites: Site[], copy: ReturnType<typeof visitorsCopy>) {
  if (sites.length === 1) return new URL(sites[0].url).host;
  return t(copy.sitesCount, { n: sites.length });
}

function NoSites({ copy }: { copy: ReturnType<typeof visitorsCopy> }) {
  return (
    <VisitorsEmpty
      copy={copy}
      text={copy.noSite}
      action={
        <Link
          href="/create"
          className="o3d-button inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-fixed-white hover:bg-brand-400"
        >
          <Sparkles size={14} />
          {copy.createSite}
        </Link>
      }
    />
  );
}

function Failed({ copy, retry }: { copy: ReturnType<typeof visitorsCopy>; retry: () => void }) {
  return (
    <section className={`${visitorsPanel} flex flex-wrap items-center gap-3 p-5`}>
      <p className="text-sm text-[var(--ink-muted)]">{copy.loadError}</p>
      <button type="button" onClick={retry} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm hover:bg-[var(--line)]">
        {copy.retry}
      </button>
    </section>
  );
}

/** Card della home della dashboard. */
export function DashboardVisitorsCard() {
  const { locale } = useLanguage();
  const copy = visitorsCopy(locale);
  const { state, pings, reload } = useSiteAnalytics(7, null);

  if (state.status === "loading") return <div className={`${visitorsPanel} h-[214px] animate-pulse motion-reduce:animate-none`} aria-busy="true" />;
  if (state.status === "error") return <Failed copy={copy} retry={reload} />;
  if (!state.data) return <NoSites copy={copy} />;
  return (
    <VisitorsCard
      data={state.data}
      copy={copy}
      label={siteLabel(state.sites, copy)}
      href="/dashboard/visitors"
      accent={ACCENT}
      pings={pings}
      live={state.data.live}
    />
  );
}

/** Pagina /dashboard/visitors. */
export function DashboardVisitorsDetail() {
  const { locale } = useLanguage();
  const copy = visitorsCopy(locale);
  const [period, setPeriod] = useState<Period>(7);
  const [slug, setSlug] = useState<string | null>(null);
  const { state, pings, reload } = useSiteAnalytics(period, slug);

  if (state.status === "loading") return <div className={`${visitorsPanel} mx-auto h-64 max-w-6xl animate-pulse motion-reduce:animate-none`} aria-busy="true" />;
  if (state.status === "error") return <div className="mx-auto max-w-6xl"><Failed copy={copy} retry={reload} /></div>;
  if (!state.data) return <div className="mx-auto max-w-6xl"><NoSites copy={copy} /></div>;

  const current = state.sites.find((s) => s.slug === slug);
  const toolbar =
    state.sites.length > 1 ? (
      <label className="inline-flex items-center gap-2 text-sm text-[var(--ink-muted)]">
        {copy.siteLabel}
        <select
          value={slug ?? ""}
          onChange={(e) => setSlug(e.target.value || null)}
          className="rounded-lg border border-[var(--line)] bg-[var(--card)] px-2 py-1 font-mono text-sm text-[var(--ink)]"
        >
          <option value="">{copy.allSites}</option>
          {state.sites.map((s) => (
            <option key={s.slug} value={s.slug}>
              {new URL(s.url).host}
            </option>
          ))}
        </select>
        {current && (
          <a href={current.url} target="_blank" rel="noreferrer" aria-label={copy.openSite} className="text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <ArrowUpRight size={14} />
          </a>
        )}
      </label>
    ) : (
      <a
        href={state.sites[0].url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 font-mono text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline"
      >
        {new URL(state.sites[0].url).host}
        <ArrowUpRight size={13} />
      </a>
    );

  return (
    <VisitorsDetail
      data={state.data}
      copy={copy}
      accent={ACCENT}
      pings={pings}
      live={state.data.live}
      period={period}
      onPeriod={setPeriod}
      toolbar={toolbar}
    />
  );
}
