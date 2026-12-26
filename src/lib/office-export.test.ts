import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import mammoth from "mammoth";
import { cellValue, csvToXlsx, markdownToDocx } from "./office-export";

const bytes = async (blob: Blob) => Buffer.from(await blob.arrayBuffer());

describe("artefatti in formato Office", () => {
  it("un foglio diventa Excel con numeri veri e codici intatti", async () => {
    const book = new ExcelJS.Workbook();
    const file = await csvToXlsx("Cliente;CAP;Totale\nRossi;00184;12,50\n=1+1;20121;-3", "vendite.csv");
    await book.xlsx.load((await bytes(file)) as unknown as Parameters<typeof book.xlsx.load>[0]);
    const sheet = book.worksheets[0];
    expect(sheet.name).toBe("vendite");
    expect(sheet.getRow(1).font?.bold).toBe(true);
    expect((sheet.getRow(2).values as unknown[]).slice(1)).toEqual(["Rossi", "00184", 12.5]);
    // Una cella che sembra una formula resta testo: aprire il file non esegue nulla.
    expect((sheet.getRow(3).values as unknown[]).slice(1)).toEqual(["=1+1", 20121, -3]);
  });

  it("con le virgole come separatore 1,234 non diventa un decimale", () => {
    expect(cellValue("1,234", false)).toBe("1,234");
    expect(cellValue("1.5", false)).toBe(1.5);
    expect(cellValue("12345678901234567890", false)).toBe("12345678901234567890");
    expect(cellValue("", false)).toBe("");
  });

  it("un documento diventa Word con titoli, elenchi, link e tabelle", async () => {
    const md = "# Piano\n\nTesto **forte** e [sito](https://example.com).\n\n- uno\n- due\n\n> nota\n\n---\n\n#### Dettagli\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```\n# codice\n```";
    const { value } = await mammoth.convertToHtml({ buffer: await bytes(await markdownToDocx(md)) });
    expect(value).toContain("<h1>Piano</h1>");
    expect(value).toContain("<strong>forte</strong>");
    expect(value).toContain('<a href="https://example.com">sito</a>');
    expect(value).toContain("<li>uno</li>");
    expect(value).toContain("<h3>Dettagli</h3>");
    expect(value).toMatch(/<table>.*<strong>A<\/strong>.*<p>2<\/p>/);
    expect(value).toContain("# codice");
    expect(value).not.toMatch(/&gt;|---/);
  });
});
