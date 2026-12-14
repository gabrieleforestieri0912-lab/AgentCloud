import { describe, expect, it } from "vitest";
import { INTEGRATION_GUIDES, getGuideForBrand } from "./guides";
import { INTEGRATION_GUIDES_EN } from "./guides.en";

describe("getGuideForBrand", () => {
  it("has an English guide for every Italian guide", () => {
    expect(Object.keys(INTEGRATION_GUIDES_EN).sort()).toEqual(Object.keys(INTEGRATION_GUIDES).sort());
    for (const [brand, g] of Object.entries(INTEGRATION_GUIDES)) {
      expect(Boolean(INTEGRATION_GUIDES_EN[brand].needHelp)).toBe(Boolean(g.needHelp));
      expect(INTEGRATION_GUIDES_EN[brand].time).toBe(g.time);
    }
  });

  it("serves Italian only to it and English to every other locale", () => {
    expect(getGuideForBrand("Shopify", "it")?.steps[0].title).toBe("Prepara");
    expect(getGuideForBrand("shopify", "en")?.steps[0].title).toBe("Prepare");
    expect(getGuideForBrand("shopify", "ja")?.steps[0].title).toBe("Prepare");
    expect(getGuideForBrand("unknown", "en")).toBeNull();
  });
});
