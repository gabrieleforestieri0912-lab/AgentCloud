import { beforeEach, describe, expect, it, vi } from "vitest";
import { TRIAL_CREDITS, TRIAL_LAUNCH_DATE, trialStatus, trialWindow } from "./trial";

const DAY = 24 * 60 * 60 * 1000;

describe("trialWindow", () => {
  it("chi era già iscritto riceve 14 giorni dal lancio della prova", () => {
    const w = trialWindow(new Date("2025-03-01T10:00:00Z"));
    expect(w.startsAt).toEqual(TRIAL_LAUNCH_DATE);
    expect(w.endsAt.getTime() - w.startsAt.getTime()).toBe(14 * DAY);
  });

  it("chi si registra dopo il lancio parte dalla registrazione", () => {
    const signup = new Date(TRIAL_LAUNCH_DATE.getTime() + 3 * DAY);
    expect(trialWindow(signup).startsAt).toEqual(signup);
  });

  it("senza data di registrazione parte dal lancio", () => {
    expect(trialWindow(null).startsAt).toEqual(TRIAL_LAUNCH_DATE);
    expect(trialWindow(new Date("nope")).startsAt).toEqual(TRIAL_LAUNCH_DATE);
  });
});

describe("trialStatus", () => {
  const window = trialWindow(null);
  const during = new Date(window.startsAt.getTime() + 2 * DAY);

  it("conta i crediti rimasti durante la prova", () => {
    const s = trialStatus({ window, used: 10, now: during });
    expect(s).toMatchObject({ expired: false, limit: TRIAL_CREDITS, remaining: TRIAL_CREDITS - 10, daysLeft: 12 });
  });

  it("gli inviti aggiungono crediti", () => {
    expect(trialStatus({ window, used: 0, extraCredits: 6, now: during }).limit).toBe(TRIAL_CREDITS + 6);
  });

  it("scaduta la prova non resta nulla, anche con crediti inutilizzati", () => {
    const s = trialStatus({ window, used: 0, now: window.endsAt });
    expect(s).toMatchObject({ expired: true, remaining: 0, daysLeft: 0 });
  });
});

const signupDate = vi.fn<() => Promise<Date | null>>();
const usedSince = vi.fn<() => Promise<number>>();
const referral = vi.fn();

vi.mock("./free-limit", () => ({
  FREE_MESSAGES_PER_DAY: 5,
  getFreeMessagesUsed: vi.fn(async () => 0),
  incrementAnonymousFreeCount: vi.fn(),
  getSignupDate: () => signupDate(),
  getMessagesUsedSince: () => usedSince(),
}));
vi.mock("./referral-bonus", () => ({ getReferralBonusState: () => referral() }));
vi.mock("@/lib/i18n/api-errors", () => ({
  apiErrorMessageForLocale: (_l: string, key: string) => key,
}));

describe("checkFreeUsage (utente con account)", () => {
  const during = new Date(TRIAL_LAUNCH_DATE.getTime() + DAY);

  beforeEach(() => {
    signupDate.mockResolvedValue(null);
    usedSince.mockResolvedValue(0);
    referral.mockResolvedValue({ available: 0, earned: 0, spent: 0, referrals: 0, code: "abc" });
  });

  it("consente i messaggi durante la prova", async () => {
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("user-1", { now: during });
    expect(u).toMatchObject({ allowed: true, code: null, remaining: TRIAL_CREDITS });
    expect(u.trial?.expired).toBe(false);
  });

  it("blocca a crediti finiti", async () => {
    usedSince.mockResolvedValue(TRIAL_CREDITS);
    const { checkFreeUsage, freeUsageDeniedBody } = await import("./free-usage");
    const u = await checkFreeUsage("user-1", { now: during });
    expect(u).toMatchObject({ allowed: false, code: "TRIAL_CREDITS_USED" });
    expect(freeUsageDeniedBody(u, "it")).toMatchObject({ code: "TRIAL_CREDITS_USED", error: "trialCreditsUsed" });
  });

  it("gli inviti valgono dopo i crediti della prova", async () => {
    usedSince.mockResolvedValue(TRIAL_CREDITS + 1);
    referral.mockResolvedValue({ available: 0, earned: 3, spent: 0, referrals: 1, code: "abc" });
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("user-1", { now: during });
    expect(u).toMatchObject({ allowed: true, remaining: 2 });
    expect(u.bonus).toMatchObject({ earned: 3, spent: 1, available: 2 });
  });

  it("blocca a prova scaduta", async () => {
    const { checkFreeUsage } = await import("./free-usage");
    const after = new Date(TRIAL_LAUNCH_DATE.getTime() + 15 * DAY);
    const u = await checkFreeUsage("user-1", { now: after });
    expect(u).toMatchObject({ allowed: false, code: "TRIAL_ENDED", remaining: 0 });
  });

  it("gli ospiti restano sulla demo giornaliera", async () => {
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("anonymous", { guestUsed: 5 });
    expect(u).toMatchObject({ allowed: false, code: "FREE_LIMIT_REACHED", trial: null, limit: 5 });
  });
});
