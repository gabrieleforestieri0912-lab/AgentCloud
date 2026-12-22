import { describe, expect, it } from "vitest";
import { cleanTitle, TITLE_MAX_CHARS } from "./title";

describe("cleanTitle", () => {
  it("toglie virgolette, etichette, markdown e punto finale", () => {
    expect(cleanTitle('"Vendite di gennaio."')).toBe("Vendite di gennaio");
    expect(cleanTitle("\n**Titolo: Email al fornitore**\naltro testo")).toBe("Email al fornitore");
    expect(cleanTitle("Titolo: Email al fornitore")).toBe("Email al fornitore");
  });

  it("taglia a parola intera e scarta le risposte vuote", () => {
    const long = cleanTitle("parola ".repeat(20))!;
    expect(long.length).toBeLessThanOrEqual(TITLE_MAX_CHARS);
    expect(long.endsWith("parola")).toBe(true);
    expect(cleanTitle("x".repeat(80))).toHaveLength(TITLE_MAX_CHARS);
    expect(cleanTitle(' "" \n')).toBeNull();
  });
});
