import { describe, expect, it } from "vitest";
import {
  aggregateVisits,
  cleanPath,
  deviceOf,
  geoFromHeaders,
  isBot,
  isPagePath,
  sourceOf,
  visitorHash,
  type VisitRow,
} from "./site-visits";

const NOW = Date.parse("2026-12-17T12:00:00Z");
const H = 3_600_000;
const DAY = 24 * H;

let seq = 0;
const row = (over: Partial<VisitRow> & { ago: number }): VisitRow => ({
  id: ++seq,
  slug: "pizzeria",
  at: new Date(NOW - over.ago).toISOString(),
  path: "/",
  source: null,
  country: "IT",
  city: "Milano",
  lat: 45.46,
  lon: 9.19,
  device: "mobile",
  visitor: "v1",
  ...over,
});

describe("site visits", () => {
  it("ignora bot, anteprime dei link e client senza user agent", () => {
    expect(isBot(null)).toBe(true);
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot("WhatsApp/2.23.20.0")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1")).toBe(false);
  });

  it("riconosce il dispositivo", () => {
    expect(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe("mobile");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari")).toBe("mobile");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0)")).toBe("tablet");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131")).toBe("desktop");
  });

  it("conta solo le pagine, con percorsi puliti", () => {
    expect(isPagePath("/")).toBe(true);
    expect(isPagePath("/menu")).toBe(true);
    expect(isPagePath("/index.html")).toBe(true);
    expect(isPagePath("/favicon.ico")).toBe(false);
    expect(cleanPath("/menu?utm=x#top")).toBe("/menu");
    expect(cleanPath(null)).toBe("/");
  });

  it("dà un nome alla provenienza e ignora la navigazione interna", () => {
    expect(sourceOf("https://www.google.it/", "pizzeria.agentcloud.site")).toBe("Google");
    expect(sourceOf("https://l.instagram.com/?u=x", null)).toBe("Instagram");
    expect(sourceOf("https://pizzeria.agentcloud.site/menu", "pizzeria.agentcloud.site")).toBeNull();
    expect(sourceOf("https://blog.example.org/post", null)).toBe("blog.example.org");
    expect(sourceOf(null, null)).toBeNull();
    expect(sourceOf("not a url", null)).toBeNull();
  });

  it("legge paese, città e coordinate dagli header dell'hosting", () => {
    const h = new Headers({
      "x-vercel-ip-country": "it",
      "x-vercel-ip-city": "Reggio%20Emilia",
      "x-vercel-ip-latitude": "44.69",
      "x-vercel-ip-longitude": "10.63",
    });
    expect(geoFromHeaders(h)).toEqual({ country: "IT", city: "Reggio Emilia", lat: 44.69, lon: 10.63 });
    expect(geoFromHeaders(new Headers())).toEqual({ country: null, city: null, lat: null, lon: null });
  });

  it("l'hash del visitatore cambia ogni giorno e non contiene l'IP", async () => {
    const a = await visitorHash("1.2.3.4", "UA", "pizzeria", new Date(NOW), "salt");
    const b = await visitorHash("1.2.3.4", "UA", "pizzeria", new Date(NOW + DAY), "salt");
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[0-9a-f]{24}$/);
    expect(a).not.toContain("1.2.3.4");
  });

  it("aggrega visite, pagine, paesi, sorgenti e confronto col periodo prima", () => {
    const rows: VisitRow[] = [
      // Oggi: v1 vede due pagine (una visita), v2 una sola pagina da Berlino via Google.
      row({ ago: 2 * 60_000, visitor: "v1", path: "/" }),
      row({ ago: 1 * 60_000, visitor: "v1", path: "/menu" }),
      row({ ago: 3 * H, visitor: "v2", country: "DE", city: "Berlin", lat: 52.5, lon: 13.4, source: "Google", device: "desktop" }),
      // Ieri: v1 torna (nuovo giorno = nuova visita).
      row({ ago: DAY, visitor: "v1" }),
      // Periodo precedente (10 giorni fa): una visita.
      row({ ago: 10 * DAY, visitor: "v9" }),
    ];
    const d = aggregateVisits(rows, 7, NOW);
    expect(d.visits).toBe(3);
    expect(d.pageviews).toBe(4);
    expect(d.change).toBe(2);
    expect(d.live).toBe(1);
    expect(d.days).toHaveLength(7);
    expect(d.days.at(-1)?.visits).toBe(2);
    expect(d.countries).toEqual([{ code: "IT", visits: 2 }, { code: "DE", visits: 1 }]);
    expect(d.cities[0]).toMatchObject({ name: "Milano", weight: 2 });
    expect(d.pages[0]).toEqual({ path: "/", views: 3 });
    expect(d.sources).toEqual([{ name: "direct", visits: 2 }, { name: "Google", visits: 1 }]);
    expect(d.bounce).toBeCloseTo(2 / 3);
    expect(d.recent[0].path).toBe("/menu");
  });

  it("senza visite restituisce zeri e nessun confronto", () => {
    const d = aggregateVisits([], 30, NOW);
    expect(d.visits).toBe(0);
    expect(d.change).toBeNull();
    expect(d.bounce).toBeNull();
    expect(d.days).toHaveLength(30);
  });
});
