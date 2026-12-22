import { describe, expect, it } from "vitest";
import { EXTRA_LOCALES, LOCALES, type ExtraLocale } from "../constants";
import { de, en, es, fr, getDictionary } from "../dictionaries";
import italian from "../locales/it";
import ar from "../locales/ar";
import el from "../locales/el";
import fi from "../locales/fi";
import hu from "../locales/hu";
import ja from "../locales/ja";
import pl from "../locales/pl";
import ro from "../locales/ro";
import ru from "../locales/ru";
import sk from "../locales/sk";
import zh from "../locales/zh";
import { compareCopy, flattenTexts, untranslated } from "./compare";
import {
  DICTIONARY_PARTS,
  DICTIONARY_UNTRANSLATED_SECTIONS,
  TRANSLATED_MODULES,
} from "./registry";

describe.each(TRANSLATED_MODULES)("testi: $name", (module) => {
  const reference = module.get("en");
  const total = Object.keys(flattenTexts(reference)).length;

  it.each(LOCALES.filter((locale) => locale !== "en"))(
    "%s ha le stesse chiavi dell'inglese, nessun testo vuoto e gli stessi segnaposto",
    (locale) => {
      expect(compareCopy(reference, module.get(locale), { italian: module.get("it") })).toEqual([]);
    },
  );

  it("le lingue con un file in questa cartella sono tradotte davvero", () => {
    for (const locale of LOCALES.filter((code) => !module.inline.includes(code))) {
      const same = untranslated(reference, module.get(locale));
      // Nomi di prodotto e parole internazionali restano uguali; non il grosso dei testi.
      expect(same.length, `${locale}: ${same.slice(0, 12).join(", ")}`).toBeLessThan(Math.max(4, total / 5));
    }
  });

  it.skipIf(module.closed)("una lingua sconosciuta ricade sull'inglese", () => {
    expect(module.get("xx" as never)).toEqual(reference);
  });
});

describe("dizionario principale", () => {
  const english = en as unknown as Record<string, unknown>;
  const skipped: readonly string[] = DICTIONARY_UNTRANSLATED_SECTIONS;
  const sections = Object.keys(english).filter((section) => !skipped.includes(section));
  // Gli override scritti a mano, prima della fusione sull'inglese di getDictionary:
  // una chiave mancante qui sarebbe mostrata in inglese senza che nessuno se ne accorga.
  const overrides: Record<ExtraLocale, unknown> = { zh, ja, ru, fi, ro, hu, ar, sk, pl, el };

  it("ogni sezione appartiene a una parte tradotta o è lasciata in inglese di proposito", () => {
    const assigned = new Set<string>(Object.values(DICTIONARY_PARTS).flat());
    const base = Object.keys(ar);
    const orphans = sections.filter((section) => !assigned.has(section) && !base.includes(section));
    expect(orphans).toEqual([]);
  });

  it.each(EXTRA_LOCALES)("%s traduce ogni sezione tranne quelle legali", (locale) => {
    const override = overrides[locale] as Record<string, unknown>;
    const it_ = italian as unknown as Record<string, unknown>;
    const issues = sections.flatMap((section) =>
      compareCopy(english[section], override[section], { italian: it_[section] }, section),
    );
    expect(issues).toEqual([]);
    expect(Object.keys(override).filter((section) => skipped.includes(section))).toEqual([]);
  });

  it.each(EXTRA_LOCALES)("%s non ripete l'inglese", (locale) => {
    const dictionary = getDictionary(locale) as unknown as Record<string, unknown>;
    const reference = Object.fromEntries(sections.map((section) => [section, english[section]]));
    const translated = Object.fromEntries(sections.map((section) => [section, dictionary[section]]));
    const same = untranslated(reference, translated);
    const total = Object.keys(flattenTexts(reference)).length;
    expect(same.length, `${locale}: ${same.slice(0, 20).join(", ")}`).toBeLessThan(total / 20);
  });

  it.each([
    ["es", es],
    ["de", de],
    ["fr", fr],
  ] as const)("%s ha gli stessi segnaposto dell'inglese nelle sezioni non legali", (_locale, dictionary) => {
    const core = dictionary as unknown as Record<string, unknown>;
    const it_ = italian as unknown as Record<string, unknown>;
    const issues = sections.flatMap((section) =>
      compareCopy(english[section], core[section], { italian: it_[section] }, section),
    );
    expect(issues).toEqual([]);
  });
});
