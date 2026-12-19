import { afterEach, describe, expect, it, vi } from "vitest";
import { paymentsEnabled } from "./payments-status";
import { checkoutConsent } from "./checkout-consent";
import { isOverageBillingEnabled } from "@/lib/stripe/overage";

// Stripe tipizza il campo come `"" | TermsOfServiceAcceptance`: la stringa
// vuota (falsy) serve a cancellarlo negli update.
const consentMessage = (consent: ReturnType<typeof checkoutConsent>): string => {
  const acceptance = consent.custom_text?.terms_of_service_acceptance;
  return acceptance ? acceptance.message : "";
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("paymentsEnabled", () => {
  it("is off unless the switch is exactly 'true'", () => {
    vi.stubEnv("NEXT_PUBLIC_PAYMENTS_ENABLED", "");
    expect(paymentsEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_PAYMENTS_ENABLED", "1");
    expect(paymentsEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_PAYMENTS_ENABLED", "true");
    expect(paymentsEnabled()).toBe(true);
  });
});

describe("isOverageBillingEnabled", () => {
  it("stays off with Stripe configured until the switch is on", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
    vi.stubEnv("STRIPE_OVERAGE_PRICE_ID", "price_x");
    vi.stubEnv("OVERAGE_BILLING_ENABLED", "");
    expect(isOverageBillingEnabled()).toBe(false);
    vi.stubEnv("OVERAGE_BILLING_ENABLED", "true");
    expect(isOverageBillingEnabled()).toBe(true);
  });
});

describe("checkoutConsent", () => {
  it("requires the terms and links terms and refund policy", () => {
    const consent = checkoutConsent("https://example.test", "it");
    expect(consent.consent_collection).toEqual({ terms_of_service: "required" });
    const message = consentMessage(consent);
    expect(message).toContain("(https://example.test/terms)");
    expect(message).toContain("(https://example.test/refunds)");
    expect(message).toContain("14 giorni");
  });

  it("falls back to English for locales without a translation", () => {
    const message = consentMessage(checkoutConsent("https://example.test", "ja"));
    expect(message).toContain("Terms of Service");
  });
});
