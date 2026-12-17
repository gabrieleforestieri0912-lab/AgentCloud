/**
 * Visite dei siti pubblicati (tabella `site_visits`, vedi
 * supabase/schema-site-visits.sql). Una riga per pagina servita a un browser.
 *
 * Senza cookie e senza IP salvati: il visitatore è un hash che cambia ogni
 * giorno (IP + user agent + sito + data + sale), quindi non si può seguire
 * nessuno da un giorno all'altro. Paese, città e coordinate arrivano già
 * approssimati dagli header di geolocalizzazione dell'hosting.
 *
 * Puro (niente DB né rete): testato in site-visits.test.ts.
 */

export type Device = "mobile" | "desktop" | "tablet";

/** Riga come esce dal database. */
export type VisitRow = {
  id: number;
  slug: string;
  at: string;
  path: string;
  source: string | null;
  country: string | null;
  city: string | null;
  lat: number | null;
  lon: number | null;
  device: Device;
  visitor: string;
};

export type City = { name: string; country: string; lat: number; lon: number; weight: number };
export type RecentVisit = { id: number; at: number; city: string; country: string; lat: number | null; lon: number | null; path: string; site: string };

/** Tutto quello che mostrano card e pagina Visitatori, per un periodo. */
export type VisitorsData = {
  period: 7 | 30;
  visits: number;
  pageviews: number;
  /** Variazione delle visite sul periodo precedente (0.12 = +12%); null se non confrontabile. */
  change: number | null;
  /** Visitatori diversi negli ultimi 5 minuti. */
  live: number;
  days: { at: number; visits: number }[];
  countries: { code: string; visits: number }[];
  cities: City[];
  pages: { path: string; views: number }[];
  sources: { name: string; visits: number }[];
  devices: { kind: Device; share: number }[];
  /** Quota di visite che vedono una pagina sola; null senza visite. */
  bounce: number | null;
  /** Secondi medi sul sito; null quando non misurabile. */
  avgSeconds: number | null;
  recent: RecentVisit[];
};

export const PERIODS = [7, 30] as const;
export type Period = (typeof PERIODS)[number];
export const LIVE_WINDOW_MS = 5 * 60_000;
const DAY = 86_400_000;

const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|httpclient|okhttp|go-http|axios|node-fetch/i;

export function isBot(userAgent: string | null): boolean {
  return !userAgent || BOT.test(userAgent);
}

export function deviceOf(userAgent: string): Device {
  if (/ipad|tablet|(android(?!.*mobile))|kindle|silk/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android|phone/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Solo pagine: niente favicon, immagini o altri file chiesti dal browser. */
export function isPagePath(path: string): boolean {
  const last = path.split("/").pop() ?? "";
  return !last.includes(".") || /\.html?$/i.test(last);
}

/** Percorso pulito e corto: senza query, al massimo 200 caratteri. */
export function cleanPath(path: string | null): string {
  const p = (path ?? "/").split(/[?#]/)[0] || "/";
  return (p.startsWith("/") ? p : `/${p}`).slice(0, 200);
}

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/(^|\.)whatsapp\.(com|net)$|^wa\.me$/, "WhatsApp"],
];

/**
 * Da dove arriva la visita: nome riconoscibile del sito di provenienza,
 * `null` per accesso diretto o navigazione interna allo stesso sito.
 */
export function sourceOf(referrer: string | null, ownHost: string | null): string | null {
  if (!referrer) return null;
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  if (!host || (ownHost && host === ownHost.toLowerCase().split(":")[0])) return null;
  for (const [re, name] of SOURCES) if (re.test(host)) return name;
  return host.slice(0, 100);
}

/** Header di geolocalizzazione di Vercel (città codificata in URL). */
export function geoFromHeaders(h: Headers) {
  const num = (v: string | null) => {
    const n = v === null ? NaN : Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const rawCity = h.get("x-vercel-ip-city");
  let city: string | null = null;
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity).slice(0, 80);
    } catch {
      city = rawCity.slice(0, 80);
    }
  }
  const country = (h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "").toUpperCase();
  return {
    country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
    city,
    lat: num(h.get("x-vercel-ip-latitude")),
    lon: num(h.get("x-vercel-ip-longitude")),
  };
}

