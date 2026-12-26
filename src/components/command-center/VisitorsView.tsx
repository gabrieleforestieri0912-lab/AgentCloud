"use client";

/**
 * Visitatori del sito del progetto (Command Center, anteprima): stessi
 * pannelli della dashboard, con dati dimostrativi e visite simulate che
 * arrivano mentre la pagina è aperta.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Globe2 } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import { visitorsCopy } from "@/lib/i18n/visitors";
import type { Project } from "@/lib/command-center/mock";
import { demoVisitors, pickCity } from "@/lib/command-center/visitors";
import type { Period, RecentVisit, VisitorsData } from "@/lib/site-visits";
import type { Ping } from "@/components/visitors/Globe";
import { VisitorsCard as Card, VisitorsDetail, VisitorsEmpty } from "@/components/visitors/VisitorsPanels";
import { btn } from "./ui";

const VISIT_EVERY_MS = 2600;

/** Visite simulate: alimentano onde sul globo, elenco e contatore. */
function useDemoVisits(data: VisitorsData | null, baseLive: number) {
  const [recent, setRecent] = useState<RecentVisit[]>([]);
  const [live, setLive] = useState(baseLive);
  const seq = useRef(0);
  useEffect(() => {
    if (!data) return;
    const iv = setInterval(() => {
      const c = pickCity(data.cities, Math.random());
      const page = data.pages[Math.floor(Math.random() * Math.min(data.pages.length, 4))];
      const v: RecentVisit = { id: ++seq.current, at: Date.now(), city: c.name, country: c.country, lat: c.lat, lon: c.lon, path: page?.path ?? "/", site: "" };
      setRecent((prev) => [v, ...prev].slice(0, 8));
      setLive((n) => Math.max(1, Math.min(baseLive + 4, n + (Math.random() < 0.55 ? 1 : -1))));
    }, VISIT_EVERY_MS);
    return () => clearInterval(iv);
  }, [data, baseLive]);
  const pings: Ping[] = recent.filter((v) => v.lat !== null && v.lon !== null).map((v) => ({ id: v.id, lat: v.lat!, lon: v.lon!, at: v.at }));
  return { recent, live, pings };
}

function useDemo(project: Project, period: Period) {
  const [now] = useState(() => Date.now());
  return useMemo(() => demoVisitors(project.id, now, period), [project.id, now, period]);
}

function NoSite({ project }: { project: Project }) {
  const { locale } = useLanguage();
  const copy = visitorsCopy(locale);
  return (
    <VisitorsEmpty
      copy={copy}
      text={copy.noSiteProject}
      action={
        <Link href={`/command-center/${project.id}/site`} className={btn.ghost}>
          <Globe2 size={13} />
          {copy.openSite}
        </Link>
      }
    />
  );
}

export function VisitorsCard({ project }: { project: Project }) {
  const { locale } = useLanguage();
  const demo = useDemo(project, 7);
  const { recent, live, pings } = useDemoVisits(demo?.data ?? null, demo?.live ?? 0);
  if (!demo) return <NoSite project={project} />;
  return (
    <Card
      data={{ ...demo.data, recent }}
      copy={visitorsCopy(locale)}
      label={demo.domain}
      href={`/command-center/${project.id}/visitors`}
      accent={project.color}
      pings={pings}
      live={live}
    />
  );
}

export default function VisitorsView({ project }: { copy: CommandCenterCopy; project: Project }) {
  const { locale } = useLanguage();
  const [period, setPeriod] = useState<Period>(7);
  const demo = useDemo(project, period);
  const { recent, live, pings } = useDemoVisits(demo?.data ?? null, demo?.live ?? 0);
  if (!demo) return <div className="mx-auto max-w-6xl"><NoSite project={project} /></div>;
  return (
    <VisitorsDetail
      data={{ ...demo.data, recent }}
      copy={visitorsCopy(locale)}
      accent={project.color}
      pings={pings}
      live={live}
      period={period}
      onPeriod={setPeriod}
      toolbar={
        <a
          href={`https://${demo.domain}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-sm text-zinc-700 hover:text-zinc-950 hover:underline"
        >
          {demo.domain}
          <ArrowUpRight size={13} />
        </a>
      }
    />
  );
}
