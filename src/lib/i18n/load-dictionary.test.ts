import { describe, expect, it } from "vitest";
import { LOCALES } from "./constants";
import { getDictionary } from "./dictionaries";
import { loadDictionary } from "./load-dictionary";

describe("loadDictionary", () => {
  it.each(LOCALES)("%s: stesso contenuto di getDictionary", async (locale) => {
    expect(await loadDictionary(locale)).toEqual(getDictionary(locale));
  });
});
