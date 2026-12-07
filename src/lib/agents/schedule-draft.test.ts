import { describe, expect, it } from "vitest";
import {
  cronFromTiming,
  instructionsFromConversation,
  weekdayNames,
} from "./schedule-draft";

describe("cronFromTiming", () => {
  const base = { time: "09:30", weekday: 1, cron: "" };

  it("builds each preset", () => {
    expect(cronFromTiming({ ...base, preset: "hourly" })).toBe("30 * * * *");
    expect(cronFromTiming({ ...base, preset: "daily" })).toBe("30 9 * * *");
    expect(cronFromTiming({ ...base, preset: "weekdays" })).toBe("30 9 * * 1-5");
    expect(cronFromTiming({ ...base, preset: "weekly" })).toBe("30 9 * * 1");
  });

  it("clamps out-of-range values", () => {
    expect(cronFromTiming({ preset: "weekly", time: "27:75", weekday: 9, cron: "" })).toBe(
      "59 23 * * 6",
    );
  });

  it("passes a custom cron through trimmed", () => {
    expect(cronFromTiming({ ...base, preset: "custom", cron: " 0 8 * * 1 " })).toBe("0 8 * * 1");
  });
});

describe("weekdayNames", () => {
  it("starts on Sunday and follows the locale", () => {
    expect(weekdayNames("en")[0]).toBe("Sunday");
    expect(weekdayNames("it")[1]).toBe("Lunedì");
  });
});

describe("instructionsFromConversation", () => {
  it("keeps a single request as is", () => {
    expect(
      instructionsFromConversation([
        { role: "user", content: " Riassumi gli ordini di ieri " },
        { role: "assistant", content: "Ecco il riassunto" },
      ]),
    ).toBe("Riassumi gli ordini di ieri");
  });

  it("lists several requests and skips replies", () => {
    expect(
      instructionsFromConversation([
        { role: "user", content: "Riassumi gli ordini" },
        { role: "assistant", content: "Fatto" },
        { role: "user", content: "Mandali via email a Marco" },
      ]),
    ).toBe("- Riassumi gli ordini\n- Mandali via email a Marco");
  });

  it("keeps the latest requests within the server limit", () => {
    const long = "x".repeat(5_000);
    const result = instructionsFromConversation([
      { role: "user", content: `first ${long}` },
      { role: "user", content: `second ${long}` },
    ]);
    expect(result.startsWith("- second")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(8_000);
  });

  it("returns an empty string without requests", () => {
    expect(instructionsFromConversation([{ role: "assistant", content: "Ciao" }])).toBe("");
  });
});
