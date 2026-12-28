import { beforeEach, expect, it, vi } from "vitest";

const { createSession, getSessionUser, createPayPalSubscription } = vi.hoisted(() => ({
  createSession: vi.fn(),
  getSessionUser: vi.fn(),
  createPayPalSubscription: vi.fn(),
}));

vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { create: createSession } };
  },
}));
vi.mock("@/lib/supabase/server", () => ({ getSessionUser }));
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: async () => false }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/i18n/api-errors", () => ({ apiErrorMessage: async (key: string) => key }));
vi.mock("@/lib/paypal/client", () => ({
  isPayPalConfigured: () => true,
  createPayPalProduct: async () => "PROD",
  createPayPalBillingPlan: async () => "P-1",
  createPayPalSubscription,
}));

import { AGENTS, isAvailable } from "@/lib/agents";
import { POST as stripeCheckout } from "@/app/api/checkout/route";
import { POST as paypalCheckout } from "@/app/api/billing/paypal/create/route";

const agentId = AGENTS.find((agent) => isAvailable(agent.slug))!.slug;
const request = () =>
  new Request("https://example.test/api", { method: "POST", body: JSON.stringify({ agentId }) });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_PAYMENTS_ENABLED", "true");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
  createSession.mockResolvedValue({ url: "https://checkout.stripe.com/x" });
  createPayPalSubscription.mockResolvedValue({ approveUrl: "https://paypal.com/x", id: "I-1" });
});

it("senza accesso manda al login e non apre nessun pagamento", async () => {
  getSessionUser.mockResolvedValue(null);
  for (const post of [stripeCheckout, paypalCheckout]) {
    const { url } = await (await post(request())).json();
    expect(url).toBe(`/login?next=${encodeURIComponent(`/agents/${agentId}/deploy`)}`);
  }
  expect(createSession).not.toHaveBeenCalled();
  expect(createPayPalSubscription).not.toHaveBeenCalled();
});

it("con l'accesso il pagamento porta l'id dell'utente", async () => {
  getSessionUser.mockResolvedValue({ id: "u1", email: "u@example.test" });
  const { url } = await (await stripeCheckout(request())).json();
  expect(url).toBe("https://checkout.stripe.com/x");
  expect(createSession).toHaveBeenCalledWith(expect.objectContaining({ client_reference_id: "u1" }));
});
