import { describe, expect, it } from "vitest";
import { speakableText, speechChunks } from "./read-aloud";

describe("lettura ad alta voce", () => {
  it("toglie Markdown, codice, link, file e marcatori", () => {
    const raw = [
      "## Titolo 🎉",
      "- **Primo** punto con `codice` e [il sito](https://a.it/x)",
      "Vedi https://b.it/y",
      "```js\nconst x = 1;\n```",
      "| Nome | Prezzo |",
      "| --- | --- |",
      "| Base | 10 |",
      "Un *corsivo* e nome_di_file [[CART:shopify-agent]]",
      '<agentcloud_file id="a" name="a.html" type="html"><p>segreto</p></agentcloud_file>',
    ].join("\n");
    expect(speakableText(raw)).toBe(
      ["Titolo", "Primo punto con codice e il sito", "Vedi", "Nome, Prezzo", "Base, 10", "Un corsivo e nome_di_file"].join("\n"),
    );
  });

  it("divide in frasi senza spezzare i decimali né perdere parole", () => {
    expect(speechChunks("Costa 3.5 euro. Va bene?\nSì。好")).toEqual(["Costa 3.5 euro.", "Va bene?", "Sì。", "好"]);
    const long = Array.from({ length: 120 }, (_, i) => `parola${i}`).join(" ");
    const chunks = speechChunks(long);
    expect(chunks.every((c) => c.length <= 200)).toBe(true);
    expect(chunks.join(" ")).toBe(long);
  });
});
