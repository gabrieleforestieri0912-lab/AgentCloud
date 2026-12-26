import { describe, expect, it } from "vitest";
import { executeTool } from "./agents/tools";
import { parseChatFiles } from "./chat-files";
import { boardBounds, linkLine, parseWhiteboard, serializeWhiteboard, whiteboardToSvg } from "./whiteboard";

const board = {
  items: [
    { id: "a", kind: "box", text: "Idea", x: 0, y: 0, w: 100, h: 50 },
    { id: "b", kind: "circle", text: "<b>Test</b>", color: "pink", x: 300, y: 0, w: 100, h: 50 },
  ],
  links: [{ from: "a", to: "b" }],
};

describe("parseWhiteboard", () => {
  it("rifiuta ciò che non è una lavagna", () => {
    expect(parseWhiteboard("ciao")).toBeNull();
    expect(parseWhiteboard("[]")).toBeNull();
    expect(parseWhiteboard('{"items":3}')).toBeNull();
  });

  it("corregge tipi, colori, id doppi e posizioni mancanti", () => {
    const parsed = parseWhiteboard(
      JSON.stringify({ items: [{ id: "a", kind: "star", color: "constructor", w: 99999 }, { id: "a", text: 5 }, null], links: [] }),
    )!;
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0]).toMatchObject({ id: "a", kind: "note", color: "yellow", x: 0, w: 900 });
    expect(parsed.items[1].id).not.toBe("a");
    expect(parsed.items[1]).toMatchObject({ text: "5", x: 240 });
  });

  it("toglie le frecce verso elementi che non esistono", () => {
    const parsed = parseWhiteboard(JSON.stringify({ ...board, links: [...board.links, { from: "a", to: "z" }, { from: "a", to: "a" }] }))!;
    expect(parsed.links).toEqual([{ from: "a", to: "b" }]);
  });

  it("si rilegge uguale dopo il salvataggio", () => {
    const parsed = parseWhiteboard(JSON.stringify(board))!;
    expect(parseWhiteboard(serializeWhiteboard(parsed))).toEqual(parsed);
  });
});

it("le frecce partono e arrivano sui bordi", () => {
  const [a, b] = parseWhiteboard(JSON.stringify(board))!.items;
  expect(linkLine(a, b)).toEqual({ x1: 100, y1: 25, x2: 300, y2: 25 });
});

it("l'SVG contiene tutto e non esegue il testo degli elementi", () => {
  const parsed = parseWhiteboard(JSON.stringify(board))!;
  expect(boardBounds(parsed.items, 10)).toEqual({ x: -10, y: -10, w: 420, h: 70 });
  const svg = whiteboardToSvg(parsed);
  expect(svg).toContain("Idea");
  expect(svg).not.toContain("<b>");
});

it("la lavagna resta una lavagna anche quando l'agente la modifica", async () => {
  const content = serializeWhiteboard(parseWhiteboard(JSON.stringify(board))!);
  const [file] = parseChatFiles(`<agentcloud_file id="piano" name="Piano 2027.board.json">${content}</agentcloud_file>`).files;
  expect(file).toMatchObject({ name: "piano-2027.board.json", type: "board" });
  const run = (edits: unknown) =>
    executeTool("update_artifact", { id: "piano", edits: JSON.stringify(edits) }, { userId: "u", tenantId: "u", files: { piano: content, [file.name]: content } });
  expect(JSON.parse(await run([{ old_str: "Idea", new_str: "Fatto" }])).filename).toBe("piano-2027.board.json");
  expect(await run([{ old_str: '"items"', new_str: '"cose"' }])).not.toContain("file_created");
});
