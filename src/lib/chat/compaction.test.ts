import { describe, expect, it } from "vitest";

import type { LLMChatParams, LLMProvider } from "@/lib/llm";
import { createLlmConversationSummarizer } from "@/lib/memory/summarizer";
import {
  MAX_COMPACT_MESSAGES,
  MAX_TRANSCRIPT_CHARS,
  capCompactMessages,
  fitTranscript,
  transcriptBudget,
  serverShortTermMemoryNeeded,
} from "./compaction";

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

describe("capCompactMessages", () => {
  const make = (n: number, size = 10) =>
    Array.from({ length: n }, (_, i) => ({ role: "user" as const, content: `${i}`.padEnd(size, "x") }));

  it("keeps the most recent messages when there are too many", () => {
    const result = capCompactMessages(make(500));
    expect(result).toHaveLength(MAX_COMPACT_MESSAGES);
    expect(result[result.length - 1].content.startsWith("499")).toBe(true);
  });

  it("drops the oldest messages to stay under the size cap", () => {
    const result = capCompactMessages(make(10, 1000), 400, 3500);
    expect(result.map((m) => m.content.slice(0, 1))).toEqual(["7", "8", "9"]);
  });

  it("keeps at least the newest message", () => {
    expect(capCompactMessages(make(2, 5000), 400, 100)).toHaveLength(1);
  });
});

describe("transcriptBudget", () => {
  it("uses half the window, up to a fixed ceiling", () => {
    expect(transcriptBudget(64_000)).toBe(128_000);
    expect(transcriptBudget(1_000_000)).toBe(MAX_TRANSCRIPT_CHARS);
  });
});

describe("serverShortTermMemoryNeeded", () => {
  const base = { fromChatCompaction: true, signedIn: true, historyTokens: 1000, window: 128_000 };

  it("is skipped for signed-in chat requests that compact in the browser", () => {
    expect(serverShortTermMemoryNeeded(base)).toBe(false);
  });

  it("stays on for anonymous callers even with the flag", () => {
    expect(serverShortTermMemoryNeeded({ ...base, signedIn: false })).toBe(true);
  });

  it("stays on for other callers", () => {
    expect(serverShortTermMemoryNeeded({ ...base, fromChatCompaction: false })).toBe(true);
  });

  it("comes back as a backstop above 90% of the window", () => {
    expect(serverShortTermMemoryNeeded({ ...base, historyTokens: 116_000 })).toBe(true);
  });
});
