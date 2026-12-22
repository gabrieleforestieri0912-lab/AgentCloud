import { describe, expect, it } from "vitest";
import { artifactAppsCopy } from "./artifact-apps";
import { LOCALES } from "./constants";
import { usageMeterCopy } from "./usage-meter";

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

/** Appiattisce { a: "x", errors: { b: "y" } } in { a: "x", "errors.b": "y" }. */
function flatten(copy: object, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(copy)) {
    if (typeof value === "string") out[prefix + key] = value;
    else Object.assign(out, flatten(value as object, `${prefix}${key}.`));
  }
  return out;
}

describe.each([
  ["serbatoio dei crediti", usageMeterCopy],
  ["pulsante Installa come App", artifactAppsCopy],
] as const)("testi: %s", (_name, copyFor) => {
  const reference = flatten(copyFor("en"));
  const keys = Object.keys(reference).sort();

  it("ogni lingua della piattaforma ha tutti i testi, non vuoti, con gli stessi segnaposto", () => {
    for (const locale of LOCALES) {
      const copy = flatten(copyFor(locale));
      expect(Object.keys(copy).sort(), locale).toEqual(keys);
      for (const key of keys) {
        expect(copy[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
        expect(placeholders(copy[key]), `${locale}.${key}`).toEqual(placeholders(reference[key]));
      }
    }
  });

  it("le lingue diverse dall'inglese sono tradotte davvero", () => {
    for (const locale of LOCALES.filter((l) => l !== "en")) {
      const copy = flatten(copyFor(locale));
      const same = keys.filter((key) => copy[key] === reference[key]);
      // "{left} / {limit}" e simili possono coincidere; non il grosso dei testi.
      expect(same.length, `${locale}: ${same.join(", ")}`).toBeLessThan(3);
    }
  });

  it("una lingua sconosciuta ricade sull'inglese", () => {
    expect(copyFor("xx")).toEqual(copyFor("en"));
  });
});
