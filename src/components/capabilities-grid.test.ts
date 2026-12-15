import { describe, expect, it } from "vitest";
import { GRID } from "./CapabilitiesSection";
import { CONNECTABLE_INTEGRATIONS } from "@/lib/integrations";

describe("griglia delle funzionalità in home", () => {
  it("mostra solo app collegabili oggi, in una 5×5 con il logo al centro", () => {
    const live = new Set(CONNECTABLE_INTEGRATIONS.filter((i) => i.available).map((i) => i.brand));
    expect(GRID).toHaveLength(25);
    expect(GRID[12]).toBe("logo");
    expect(GRID.filter((s) => s !== "logo" && s !== "shield" && !live.has(s))).toEqual([]);
  });
});
