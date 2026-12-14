import { describe, expect, it } from "vitest";
import { Document, Packer, Paragraph } from "docx";
import { readDroppedFiles } from "./chat-attachments";

/** PDF minimo valido con una riga di testo (offset xref calcolati). */
function tinyPdf(text: string): Uint8Array<ArrayBuffer> {
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 100] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${`BT /F1 12 Tf 10 50 Td (${text}) Tj ET`.length} >>\nstream\nBT /F1 12 Tf 10 50 Td (${text}) Tj ET\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Uint8Array(new TextEncoder().encode(out));
}

describe("readDroppedFiles: documents", () => {
  it("reads the text of a PDF", async () => {
    const file = new File([tinyPdf("Fattura numero 42")], "fattura.pdf", { type: "application/pdf" });
    const { attachments, errors } = await readDroppedFiles([file], 0);
    expect(errors).toEqual([]);
    expect(attachments[0].kind).toBe("text");
    expect(attachments[0].content).toContain("Fattura numero 42");
  });

  it("reads the text of a .docx", async () => {
    const doc = new Document({ sections: [{ children: [new Paragraph("Contratto di fornitura")] }] });
    const buf = await Packer.toBuffer(doc);
    const file = new File([new Uint8Array(buf)], "contratto.docx");
    const { attachments, errors } = await readDroppedFiles([file], 0);
    expect(errors).toEqual([]);
    expect(attachments[0].kind).toBe("text");
    expect(attachments[0].content).toContain("Contratto di fornitura");
  });
});
