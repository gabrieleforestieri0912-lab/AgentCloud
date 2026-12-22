import { describe, expect, it } from "vitest";
import { computeUsageWindows, exhaustedWindow, formatWait } from "./usage-windows";

const PERIOD = { monthlyLimit: 800, periodStart: "2026-12-01T00:00:00Z", periodEnd: "2027-01-01T00:00:00Z" };
const compute = (now: string, runs: [string, number][]) =>
  computeUsageWindows({ ...PERIOD, now: new Date(now), runs: runs.map(([at, tokens]) => ({ at, tokens })) });

describe("computeUsageWindows", () => {
  it("la finestra di 5 ore parte dal primo messaggio", () => {
    const w = compute("2026-12-08T12:00:00Z", [
      ["2026-12-08T09:10:00Z", 30],
      ["2026-12-08T11:00:00Z", 20],
    ]);
    expect(w.session).toEqual({ used: 50, limit: 100, ratio: 0.5, resetAt: "2026-12-08T14:10:00.000Z" });
    expect(w.weekly).toEqual({ used: 50, limit: 200, ratio: 0.25, resetAt: "2026-12-15T00:00:00.000Z" });
  });

  it("dopo 5 ore riparte da zero, la settimana no", () => {
    const old: [string, number][] = [["2026-12-08T09:00:00Z", 100]];
    expect(exhaustedWindow(compute("2026-12-08T13:59:00Z", old))).toBe("session");
    const after = compute("2026-12-08T14:00:00Z", old);
    expect(after.session).toMatchObject({ used: 0, resetAt: null });
    expect(after.weekly.used).toBe(100);
    expect(exhaustedWindow(after)).toBeNull();
    expect(compute("2026-12-08T15:00:00Z", [...old, ["2026-12-08T14:30:00Z", 5]]).session.used).toBe(5);
  });

  it("la settimana si chiude al rinnovo del piano e blocca prima delle 5 ore", () => {
    const w = compute("2026-12-30T12:00:00Z", [["2026-12-30T11:00:00Z", 200]]);
    expect(w.weekly.resetAt).toBe("2027-01-01T00:00:00.000Z");
    expect(exhaustedWindow(w)).toBe("weekly");
  });
});

it("formatWait arrotonda per eccesso", () => {
  const now = new Date("2026-12-08T12:00:00Z");
  expect(formatWait("2026-12-08T14:10:00Z", "it-IT", now)).toBe("3 ore");
  expect(formatWait("2026-12-08T12:00:30Z", "it-IT", now)).toBe("1 minuto");
  expect(formatWait("2026-12-15T00:00:00Z", "en-US", now)).toBe("7 days");
});
