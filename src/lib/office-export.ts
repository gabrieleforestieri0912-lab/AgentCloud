/**
 * Artefatti in formato Office, generati nel browser: i documenti in Word
 * (.docx), i fogli in Excel (.xlsx). Le due librerie sono pesanti e si
 * caricano solo al clic.
 */
import type { Paragraph as DocxParagraph, ParagraphChild, Table as DocxTable } from "docx";
import { fileExtension, parseCsv, type ChatFileRecord } from "./chat-files";
import { parseMarkdown, type InlineSegment } from "./markdown";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Formato Office di un artefatto, se ne ha uno. */
export const officeFormat = (type: ChatFileRecord["type"]): "docx" | "xlsx" | null =>
  type === "csv" ? "xlsx" : type === "markdown" || type === "text" ? "docx" : null;

/**
 * Numero vero solo se la cella è scritta come un numero: CAP, telefoni e codici
 * con zeri iniziali o più di 15 cifre restano testo. `comma` = virgola decimale.
 */
export function cellValue(cell: string, comma: boolean): string | number {
  const pattern = comma ? /^-?(0|[1-9]\d*)(,\d+)?$/ : /^-?(0|[1-9]\d*)(\.\d+)?$/;
  if (!pattern.test(cell) || cell.replace(/\D/g, "").length > 15) return cell;
  return Number(cell.replace(",", "."));
}

export async function csvToXlsx(content: string, name: string): Promise<Blob> {
  const tab = fileExtension(name) === "tsv";
  const { headers, rows } = parseCsv(content, tab ? "\t" : undefined);
  const firstLine = content.split("\n")[0];
  const comma = firstLine.includes(";") && !firstLine.includes(",");
  const ExcelJS = (await import("exceljs")).default;
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet(name.replace(/\.[^.]+$/, "").slice(0, 31) || "Sheet1", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.addRow(headers).font = { bold: true };
  for (const row of rows) sheet.addRow(row.map((cell) => cellValue(cell, comma)));
  headers.forEach((header, i) => {
    const longest = rows.reduce((max, row) => Math.max(max, row[i].length), header.length);
    sheet.getColumn(i + 1).width = Math.min(60, Math.max(8, longest + 2));
  });
  return new Blob([await book.xlsx.writeBuffer()], { type: XLSX_MIME });
}

/** shortcut: gli elenchi annidati escono su un solo livello, come li legge `parseMarkdown`; se servono i livelli, vanno aggiunti lì. */
export async function markdownToDocx(content: string): Promise<Blob> {
  const { AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } =
    await import("docx");
  const runs = (segments: InlineSegment[], bold = false): ParagraphChild[] =>
    segments.map((s) =>
      s.type === "link"
        ? new ExternalHyperlink({ link: s.url, children: [new TextRun({ text: s.label, style: "Hyperlink", bold })] })
        : new TextRun({ text: s.value, bold: bold || s.type === "bold", italics: s.type === "italic", ...(s.type === "code" ? { font: "Consolas" } : {}) }),
    );
  const LEVELS = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3 } as const;
  const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT } as const;

  // Quello che `parseMarkdown` non conosce: titoli oltre il terzo livello, citazioni, righe divisorie.
  let fenced = false;
  const source = content
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) fenced = !fenced;
      if (fenced) return line;
      return /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line) ? "" : line.replace(/^#{4,6}\s/, "### ").replace(/^\s*>\s?/, "");
    })
    .join("\n");

  const children = parseMarkdown(source).flatMap((block): (DocxParagraph | DocxTable)[] => {
    switch (block.type) {
      case "heading":
        return [new Paragraph({ heading: LEVELS[block.level], spacing: { before: 240, after: 120 }, children: runs(block.segments) })];
      case "paragraph":
        return [new Paragraph({ spacing: { after: 160 }, children: runs(block.segments) })];
      case "list":
        return block.items.map((item) =>
          item.marker === "•"
            ? new Paragraph({ bullet: { level: 0 }, children: runs(item.segments) })
            : new Paragraph({ indent: { left: 720, hanging: 360 }, children: [new TextRun(`${item.marker}\t`), ...runs(item.segments)] }),
        );
      case "code":
        return block.value.split("\n").map((line) => new Paragraph({ children: [new TextRun({ text: line, font: "Consolas", size: 20 })] }));
      case "table": {
        const { headers, aligns, rows } = block.table;
        const line = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
        const row = (cells: InlineSegment[][], header: boolean) =>
          new TableRow({
            tableHeader: header,
            children: cells.map(
              (cell, i) =>
                new TableCell({
                  margins: { top: 60, bottom: 60, left: 100, right: 100 },
                  children: [new Paragraph({ alignment: ALIGN[aligns[i] ?? "left"], children: runs(cell, header) })],
                }),
            ),
          });
        return [
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: { top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line },
            rows: [row(headers, true), ...rows.map((cells) => row(cells, false))],
          }),
          new Paragraph({}),
        ];
      }
    }
  });
  return Packer.toBlob(new Document({ sections: [{ children }] }));
}
