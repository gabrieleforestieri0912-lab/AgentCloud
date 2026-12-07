import { describe, expect, it } from "vitest";
import { ACTIVE_16_AGENTS } from "./agents/feature-flags";
import { AUTOMATION_RECIPES, localizedRecipes, suggestedSector } from "./automation-recipes";
import { CONNECTABLE_INTEGRATIONS } from "./integrations";

describe("ricette di automazione", () => {
  it("usano solo agenti abilitati di default", () => {
    for (const r of AUTOMATION_RECIPES) expect(ACTIVE_16_AGENTS).toContain(r.agentSlug);
  });

  it("hanno testo in tutte le lingue core", () => {
    for (const locale of ["it", "en", "es", "de", "fr"]) {
      for (const r of localizedRecipes(locale)) {
        expect(r.label.length).toBeGreaterThan(0);
        expect(r.instructions.length).toBeGreaterThan(20);
      }
    }
  });

  it("il settore suggerito segue gli agenti attivi", () => {
    expect(suggestedSector([])).toBe("ecommerce");
    expect(suggestedSector(["email-manager", "quote-agent"])).toBe("services");
  });
});

describe("integrazioni nella pagina Connessioni", () => {
  it("un marchio compare una volta sola (chiavi React univoche)", () => {
    const brands = CONNECTABLE_INTEGRATIONS.map((i) => i.brand);
    expect(new Set(brands).size).toBe(brands.length);
  });
});
