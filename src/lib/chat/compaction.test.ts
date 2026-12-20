import { describe, expect, it } from "vitest";

import type { LLMChatParams, LLMProvider } from "@/lib/llm";
import { createLlmConversationSummarizer } from "@/lib/memory/summarizer";
import { fitTranscript } from "./compaction";

const total = (messages: { content: string }[]) => messages.reduce((n, m) => n + m.content.length, 0);

describe("fitTranscript", () => {
  const messages = [
    { role: "user" as const, content: "a".repeat(100) },
    { role: "assistant" as const, content: "b".repeat(100) },
    { role: "user" as const, content: "c".repeat(100) },
  ];

  it("keeps the previous summary first", () => {
    const result = fitTranscript("old summary", messages, 10_000);
    expect(result[0]).toEqual({ role: "assistant", content: "old summary" });
    expect(result).toHaveLength(4);
  });

  it("drops the oldest messages first to fit", () => {
    const result = fitTranscript("s".repeat(50), messages, 260);
    expect(result.map((m) => m.content[0])).toEqual(["s", "b", "c"]);
    expect(total(result)).toBeLessThanOrEqual(260);
  });

  it("cuts the last message instead of returning nothing", () => {
    const result = fitTranscript(null, [{ role: "user", content: "x".repeat(500) + "END" }], 100);
    expect(result).toHaveLength(1);
    expect(total(result)).toBeLessThanOrEqual(100);
    expect(result[0].content.endsWith("END")).toBe(true);
  });
});

describe("createLlmConversationSummarizer maxWords", () => {
  it("puts the requested word budget in the instructions", async () => {
    let seen: LLMChatParams | null = null;
    const provider: LLMProvider = {
      name: "xt",
      async chat(params) {
        seen = params;
        return { text: "ok", toolUses: [], stopReason: "end_turn", usage: { inputTokens: 1, outputTokens: 1 } };
      },
    };
    const summarizer = createLlmConversationSummarizer({ provider, model: "m", maxWords: 600 });
    await summarizer.summarize([{ role: "user", content: "hi" }]);
    expect((seen as LLMChatParams | null)?.system).toContain("Maximum 600 words.");
  });
});
