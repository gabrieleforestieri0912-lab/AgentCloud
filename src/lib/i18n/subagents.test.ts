import { describe, expect, it } from "vitest";
import { LOCALES } from "./constants";
import { SUBAGENTS_COPY, fillSubagentCopy, subagentsCopy } from "./subagents";

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("testi dei subagenti", () => {
  it("ogni lingua della piattaforma ha tutti i testi, non vuoti", () => {
    const keys = Object.keys(SUBAGENTS_COPY.en).sort();
    expect(Object.keys(SUBAGENTS_COPY).sort()).toEqual([...LOCALES].sort());
    for (const locale of LOCALES) {
      const copy = SUBAGENTS_COPY[locale] as Record<string, string>;
      expect(Object.keys(copy).sort(), locale).toEqual(keys);
      for (const key of keys) expect(copy[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
    }
  });

  it("i segnaposto sono gli stessi in ogni lingua", () => {
    const reference = SUBAGENTS_COPY.en as Record<string, string>;
    for (const locale of LOCALES) {
      const copy = SUBAGENTS_COPY[locale] as Record<string, string>;
      for (const key of Object.keys(reference)) {
        expect(placeholders(copy[key]), `${locale}.${key}`).toEqual(placeholders(reference[key]));
      }
    }
  });

  it("le lingue diverse dall'inglese sono tradotte davvero", () => {
    const reference = SUBAGENTS_COPY.en as Record<string, string>;
    const keys = Object.keys(reference);
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const copy = SUBAGENTS_COPY[locale] as Record<string, string>;
      const same = keys.filter((key) => copy[key] === reference[key]);
      // Qualche parola può coincidere (es. "Details" in tedesco), non il testo.
      expect(same.length, `${locale}: ${same.join(", ")}`).toBeLessThanOrEqual(2);
    }
  });

  it("riempie i segnaposto e lascia quelli sconosciuti", () => {
    expect(fillSubagentCopy(subagentsCopy("it").name, { n: 2 })).toBe("Subagente 2");
    expect(fillSubagentCopy("{a} e {b}", { a: "x" })).toBe("x e {b}");
  });
});
