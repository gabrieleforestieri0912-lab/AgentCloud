import { describe, expect, it } from "vitest";
import {
  businessInitials,
  canAddBusiness,
  cleanBusinessName,
  cleanWebsite,
  isBusinessId,
  newBusinessId,
  resolveActiveBusiness,
} from "./businesses";

describe("attività", () => {
  it("la prima è inclusa in ogni piano, dalla seconda serve Pro o Max", () => {
    expect(canAddBusiness({ count: 0, tier: null, isAdmin: false })).toBe(true);
    expect(canAddBusiness({ count: 1, tier: null, isAdmin: false })).toBe(false);
    expect(canAddBusiness({ count: 1, tier: "starter", isAdmin: false })).toBe(false);
    expect(canAddBusiness({ count: 1, tier: "growth", isAdmin: false })).toBe(true);
    expect(canAddBusiness({ count: 3, tier: "scale", isAdmin: false })).toBe(true);
    expect(canAddBusiness({ count: 5, tier: null, isAdmin: true })).toBe(true);
  });

  it("id: 'default' o biz-…, mai gli id dei progetti della chat", () => {
    expect(isBusinessId("default")).toBe(true);
    expect(isBusinessId(newBusinessId(() => "3f2a9c1e-77aa-4b0e-9d11-aabbccddeeff"))).toBe(true);
    expect(isBusinessId("proj-123")).toBe(false);
    expect(isBusinessId("biz-")).toBe(false);
  });

  it("nome e sito vengono puliti", () => {
    expect(cleanBusinessName("  Studio   Yoga Luna ")).toBe("Studio Yoga Luna");
    expect(cleanBusinessName("x")).toBeNull();
    expect(cleanWebsite("studioluna.it")).toBe("https://studioluna.it/");
    expect(cleanWebsite("javascript:alert(1)")).toBeNull();
    expect(cleanWebsite("")).toBeNull();
  });

  it("l'attiva è quella scelta se esiste, altrimenti la prima", () => {
    const list = [
      { id: "default", name: "Uno", website: null },
      { id: "biz-abcdefgh12", name: "Due", website: null },
    ];
    expect(resolveActiveBusiness(list, "biz-abcdefgh12")).toBe("biz-abcdefgh12");
    expect(resolveActiveBusiness(list, "biz-sparita0000")).toBe("default");
    expect(resolveActiveBusiness([], "default")).toBeNull();
  });

  it("iniziali del segnaposto", () => {
    expect(businessInitials("Studio Yoga Luna")).toBe("SY");
    expect(businessInitials("Fiorista")).toBe("FI");
    expect(businessInitials("")).toBe("?");
  });
});
