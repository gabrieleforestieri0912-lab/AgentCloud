/**
 * Analitiche dimostrative dei siti ospitati (Command Center, anteprima).
 * Stessa forma che in Fase 2 arriverà dall'API delle visite (vedi
 * docs/command-center.md, "Visite dei siti"): numeri deterministici per
 * progetto, date relative a `now`.
 */

export type City = { name: string; country: string; lat: number; lon: number; weight: number };
export type DayStat = { at: number; visits: number; pageviews: number };
export type SiteAnalytics = {
  domain: string;
  /** Ultimi 30 giorni, dal più vecchio a oggi. */
  daily: DayStat[];
  cities: City[];
  pages: { path: string; weight: number }[];
  sources: { name: string; weight: number }[];
  devices: { kind: "mobile" | "desktop" | "tablet"; share: number }[];
  avgSeconds: number;
  bounce: number;
  /** Visitatori sul sito in questo momento, al caricamento. */
  live: number;
};

export type Period = 7 | 30;
export type PeriodStats = {
  visits: number;
  pageviews: number;
  /** Variazione rispetto al periodo precedente, in frazione (0.12 = +12%). */
  change: number | null;
  days: DayStat[];
  countries: { code: string; visits: number }[];
  pages: { path: string; views: number }[];
  sources: { name: string; visits: number }[];
};

const DAY = 86_400_000;

/** PRNG deterministico (mulberry32): stessi numeri a ogni apertura. */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Profile = Omit<SiteAnalytics, "daily" | "live"> & { base: number; growth: number; perVisit: number };

const PROFILES: Record<string, Profile> = {
  // Brand di caffè che vende online: Italia in testa, poi chi compra dall'estero.
  "caffe-monte": {
    domain: "caffemonte.it",
    base: 310,
    growth: 0.011,
    perVisit: 3.4,
    avgSeconds: 154,
    bounce: 0.38,
    cities: [
      { name: "Milano", country: "IT", lat: 45.46, lon: 9.19, weight: 22 },
      { name: "Roma", country: "IT", lat: 41.9, lon: 12.5, weight: 16 },
      { name: "Torino", country: "IT", lat: 45.07, lon: 7.69, weight: 8 },
      { name: "Bologna", country: "IT", lat: 44.49, lon: 11.34, weight: 7 },
      { name: "Napoli", country: "IT", lat: 40.85, lon: 14.27, weight: 6 },
      { name: "München", country: "DE", lat: 48.14, lon: 11.58, weight: 6 },
      { name: "Berlin", country: "DE", lat: 52.52, lon: 13.4, weight: 4 },
      { name: "Zürich", country: "CH", lat: 47.37, lon: 8.54, weight: 6 },
      { name: "Lugano", country: "CH", lat: 46.0, lon: 8.95, weight: 3 },
      { name: "Paris", country: "FR", lat: 48.86, lon: 2.35, weight: 5 },
      { name: "London", country: "GB", lat: 51.51, lon: -0.13, weight: 5 },
      { name: "Wien", country: "AT", lat: 48.21, lon: 16.37, weight: 3 },
      { name: "New York", country: "US", lat: 40.71, lon: -74.0, weight: 4 },
      { name: "Toronto", country: "CA", lat: 43.65, lon: -79.38, weight: 2 },
      { name: "Buenos Aires", country: "AR", lat: -34.6, lon: -58.38, weight: 1.5 },
      { name: "Melbourne", country: "AU", lat: -37.81, lon: 144.96, weight: 1.5 },
    ],
    pages: [
      { path: "/", weight: 34 },
      { path: "/shop", weight: 22 },
      { path: "/shop/miscela-etiopia", weight: 14 },
      { path: "/abbonamento", weight: 9 },
      { path: "/storia", weight: 6 },
      { path: "/contatti", weight: 4 },
    ],
    sources: [
      { name: "Google", weight: 41 },
      { name: "Instagram", weight: 27 },
      { name: "direct", weight: 18 },
      { name: "Email", weight: 9 },
      { name: "Facebook", weight: 5 },
    ],
    devices: [
      { kind: "mobile", share: 0.68 },
      { kind: "desktop", share: 0.27 },
      { kind: "tablet", share: 0.05 },
    ],
  },
  // Studio locale: quasi tutto da Milano e dintorni.
  "fisio-lab": {
    domain: "studiofisiolab.it",
    base: 74,
    growth: 0.018,
    perVisit: 2.1,
    avgSeconds: 96,
    bounce: 0.46,
    cities: [
      { name: "Milano", country: "IT", lat: 45.46, lon: 9.19, weight: 46 },
      { name: "Monza", country: "IT", lat: 45.58, lon: 9.27, weight: 12 },
      { name: "Bergamo", country: "IT", lat: 45.7, lon: 9.67, weight: 7 },
      { name: "Como", country: "IT", lat: 45.81, lon: 9.09, weight: 5 },
      { name: "Pavia", country: "IT", lat: 45.19, lon: 9.16, weight: 4 },
      { name: "Lugano", country: "CH", lat: 46.0, lon: 8.95, weight: 2 },
      { name: "London", country: "GB", lat: 51.51, lon: -0.13, weight: 1 },
    ],
    pages: [
      { path: "/", weight: 38 },
      { path: "/prenota", weight: 27 },
      { path: "/trattamenti", weight: 18 },
      { path: "/chi-siamo", weight: 8 },
      { path: "/contatti", weight: 6 },
    ],
    sources: [
      { name: "Google", weight: 52 },
      { name: "Google Maps", weight: 21 },
      { name: "direct", weight: 17 },
      { name: "WhatsApp", weight: 10 },
    ],
    devices: [
      { kind: "mobile", share: 0.74 },
      { kind: "desktop", share: 0.22 },
      { kind: "tablet", share: 0.04 },
    ],
  },
};

