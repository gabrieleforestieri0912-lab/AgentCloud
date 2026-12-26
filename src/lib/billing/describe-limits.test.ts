import { describe, expect, it } from "vitest";
import { describeLimits, type UsageLimits } from "./describe-limits";

const win = (usedCredits: number, limitCredits: number, resetAt: string | null = "2026-12-28T10:00:00Z") => ({
  used: usedCredits * 1000,
  limit: limitCredits * 1000,
  ratio: usedCredits / limitCredits,
  resetAt,
});
const pro: UsageLimits = { windows: { session: win(100, 625), weekly: win(200, 1250), planName: "Pro" }, trial: null, unenforced: false };

describe("limiti da mostrare", () => {
  it("il titolo segue la riga con meno crediti, mese compreso", () => {
    expect(describeLimits(pro, "en").headline).toBe("525 credits left");
    const { rows, headline, subline } = describeLimits(pro, "en", { label: "This month", window: win(4990, 5000) });
    expect(rows.map((r) => r.left)).toEqual([525, 1050, 10]);
    expect(headline).toBe("10 credits left");
    expect(subline).toBe("Pro plan");
  });

  it("crediti finiti: dice quando si ricaricano", () => {
    const empty = describeLimits({ ...pro, windows: { ...pro.windows!, session: win(700, 625) } }, "en");
    expect(empty.level).toBe(0);
    expect(empty.subline).toBe(empty.rows[0].detail);
  });

  it("piano Free e account senza limiti", () => {
    const trial = { used: 3, limit: 10, endsAt: "2026-12-20T00:00:00Z", freeResetAt: "2026-12-28T00:00:00Z" };
    expect(describeLimits({ windows: null, trial, unenforced: false }, "en")).toMatchObject({ headline: "7 credits left", subline: "Free plan" });
    expect(describeLimits({ windows: null, trial: null, unenforced: true }, "en")).toMatchObject({ rows: [], level: 1, headline: "Unlimited credits" });
  });
});
