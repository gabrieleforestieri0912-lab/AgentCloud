import { describe, expect, it } from "vitest";
import { parseDataLine, readTextStream, sideChatMessages } from "./side-chat";

describe("sideChatMessages", () => {
  it("without a quote asks about the conversation, not a passage", () => {
    const [first] = sideChatMessages("", "", [{ role: "user", content: "Riassumi" }]);
    expect(first.content).toBe("Riassumi");
  });

  it("without a quote but with context keeps the context only", () => {
    const [first] = sideChatMessages("Ultima risposta", "", [{ role: "user", content: "Perché?" }]);
    expect(first.content).toContain("<answer>\nUltima risposta\n</answer>");
    expect(first.content).not.toContain("passage");
  });

  it("puts the answer and the quote in the first user turn", () => {
    const out = sideChatMessages("Full answer", "a passage\nsecond line", [
      { role: "user", content: "What does it mean?" },
      { role: "assistant", content: "It means…" },
      { role: "user", content: "Thanks" },
    ]);
    expect(out).toHaveLength(3);
    expect(out[0].role).toBe("user");
    expect(out[0].content).toContain("<answer>\nFull answer\n</answer>");
    expect(out[0].content).toContain("> a passage\n> second line");
    expect(out[0].content.endsWith("What does it mean?")).toBe(true);
    expect(out[2]).toEqual({ role: "user", content: "Thanks" });
  });

  it("returns nothing without a first user question", () => {
    expect(sideChatMessages("a", "b", [])).toEqual([]);
  });
});

describe("readTextStream", () => {
  const streamOf = (...chunks: string[]) =>
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const ch of chunks) c.enqueue(new TextEncoder().encode(ch));
        c.close();
      },
    });

  it("joins text events split across chunks", async () => {
    const seen: string[] = [];
    const text = await readTextStream(
      streamOf('data: {"type":"text","content":"Ciao"}\ndata: {"type":"te', 'xt","content":" mondo"}\n', "data: [DONE]\n"),
      (t) => seen.push(t),
    );
    expect(text).toBe("Ciao mondo");
    expect(seen).toEqual(["Ciao", "Ciao mondo"]);
  });

  it("throws on an error event", async () => {
    await expect(
      readTextStream(streamOf('data: {"type":"error","message":"boom"}\n'), () => {}),
    ).rejects.toThrow("boom");
  });

  it("ignores lines that are not data events", () => {
    expect(parseDataLine(": ping")).toBeNull();
    expect(parseDataLine("data: nope")).toBeNull();
  });
});
