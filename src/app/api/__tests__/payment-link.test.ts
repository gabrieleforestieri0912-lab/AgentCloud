import { beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ user: null as { id: string; email: string } | null, create: vi.fn() }));
vi.mock("stripe", () => ({ default: class { checkout = { sessions: { create: state.create } }; } }));
vi.mock("@/lib/supabase/server", () => ({ getSessionUser: async () => state.user }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => null }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/billing/payments-status", () => ({ paymentsEnabled: () => true, PAYMENTS_PAUSED_PATH: "/contact" }));

import { GET } from "../billing/payment-link/route";

const link = "http://localhost/api/billing/payment-link?planId=growth&vertical=store";
const open = () => GET(new Request(link, { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/140.0" } }));

beforeEach(() => {
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
  state.user = null;
  state.create.mockReset().mockResolvedValue({ url: "https://checkout.stripe.com/x" });
});

it("senza accesso manda al login e riporta qui, senza aprire un pagamento", async () => {
  const to = new URL((await open()).headers.get("location")!);
  expect(to.pathname).toBe("/login");
  expect(to.searchParams.get("next")).toBe("/api/billing/payment-link?planId=growth&vertical=store");
  expect(state.create).not.toHaveBeenCalled();
});

it("con l'accesso il pagamento porta l'utente e il piano al webhook", async () => {
  state.user = { id: "u1", email: "a@example.com" };
  expect((await open()).headers.get("location")).toBe("https://checkout.stripe.com/x");
  expect(state.create.mock.calls[0][0]).toMatchObject({ client_reference_id: "u1", metadata: { plan_id: "shopify-growth", tokens: "5000000" } });
});
