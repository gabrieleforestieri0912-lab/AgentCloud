import { describe, expect, it } from "vitest";
import { planFromBrief } from "./plan";

describe("planFromBrief", () => {
  it("assigns site, support and marketing agents to a Shopify brand brief", () => {
    const plan = planFromBrief(
      "Voglio lanciare un brand di caffè artigianale su Shopify e automatizzare supporto e marketing",
    );
    expect(plan.agents).toEqual(["web-store-architect", "support-agent", "social-media-agent"]);
    expect(plan.integrations).toContain("shopify");
    expect(plan.name).toBe("Caffè artigianale");
  });

  it("adds Shopify by default when a store has no platform", () => {
    const plan = planFromBrief("Recover abandoned carts for my store");
    expect(plan.agents).toContain("cart-recovery-agent");
    expect(plan.integrations[0]).toBe("shopify");
  });

  it("keeps WooCommerce when named and does not add Shopify", () => {
    const plan = planFromBrief("Collega il mio store WooCommerce e recupera i carrelli abbandonati");
    expect(plan.integrations).toEqual(["woocommerce"]);
  });

  it("plans a service business with booking and reviews", () => {
    const plan = planFromBrief("Apro uno studio di fisioterapia: mi servono sito, prenotazioni online e recensioni");
    expect(plan.agents).toEqual(["web-store-architect", "calendar-booking", "reviews-agent"]);
    expect(plan.integrations).toEqual(["googlecalendar"]);
  });

  it("returns an empty team for an empty brief", () => {
    expect(planFromBrief("")).toEqual({ name: "", agents: [], integrations: [] });
  });
});