const FALLBACK: Profile = { ...PROFILES["fisio-lab"], domain: "", base: 0 };

export function siteAnalytics(projectId: string, now: number): SiteAnalytics {
  const p = PROFILES[projectId] ?? FALLBACK;
  const rand = rng(projectId);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  // 60 giorni: gli ultimi 30 più i 30 prima, per la variazione sul periodo precedente.
  const daily: DayStat[] = [];
  for (let i = 59; i >= 0; i--) {
    const at = today.getTime() - i * DAY;
    const weekday = new Date(at).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 0.82 : 1;
    const trend = 1 + p.growth * (59 - i);
    const noise = 0.82 + rand() * 0.36;
    // Oggi la giornata non è finita: conta solo le ore passate.
    const share = i === 0 ? Math.max(0.08, (now - at) / DAY) : 1;
    const visits = Math.round(p.base * weekend * trend * noise * share);
    daily.push({ at, visits, pageviews: Math.round(visits * (p.perVisit * (0.9 + rand() * 0.2))) });
  }
  return {
    domain: p.domain,
    daily,
    cities: p.cities,
    pages: p.pages,
    sources: p.sources,
    devices: p.devices,
    avgSeconds: p.avgSeconds,
    bounce: p.bounce,
    live: p.base === 0 ? 0 : Math.max(1, Math.round(p.base / 40 + rand() * 4)),
  };
}

/** Ripartisce un totale secondo i pesi, con somma esatta. */
function split<T extends { weight: number }>(items: T[], total: number): (T & { n: number })[] {
  const sum = items.reduce((s, x) => s + x.weight, 0) || 1;
  const out = items.map((x) => ({ ...x, n: Math.floor((total * x.weight) / sum) }));
  let rest = total - out.reduce((s, x) => s + x.n, 0);
  for (let i = 0; rest > 0; i = (i + 1) % out.length, rest--) out[i].n++;
  return out;
}

export function periodStats(a: SiteAnalytics, period: Period): PeriodStats {
  const days = a.daily.slice(-period);
  const before = a.daily.slice(-period * 2, -period);
  const visits = days.reduce((s, d) => s + d.visits, 0);
  const pageviews = days.reduce((s, d) => s + d.pageviews, 0);
  const prev = before.reduce((s, d) => s + d.visits, 0);

  const byCountry = new Map<string, number>();
  for (const c of split(a.cities, visits)) byCountry.set(c.country, (byCountry.get(c.country) ?? 0) + c.n);
  const countries = [...byCountry].map(([code, v]) => ({ code, visits: v })).sort((x, y) => y.visits - x.visits);

  return {
    visits,
    pageviews,
    change: before.length === period && prev > 0 ? visits / prev - 1 : null,
    days,
    countries,
    pages: split(a.pages, pageviews).map((x) => ({ path: x.path, views: x.n })),
    sources: split(a.sources, visits).map((x) => ({ name: x.name, visits: x.n })),
  };
}

/** Sceglie una città a caso, con probabilità proporzionale al peso. */
export function pickCity(cities: City[], r: number): City {
  const sum = cities.reduce((s, c) => s + c.weight, 0);
  let x = r * sum;
  for (const c of cities) {
    x -= c.weight;
    if (x <= 0) return c;
  }
  return cities[cities.length - 1];
}
