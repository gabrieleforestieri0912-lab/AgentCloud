import { describe, expect, it } from "vitest";
import { getToolLabel, listLabelledTools } from "../agent-activity";
import { LOCALES } from "./constants";
import { TOOL_LABELS } from "./tool-labels";

const OTHER = LOCALES.filter((locale) => locale !== "it" && locale !== "en");

describe("etichette degli strumenti", () => {
  it("ogni lingua diversa da italiano e inglese ha tutti gli strumenti, senza voci in più", () => {
    const tools = listLabelledTools().sort();
    expect(tools.length).toBeGreaterThan(100);
    expect(Object.keys(TOOL_LABELS).sort()).toEqual([...OTHER].sort());
    for (const locale of OTHER) {
      expect(Object.keys(TOOL_LABELS[locale]).sort(), locale).toEqual(tools);
      for (const tool of tools) {
        expect(TOOL_LABELS[locale][tool].trim().length, `${locale}.${tool}`).toBeGreaterThan(0);
      }
    }
  });

  it("getToolLabel risponde nella lingua chiesta", () => {
    expect(getToolLabel("web_search", "it")).toBe("Ricerca web");
    expect(getToolLabel("web_search", "en")).toBe("Web search");
    expect(getToolLabel("web_search", "de")).toBe("Websuche");
    expect(getToolLabel("web_search", "ja")).toBe("ウェブ検索");
    expect(getToolLabel("web_search", "ar")).toBe("بحث في الويب");
  });

  it("le altre lingue non ripetono l'inglese", () => {
    const tools = listLabelledTools();
    for (const locale of OTHER) {
      const same = tools.filter((tool) => getToolLabel(tool, locale) === getToolLabel(tool, "en"));
      // Qualche nome di prodotto resta uguale ovunque; non il grosso dell'elenco.
      expect(same.length, `${locale}: ${same.join(", ")}`).toBeLessThan(tools.length / 10);
    }
  });

  it("una lingua sconosciuta ricade sull'inglese, uno strumento sconosciuto sul nome leggibile", () => {
    expect(getToolLabel("web_search", "xx")).toBe("Web search");
    expect(getToolLabel("strumento_mai_visto", "de")).toBe(getToolLabel("strumento_mai_visto", "en"));
    expect(getToolLabel("strumento_mai_visto", "de")).not.toContain("_");
  });
});
