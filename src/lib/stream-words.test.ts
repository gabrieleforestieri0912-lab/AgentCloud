import { describe, expect, it } from "vitest";

import { splitWords } from "./stream-words";

describe("splitWords", () => {
  it("divide in parole tenendo gli spazi attaccati, senza perdere caratteri", () => {
    const text = "Ciao  mondo,\ncome va? ";
    const words = splitWords(text);
    expect(words).toEqual(["Ciao  ", "mondo,\n", "come ", "va? "]);
    expect(words.join("")).toBe(text);
  });

  it("tiene gli spazi iniziali come pezzo a sé", () => {
    expect(splitWords("  ciao")).toEqual(["  ", "ciao"]);
  });

  it("stringa vuota → nessuna parola", () => {
    expect(splitWords("")).toEqual([]);
  });

  it("le parole già presenti restano uguali quando il testo cresce", () => {
    const before = splitWords("Una frase che ");
    const after = splitWords("Una frase che cresce");
    expect(after.slice(0, before.length)).toEqual(before);
  });
});
