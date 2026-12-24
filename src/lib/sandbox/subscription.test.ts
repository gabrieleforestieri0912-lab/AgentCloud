import { expect, it, vi } from "vitest";

let rows: unknown[] = [];
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: () => ({ select: () => ({ eq: async () => ({ data: rows }) }) }) }),
}));

import { hasActiveSubscription, hasProPlan } from "./subscription";

it.each([
  ["Pro", { status: "active", current_period_end: null, config: { planId: "shopify-growth" } }, true, true],
  ["Max", { status: "active", current_period_end: null, config: { planId: "services-scale" } }, true, true],
  ["Basic", { status: "active", current_period_end: null, config: { planId: "shopify-starter" } }, true, false],
  ["agente singolo", { status: "active", current_period_end: null, config: null }, true, false],
  ["Pro scaduto", { status: "active", current_period_end: "2020-01-01T00:00:00Z", config: { planId: "shopify-growth" } }, false, false],
  ["Pro disdetto", { status: "canceled", current_period_end: null, config: { planId: "shopify-growth" } }, false, false],
])("%s", async (_name, row, active, pro) => {
  rows = [row];
  expect(await hasActiveSubscription("u1")).toBe(active);
  expect(await hasProPlan("u1")).toBe(pro);
  expect(await hasProPlan("anonymous")).toBe(false);
});
