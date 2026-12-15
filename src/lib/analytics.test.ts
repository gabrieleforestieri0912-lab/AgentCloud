import { describe, expect, it } from "vitest";
import { EVENTS, eventFromQuery } from "./analytics";

const q = (s: string) => eventFromQuery(new URLSearchParams(s));

describe("eventFromQuery", () => {
  it("detects store connections only for store platforms", () => {
    expect(q("integration=woocommerce&status=connected")?.event).toBe(EVENTS.storeConnected);
    expect(q("shopify=connected")?.props).toEqual({ platform: "shopify" });
    expect(q("integration=gmail&status=connected")).toBeNull();
    expect(q("integration=shopify&status=error")).toBeNull();
  });
  it("detects upgrades", () => {
    expect(q("checkout=success&cart=1")?.event).toBe(EVENTS.upgrade);
    expect(q("paypal=success")?.props).toEqual({ provider: "paypal" });
    expect(q("")).toBeNull();
  });
});
