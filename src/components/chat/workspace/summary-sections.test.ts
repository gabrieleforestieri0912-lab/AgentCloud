import { describe, expect, it } from "vitest";

import { DEFAULT_SECTIONS, moveSection, parseLayout, resetLayout, toggleHidden } from "./summary-sections";

describe("summary layout", () => {
  it("parte dall'ordine predefinito", () => {
    expect(DEFAULT_SECTIONS).toEqual(["context", "environment", "background", "connectors", "changes"]);
    expect(parseLayout(null)).toEqual({ order: DEFAULT_SECTIONS, hidden: [] });
    expect(resetLayout()).toEqual({ order: DEFAULT_SECTIONS, hidden: [] });
  });

  it("scarta id sconosciuti e aggiunge in coda i mancanti", () => {
    expect(parseLayout('{"order":["changes","x"],"hidden":["x"]}')).toEqual({
      order: ["changes", "context", "environment", "background", "connectors"],
      hidden: [],
    });
  });

  it("torna al predefinito con JSON rotto", () => {
    expect(parseLayout("{oops")).toEqual({ order: DEFAULT_SECTIONS, hidden: [] });
    expect(parseLayout('"string"')).toEqual({ order: DEFAULT_SECTIONS, hidden: [] });
  });

  it("sposta una sezione nella posizione indicata", () => {
    expect(moveSection(resetLayout(), "changes", 0).order).toEqual(["changes", "context", "environment", "background", "connectors"]);
    expect(moveSection(resetLayout(), "environment", 99).order).toEqual(["context", "background", "connectors", "changes", "environment"]);
    expect(moveSection(resetLayout(), "background", -3).order[0]).toBe("background");
  });

  it("nasconde e rimostra", () => {
    const hidden = toggleHidden(resetLayout(), "connectors");
    expect(hidden.hidden).toEqual(["connectors"]);
    expect(toggleHidden(hidden, "connectors")).toEqual(resetLayout());
  });
});

describe("sezione Contesto", () => {
  it("compare anche nei layout salvati prima che esistesse", () => {
    const { order } = parseLayout('{"order":["changes"],"hidden":[]}');
    expect(order).toContain("context");
    expect([...order].sort()).toEqual([...DEFAULT_SECTIONS].sort());
    expect(new Set(order).size).toBe(order.length);
  });
});
