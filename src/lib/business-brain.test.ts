import { describe, it, expect } from "vitest";
import { createBrain, brainContextBlock } from "./business-brain";

describe("business-brain", () => {
  it("creates brain with defaults", () => {
    const b = createBrain("p1", { brandName: "Acme" });
    expect(b.projectId).toBe("p1");
    expect(b.brandName).toBe("Acme");
    expect(b.decisions).toEqual([]);
  });
  it("context block includes brand", () => {
    const b = createBrain("p1", { brandName: "Acme", offer: "SaaS" });
    const ctx = brainContextBlock(b);
    expect(ctx).toContain("Acme");
    expect(ctx).toContain("SaaS");
  });
  it("empty brain yields empty context", () => {
    const b = createBrain("p2");
    expect(brainContextBlock(b)).toBe("");
  });
});