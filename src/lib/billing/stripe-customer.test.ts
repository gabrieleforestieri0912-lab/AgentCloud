import { describe, expect, it } from "vitest";
import { isStripeMissing } from "./stripe-customer";

describe("isStripeMissing", () => {
  it("riconosce il cliente inesistente di Stripe", () => {
    expect(isStripeMissing({ type: "StripeInvalidRequestError", raw: { code: "resource_missing" } })).toBe(true);
    expect(isStripeMissing({ code: "resource_missing" })).toBe(true);
    expect(isStripeMissing({ statusCode: 401 })).toBe(false);
    expect(isStripeMissing(null)).toBe(false);
  });
});
