import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  SEVEN_DAY_TRIAL_DATE,
  TRIAL_CREDITS,
  TRIAL_LAUNCH_DATE,
  trialStatus,
  trialWindow,
} from "./trial";

const DAY = 24 * 60 * 60 * 1000;

describe("trialWindow", () => {
  it("chi era già iscritto riceve 14 giorni dal lancio della prova", () => {
    const w = trialWindow(new Date("2025-03-01T10:00:00Z"));
    expect(w.startsAt).toEqual(TRIAL_LAUNCH_DATE);
    expect(w.endsAt.getTime() - w.startsAt.getTime()).toBe(14 * DAY);
  });

  it("chi si è registrato prima dei 7 giorni tiene i 14 promessi, dalla registrazione", () => {
    const signup = new Date(SEVEN_DAY_TRIAL_DATE.getTime() - 1);
    const w = trialWindow(signup);
    expect(w.startsAt).toEqual(signup);
    expect(w.endsAt.getTime() - w.startsAt.getTime()).toBe(14 * DAY);
  });

  it("i nuovi account hanno 7 giorni dalla registrazione", () => {
    const w = trialWindow(SEVEN_DAY_TRIAL_DATE);
    expect(w.startsAt).toEqual(SEVEN_DAY_TRIAL_DATE);
    expect(w.endsAt.getTime() - w.startsAt.getTime()).toBe(7 * DAY);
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
const usedSince = vi.fn<(since: Date) => Promise<number>>();
const referral = vi.fn();

vi.mock("./free-limit", () => ({
  FREE_MESSAGES_PER_DAY: 5,
  getFreeMessagesUsed: vi.fn(async () => 0),
  incrementAnonymousFreeCount: vi.fn(),
  getSignupDate: () => signupDate(),
  getMessagesUsedSince: (_id: string, since: Date) => usedSince(since),
}));
vi.mock("./referral-bonus", () => ({ getReferralBonusState: () => referral() }));
vi.mock("@/lib/i18n/api-errors", () => ({
  apiErrorMessageForLocale: (_l: string, key: string) => key,
}));

describe("checkFreeUsage (utente con account)", () => {
  const during = new Date(TRIAL_LAUNCH_DATE.getTime() + DAY);

  beforeEach(() => {
    signupDate.mockResolvedValue(null);
    usedSince.mockReset().mockResolvedValue(0);
    referral.mockResolvedValue({ available: 0, earned: 0, spent: 0, referrals: 0, code: "abc" });
  });

  it("consente i messaggi durante la prova", async () => {
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("user-1", { now: during });
    expect(u).toMatchObject({ allowed: true, code: null, remaining: TRIAL_CREDITS });
    expect(u.trial?.expired).toBe(false);
  });

  it("a crediti finiti passa al piano Free: assistente sì, altri agenti no", async () => {
    usedSince.mockResolvedValue(TRIAL_CREDITS);
    const { checkFreeUsage, freeUsageDeniedBody } = await import("./free-usage");
    // L'ultimo credito della prova non consuma i messaggi del piano Free.
    expect(await checkFreeUsage("user-1", { now: during })).toMatchObject({
      allowed: true, code: null, onFreePlan: true, limit: 5, remaining: 5,
    });
    const agent = await checkFreeUsage("user-1", { now: during, agentSlug: "seo-agent" });
    expect(agent).toMatchObject({ allowed: false, code: "TRIAL_CREDITS_USED", remaining: 0 });
    expect(freeUsageDeniedBody(agent, "it")).toMatchObject({ code: "TRIAL_CREDITS_USED", error: "trialCreditsUsed" });
  });

  it("gli inviti valgono dopo i crediti della prova", async () => {
    usedSince.mockResolvedValue(TRIAL_CREDITS + 1);
    referral.mockResolvedValue({ available: 0, earned: 3, spent: 0, referrals: 1, code: "abc" });
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("user-1", { now: during });
    expect(u).toMatchObject({ allowed: true, remaining: 2 });
    expect(u.bonus).toMatchObject({ earned: 3, spent: 1, available: 2 });
  });

  describe("a prova scaduta (piano Free)", () => {
    const after = new Date(TRIAL_LAUNCH_DATE.getTime() + 15.5 * DAY);

    it("l'assistente resta utilizzabile, contando solo i messaggi di oggi", async () => {
      const today = new Date(TRIAL_LAUNCH_DATE.getTime() + 15 * DAY);
      usedSince.mockImplementation(async (since) => (since.getTime() === today.getTime() ? 2 : 400));
      const { checkFreeUsage } = await import("./free-usage");
      for (const agentSlug of [undefined, "assistant"]) {
        expect(await checkFreeUsage("user-1", { now: after, agentSlug })).toMatchObject({
          allowed: true, code: null, onFreePlan: true, used: 2, limit: 5, remaining: 3,
        });
      }
    });

    it("il giorno della scadenza non conta i messaggi fatti durante la prova", async () => {
      const signup = new Date(SEVEN_DAY_TRIAL_DATE.getTime() + DAY / 2);
      const end = signup.getTime() + 7 * DAY;
      signupDate.mockResolvedValue(signup);
      usedSince.mockImplementation(async (since) => (since.getTime() === end ? 1 : 90));
      const { checkFreeUsage } = await import("./free-usage");
      const u = await checkFreeUsage("user-1", { now: new Date(end + 1000) });
      expect(u).toMatchObject({ allowed: true, used: 1, remaining: 4 });
    });

    it("finiti i messaggi del giorno blocca fino al reset", async () => {
      usedSince.mockResolvedValue(5);
      const { checkFreeUsage, freeUsageDeniedBody } = await import("./free-usage");
      const u = await checkFreeUsage("user-1", { now: after });
      expect(u).toMatchObject({ allowed: false, code: "FREE_LIMIT_REACHED", remaining: 0 });
      expect(freeUsageDeniedBody(u, "it")).toMatchObject({ error: "freePlanLimitReached" });
    });

    it("gli altri agenti richiedono un piano", async () => {
      const { checkFreeUsage } = await import("./free-usage");
      const u = await checkFreeUsage("user-1", { now: after, agentSlug: "business-manager" });
      expect(u).toMatchObject({ allowed: false, code: "TRIAL_ENDED", remaining: 0 });
    });
  });

  it("gli ospiti restano sulla demo giornaliera", async () => {
    const { checkFreeUsage } = await import("./free-usage");
    const u = await checkFreeUsage("anonymous", { guestUsed: 5 });
    expect(u).toMatchObject({ allowed: false, code: "FREE_LIMIT_REACHED", trial: null, limit: 5 });
  });
});
