import { describe, expect, it } from "vitest";
import { activeShop } from "./connections";

describe("negozio in uso", () => {
  const shops = [{ shop_domain: "nuovo.myshopify.com" }, { shop_domain: "vecchio.myshopify.com" }];

  it("vale quello scelto, finché è collegato", () => {
    expect(activeShop(shops, "vecchio.myshopify.com")?.shop_domain).toBe("vecchio.myshopify.com");
    expect(activeShop(shops, "scollegato.myshopify.com")?.shop_domain).toBe("nuovo.myshopify.com");
    expect(activeShop(shops, undefined)?.shop_domain).toBe("nuovo.myshopify.com");
    expect(activeShop([], "vecchio.myshopify.com")).toBeNull();
  });
});
