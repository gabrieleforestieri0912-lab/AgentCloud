import { describe, expect, it } from "vitest";
import { SHOPIFY_LAUNCH_CONFIG } from "@/lib/agents/feature-flags";
import { currentPlan, planChange, planTokens, subscriptionState, tierFromPlanId, type UserAgentRow } from "./plan-change";

const planRow = (slug: string, planId = "shopify-starter", sub = "sub_1"): UserAgentRow => ({
  agent_slug: slug,
  status: "active",
  stripe_subscription_id: sub,
  config: { activatedVia: "plan", planId, vertical: "shopify" },
});

describe("currentPlan", () => {
  it("riconosce il piano e i suoi agenti", () => {
    const plan = currentPlan([
      planRow("support-agent"),
      planRow("lead-capture"),
      planRow("copywriter"),
      { agent_slug: "seo-agent", status: "active", stripe_subscription_id: "sub_2", config: { activatedVia: "agent" } },
    ]);
    expect(plan).toEqual({
      subscriptionId: "sub_1",
      tier: "starter",
      vertical: "shopify",
      agents: ["support-agent", "lead-capture", "copywriter"],
    });
  });

  it("null senza un piano attivo", () => {
    expect(currentPlan([])).toBeNull();
    expect(currentPlan([{ ...planRow("support-agent"), status: "canceled" }])).toBeNull();
    expect(currentPlan([{ ...planRow("support-agent"), stripe_subscription_id: "paypal_1" }])).toBeNull();
  });
});

describe("planChange", () => {
  const basic = currentPlan([planRow("support-agent"), planRow("lead-capture"), planRow("copywriter")])!;
  const pro = currentPlan([planRow("support-agent", "shopify-growth")])!;

  it("Basic → Pro è un upgrade a tutti gli agenti", () => {
    expect(planChange(basic, "growth", null)).toEqual({
      ok: true,
      kind: "upgrade",
      tier: "growth",
      agentIds: SHOPIFY_LAUNCH_CONFIG.enabledAgents,
    });
  });

  it("Pro → Basic chiede i 3 agenti", () => {
    expect(planChange(pro, "starter", null)).toEqual({ ok: false, error: "invalid_agents" });
    expect(planChange(pro, "starter", "seo-agent,copywriter,support-agent")).toMatchObject({
      ok: true,
      kind: "downgrade",
      agentIds: ["seo-agent", "copywriter", "support-agent"],
    });
  });

  it("nel Basic cambia solo gli agenti, e la stessa scelta non è un cambio", () => {
    expect(planChange(basic, "starter", "seo-agent,lead-capture,copywriter")).toMatchObject({ ok: true, kind: "agents" });
    expect(planChange(basic, "starter", "copywriter,support-agent,lead-capture")).toEqual({ ok: false, error: "same_plan" });
    expect(planChange(pro, "growth", null)).toEqual({ ok: false, error: "same_plan" });
  });

  it("Max → Pro è un downgrade", () => {
    const max = currentPlan([planRow("support-agent", "shopify-scale")])!;
    expect(planChange(max, "growth", null)).toMatchObject({ ok: true, kind: "downgrade" });
  });
});

describe("helper", () => {
  it("tier dal plan_id e budget in token", () => {
    expect(tierFromPlanId("shopify-scale")).toBe("scale");
    expect(tierFromPlanId("growth")).toBe("growth");
    expect(tierFromPlanId("shopify-platinum")).toBeNull();
    expect(planTokens("starter")).toBe(1_000_000);
    expect(planTokens("scale")).toBe(20_000_000);
  });
});

describe("subscriptionState", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  const row = (end: string | null, extra: Partial<UserAgentRow> = {}) => ({
    ...planRow("lead-capture"),
    current_period_end: end,
    ...extra,
  });

  it("scaduto e disdetto è concluso anche se lo stato salvato è active", () => {
    const cancelled = { config: { cancelAtPeriodEnd: true } };
    expect(subscriptionState(row("2026-12-07T15:41:37Z", cancelled), now)).toBe("ended");
    expect(subscriptionState(row("2027-01-07T15:41:37Z", cancelled), now)).toBe("active");
  });

  it("scaduto ma mai disdetto resta disdicibile, solo su Stripe", () => {
    expect(subscriptionState(row("2026-12-07T15:41:37Z"), now)).toBe("unrenewed");
    expect(subscriptionState(row("2026-12-07T15:41:37Z", { stripe_subscription_id: "I-PAYPAL" }), now)).toBe("ended");
    expect(subscriptionState(row(null, { status: "canceled" }), now)).toBe("ended");
  });
});
