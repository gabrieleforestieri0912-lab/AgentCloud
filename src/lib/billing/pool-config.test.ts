import { describe, expect, it } from "vitest";
import { poolConfigFromUserAgent } from "./pool-config";

const period = (periodStart: string, periodEnd: string, now: string) => {
  const c = poolConfigFromUserAgent({ agent_slug: "a", config: { periodStart, periodEnd } }, new Date(now));
  return [c.periodStart.slice(0, 10), c.periodEnd?.slice(0, 10)];
};

describe("mese dei crediti", () => {
  const start = "2027-01-31T10:00:00Z";
  const end = "2028-01-31T10:00:00Z";

  it("piano annuale: il budget riparte ogni mese", () => {
    expect(period(start, end, "2027-02-01T00:00:00Z")).toEqual(["2027-01-31", "2027-02-28"]);
    expect(period(start, end, "2027-02-28T09:59:59Z")).toEqual(["2027-01-31", "2027-02-28"]);
    expect(period(start, end, "2027-02-28T10:00:00Z")).toEqual(["2027-02-28", "2027-03-31"]);
    expect(period(start, end, "2028-01-30T00:00:00Z")).toEqual(["2027-12-31", "2028-01-31"]);
  });

  it("dà dodici mesi, senza buchi", () => {
    const months = new Set<string>();
    for (let t = Date.parse(start); t < Date.parse(end); t += 12 * 3600_000) {
      months.add(period(start, end, new Date(t).toISOString()).join());
    }
    expect(months.size).toBe(12);
  });

  it("scaduto senza rinnovo resta l'ultimo mese", () => {
    expect(period(start, end, "2028-03-10T00:00:00Z")).toEqual(["2027-12-31", "2028-01-31"]);
  });

  it("piano mensile: il periodo resta quello di Stripe", () => {
    expect(period("2027-01-31T10:00:00Z", "2027-02-28T10:00:00Z", "2027-02-10T00:00:00Z")).toEqual(["2027-01-31", "2027-02-28"]);
    expect(period("2027-03-15T10:00:00Z", "2027-04-15T10:00:00Z", "2027-04-20T00:00:00Z")).toEqual(["2027-03-15", "2027-04-15"]);
  });
});
