import { describe, expect, it } from "vitest";
import {
  countBySource,
  isSignupSourceId,
  shouldAskSignupSource,
  sourceFromUserAgent,
  storedSignupSource,
} from "./attribution";

const NOW = Date.parse("2026-12-20T10:00:00Z");
const DAY = 86_400_000;

describe("sourceFromUserAgent", () => {
  it("riconosce i browser interni delle app social", () => {
    expect(sourceFromUserAgent("Mozilla/5.0 (iPhone) Mobile/15E148 Instagram 300.0.0")).toBe("instagram");
    expect(sourceFromUserAgent("Mozilla/5.0 musical_ly_33.1.0 BytedanceWebview/d8a21c6")).toBe("tiktok");
    expect(sourceFromUserAgent("Mozilla/5.0 [FBAN/FBIOS;FBAV/450.0]")).toBe("facebook");
    expect(sourceFromUserAgent("Mozilla/5.0 LinkedInApp")).toBe("linkedin");
  });

  it("un browser normale non è una provenienza", () => {
    expect(sourceFromUserAgent("Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36")).toBeNull();
    expect(sourceFromUserAgent(null)).toBeNull();
  });
});

describe("shouldAskSignupSource", () => {
  it("chiede agli account nuovi senza provenienza", () => {
    expect(shouldAskSignupSource({ created_at: new Date(NOW - DAY).toISOString(), app_metadata: {} }, NOW)).toBe(true);
  });

  it("non chiede se la provenienza c'è, se ha già detto di no o se l'account è vecchio", () => {
    const fresh = new Date(NOW - DAY).toISOString();
    expect(
      shouldAskSignupSource({ created_at: fresh, app_metadata: { signup_source: { source: "tiktok", method: "asked", at: fresh } } }, NOW),
    ).toBe(false);
    expect(shouldAskSignupSource({ created_at: fresh, app_metadata: { signup_source_skipped: true } }, NOW)).toBe(false);
    expect(shouldAskSignupSource({ created_at: new Date(NOW - 8 * DAY).toISOString(), app_metadata: {} }, NOW)).toBe(false);
  });
});

describe("dati salvati", () => {
  it("accetta solo canali noti", () => {
    expect(isSignupSourceId("youtube")).toBe(true);
    expect(isSignupSourceId("myspace")).toBe(false);
    expect(storedSignupSource({ signup_source: { source: "myspace" } })).toBeNull();
  });

  it("conta le registrazioni per canale nel periodo", () => {
    const since = new Date("2026-12-01T00:00:00Z");
    const rows = countBySource(
      [
        { created_at: "2026-12-10T00:00:00Z", app_metadata: { signup_source: { source: "tiktok" } } },
        { created_at: "2026-12-11T00:00:00Z", app_metadata: { signup_source: { source: "tiktok" } } },
        { created_at: "2026-12-12T00:00:00Z", app_metadata: {} },
        { created_at: "2026-11-01T00:00:00Z", app_metadata: { signup_source: { source: "youtube" } } },
      ],
      since,
    );
    expect(rows).toEqual([
      { source: "tiktok", signups: 2 },
      { source: "unknown", signups: 1 },
    ]);
  });
});
