import { describe, expect, it } from "vitest";

import { contextSnapshot, contextWindowFor } from "./context-window";

describe("contextWindowFor", () => {
  it("knows the model families", () => {
    expect(contextWindowFor("claude-sonnet-5", "")).toBe(200_000);
    expect(contextWindowFor("google/gemini-2.5-pro", "")).toBe(1_000_000);
    expect(contextWindowFor("qwen/qwen3.8-max:free", "")).toBe(128_000);
  });

  it("falls back to 128K for unknown models", () => {
    expect(contextWindowFor("unknown-x", "")).toBe(128_000);
  });

  it("uses a valid override", () => {
    expect(contextWindowFor("claude-sonnet-5", "64000")).toBe(64_000);
  });

  it("ignores an invalid override", () => {
    expect(contextWindowFor("claude-sonnet-5", "abc")).toBe(200_000);
    expect(contextWindowFor("claude-sonnet-5", "0")).toBe(200_000);
  });
});

describe("contextSnapshot", () => {
  it("estimates system prompt and tools at four characters per token", () => {
    const tools = [{ name: "t" }];
    expect(contextSnapshot("x", "a".repeat(400), tools, "")).toEqual({
      window: 128_000,
      system: 100,
      tools: Math.ceil(JSON.stringify(tools).length / 4),
    });
  });
});