/** Hash giornaliero del visitatore: SHA-256 di IP, user agent, sito, data e sale. */
export async function visitorHash(ip: string, userAgent: string, slug: string, at: Date, salt: string): Promise<string> {
  const day = at.toISOString().slice(0, 10);
  const bytes = new TextEncoder().encode(`${salt}|${day}|${slug}|${ip}|${userAgent}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

const dayStart = (t: number) => {
  const d = new Date(t);
  d.setUTCHours(0, 0, 0, 0);
  return d.getTime();
};

/**
 * Aggrega le righe (ultimi `period * 2` giorni, per il confronto) nei numeri
 * del periodo. Una "visita" è un visitatore in un giorno su un sito.
 */
export function aggregateVisits(rows: VisitRow[], period: Period, now: number): VisitorsData {
  const today = dayStart(now);
  const from = today - (period - 1) * DAY;
  const prevFrom = from - period * DAY;

  const inPeriod = rows.filter((r) => Date.parse(r.at) >= from);
  const prev = rows.filter((r) => {
    const t = Date.parse(r.at);
    return t >= prevFrom && t < from;
  });
  const visitKey = (r: VisitRow) => `${r.slug}|${r.visitor}|${dayStart(Date.parse(r.at))}`;

  // Visite: la prima riga di ogni visitatore-giorno porta paese, città, sorgente.
  const visits = new Map<string, { first: VisitRow; pages: number }>();
  for (const r of [...inPeriod].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) {
    const k = visitKey(r);
    const v = visits.get(k);
    if (v) v.pages++;
    else visits.set(k, { first: r, pages: 1 });
  }
  const prevVisits = new Set(prev.map(visitKey)).size;

  const days = Array.from({ length: period }, (_, i) => ({ at: from + i * DAY, visits: 0 }));
  const countries = new Map<string, number>();
  const cities = new Map<string, City>();
  const sources = new Map<string, number>();
  const devices = new Map<Device, number>();
  let single = 0;
  for (const { first, pages } of visits.values()) {
    const idx = Math.floor((dayStart(Date.parse(first.at)) - from) / DAY);
    if (days[idx]) days[idx].visits++;
    if (first.country) countries.set(first.country, (countries.get(first.country) ?? 0) + 1);
    if (first.country && first.city && first.lat !== null && first.lon !== null) {
      const k = `${first.country}|${first.city}`;
      const c = cities.get(k);
      if (c) c.weight++;
      else cities.set(k, { name: first.city, country: first.country, lat: first.lat, lon: first.lon, weight: 1 });
    }
    const src = first.source ?? "direct";
    sources.set(src, (sources.get(src) ?? 0) + 1);
    devices.set(first.device, (devices.get(first.device) ?? 0) + 1);
    if (pages === 1) single++;
  }

  const pages = new Map<string, number>();
  for (const r of inPeriod) pages.set(r.path, (pages.get(r.path) ?? 0) + 1);

  const total = visits.size;
  const desc = <K,>(m: Map<K, number>) => [...m].sort((a, b) => b[1] - a[1]);
  const liveSince = now - LIVE_WINDOW_MS;

  return {
    period,
    visits: total,
    pageviews: inPeriod.length,
    change: prevVisits > 0 ? total / prevVisits - 1 : null,
    live: new Set(inPeriod.filter((r) => Date.parse(r.at) >= liveSince).map((r) => `${r.slug}|${r.visitor}`)).size,
    days,
    countries: desc(countries).map(([code, n]) => ({ code, visits: n })),
    cities: [...cities.values()].sort((a, b) => b.weight - a.weight).slice(0, 60),
    pages: desc(pages).slice(0, 8).map(([path, views]) => ({ path, views })),
    sources: desc(sources).slice(0, 8).map(([name, n]) => ({ name, visits: n })),
    devices: desc(devices).map(([kind, n]) => ({ kind, share: total ? n / total : 0 })),
    bounce: total ? single / total : null,
    avgSeconds: null,
    recent: [...inPeriod]
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, 8)
      .map((r) => ({
        id: r.id,
        at: Date.parse(r.at),
        city: r.city ?? "",
        country: r.country ?? "",
        lat: r.lat,
        lon: r.lon,
        path: r.path,
        site: r.slug,
      })),
  };
}

/** Percorso del segnale di visita sul dominio del sito (non è una pagina del sito). */
export const VISIT_PATH = "/_ac/visit";

/**
 * Segnale di visita aggiunto in fondo a ogni pagina servita: parte solo nei
 * browser che eseguono JavaScript (i bot di solito no), una volta per pagina,
 * e porta percorso e provenienza originale.
 */
export function withVisitBeacon(html: string): string {
  const script =
    `<script>try{fetch("${VISIT_PATH}",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},` +
    `body:JSON.stringify({p:location.pathname,r:document.referrer})})}catch(e){}</script>`;
  const end = html.toLowerCase().lastIndexOf("</body>");
  return end === -1 ? html + script : html.slice(0, end) + script + html.slice(end);
}
