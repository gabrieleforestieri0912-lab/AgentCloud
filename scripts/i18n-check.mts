/**
 * Controlla i file di traduzione di una lingua contro l'inglese.
 *
 *   npx tsx scripts/i18n-check.mts <lingua> [nome ...]
 *
 * `nome` è un modulo di `src/lib/i18n/translations/registry.ts` (es.
 * "chat-tools") oppure una parte del dizionario ("dict-chat",
 * "dict-dashboard", "dict-site"). Senza nomi controlla tutto quello che la
 * lingua deve avere. Esce con codice 1 se trova chiavi mancanti o in più,
 * testi vuoti o segnaposto diversi; i testi rimasti uguali all'inglese sono
 * solo segnalati.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LOCALES, type Locale } from "../src/lib/i18n/constants";
import { getDictionary } from "../src/lib/i18n/dictionaries";
import { mergeDeep } from "../src/lib/i18n/merge-deep";
import { compareCopy, flattenTexts, untranslated } from "../src/lib/i18n/translations/compare";
import {
  DICTIONARY_PARTS,
  TRANSLATED_MODULES,
  type DictionaryPart,
} from "../src/lib/i18n/translations/registry";

const root = path.resolve(import.meta.dirname, "..", "src", "lib", "i18n");
const [code, ...requested] = process.argv.slice(2);

if (!code || !(LOCALES as readonly string[]).includes(code)) {
  console.error(`Uso: npx tsx scripts/i18n-check.mts <lingua> [nome ...]\nLingue: ${LOCALES.join(", ")}`);
  process.exit(2);
}
const locale = code as Locale;

async function load(file: string): Promise<unknown> {
  const loaded = (await import(pathToFileURL(file).href)) as { default?: unknown };
  // tsx può incapsulare due volte l'export predefinito.
  const value = loaded.default as { default?: unknown } | undefined;
  return value && typeof value === "object" && "default" in value ? value.default : value;
}

let failed = false;

function report(name: string, issues: string[], same: string[], total: number) {
  if (issues.length) {
    failed = true;
    console.log(`✗ ${name}: ${issues.length} problemi`);
    for (const issue of issues.slice(0, 40)) console.log(`    ${issue}`);
    if (issues.length > 40) console.log(`    … e altri ${issues.length - 40}`);
  } else {
    console.log(`✓ ${name}: ${total} testi`);
  }
  if (same.length) {
    console.log(`  ! ${same.length} testi uguali all'inglese (va bene solo per nomi di prodotto):`);
    console.log(`    ${same.slice(0, 25).join(", ")}${same.length > 25 ? ", …" : ""}`);
  }
}

const isDictionaryPart = (name: string): name is `dict-${DictionaryPart}` =>
  name.startsWith("dict-") && name.slice(5) in DICTIONARY_PARTS;

const extra = !["it", "en", "es", "de", "fr"].includes(locale);
const expected = [
  ...(extra ? Object.keys(DICTIONARY_PARTS).map((part) => `dict-${part}`) : []),
  ...TRANSLATED_MODULES.filter((module) => !module.inline.includes(locale)).map((module) => module.name),
];
const names = requested.length ? requested : expected;

for (const name of names) {
  const file = path.join(root, "translations", locale, `${name}.ts`);
  if (!existsSync(file)) {
    failed = true;
    console.log(`✗ ${name}: manca il file src/lib/i18n/translations/${locale}/${name}.ts`);
    continue;
  }
  let candidate: unknown;
  try {
    candidate = await load(file);
  } catch (error) {
    failed = true;
    console.log(`✗ ${name}: il file non si carica (${error instanceof Error ? error.message : String(error)})`);
    continue;
  }

  if (isDictionaryPart(name)) {
    const sections: readonly string[] = DICTIONARY_PARTS[name.slice(5) as DictionaryPart];
    const en = getDictionary("en") as unknown as Record<string, unknown>;
    const it = getDictionary("it") as unknown as Record<string, unknown>;
    const base = (await load(path.join(root, "locales", `${locale}.ts`))) as Record<string, unknown>;
    const part = (candidate ?? {}) as Record<string, unknown>;
    const issues: string[] = [];
    for (const key of Object.keys(part)) {
      if (!sections.includes(key)) issues.push(`${key}: questa sezione non fa parte di ${name}`);
    }
    const reference: Record<string, unknown> = {};
    const merged: Record<string, unknown> = {};
    for (const section of sections) {
      reference[section] = en[section];
      merged[section] = mergeDeep(base[section], part[section]);
      issues.push(...compareCopy(en[section], merged[section], { italian: it[section] }, section));
    }
    report(name, issues, untranslated(reference, merged), Object.keys(flattenTexts(reference)).length);
    continue;
  }

  const entry = TRANSLATED_MODULES.find((item) => item.name === name);
  if (!entry) {
    failed = true;
    console.log(`✗ ${name}: nome sconosciuto. Validi: ${expected.join(", ")}`);
    continue;
  }
  const reference = entry.get("en");
  const issues = compareCopy(reference, candidate, { italian: entry.get("it") });
  report(name, issues, untranslated(reference, candidate), Object.keys(flattenTexts(reference)).length);
}

process.exit(failed ? 1 : 0);
