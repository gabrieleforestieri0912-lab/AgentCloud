import { beforeEach, expect, it, vi } from "vitest";

/** Rinnovo dell'abbonamento: Stripe e DB finti, forma dei payload dell'API attuale. */

type Row = Record<string, unknown>;
let event: { type: string; data: { object: Row } };
let subscription: Row;
let userAgents: Row[];

vi.mock("stripe", () => ({
  default: class {
    webhooks = { constructEvent: () => event };
    subscriptions = { retrieve: async () => subscription };
  },
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      let rows = table === "user_agents" ? userAgents : [];
      let patch: Row | null = null;
      const q = {
        select: () => q,
        update: (p: Row) => ((patch = p), q),
        eq: (k: string, v: unknown) => ((rows = rows.filter((r) => r[k] === v)), q),
        neq: (k: string, v: unknown) => ((rows = rows.filter((r) => r[k] !== v)), q),
        then: (resolve: (v: { data: Row[] }) => unknown) => {
          if (patch) for (const row of rows) Object.assign(row, patch);
          return Promise.resolve({ data: rows }).then(resolve);
        },
      };
      return q;
    },
  }),
}));

import { POST } from "../billing/webhook/route";

const seconds = (iso: string) => Date.parse(iso) / 1000;
const send = () =>
  POST(new Request("http://localhost/api/billing/webhook", { method: "POST", headers: { "stripe-signature": "x" }, body: "{}" }));

beforeEach(() => {
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_x");
  subscription = {
    id: "sub_1",
    status: "active",
    cancel_at_period_end: false,
    items: {
      data: [
        { current_period_start: seconds("2028-01-15T00:00:00Z"), current_period_end: seconds("2029-01-15T00:00:00Z") },
      ],
    },
  };
  userAgents = [
    { id: 1, status: "active", stripe_subscription_id: "sub_1", config: { planId: "shopify-growth", periodStart: "2027-01-15T00:00:00.000Z" } },
    { id: 2, status: "canceled", stripe_subscription_id: "sub_1", config: { planId: "shopify-scale" } },
  ];
});

it.each([
  ["invoice.paid", () => ({ parent: { subscription_details: { subscription: "sub_1" } }, period_start: 1, period_end: 1 })],
  ["invoice.paid", () => ({ subscription: "sub_1", period_start: 1, period_end: 1 })],
  ["customer.subscription.updated", () => subscription],
])("%s: il periodo scorre e gli agenti tolti restano spenti", async (type, object) => {
  event = { type, data: { object: object() } };
  expect((await send()).status).toBe(200);
  expect(userAgents[0]).toMatchObject({
    status: "active",
    current_period_end: "2029-01-15T00:00:00.000Z",
    config: { planId: "shopify-growth", periodStart: "2028-01-15T00:00:00.000Z", periodEnd: "2029-01-15T00:00:00.000Z" },
  });
  expect(userAgents[1]).toEqual({ id: 2, status: "canceled", stripe_subscription_id: "sub_1", config: { planId: "shopify-scale" } });
});
