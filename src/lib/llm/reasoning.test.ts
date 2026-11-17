import { afterEach, describe, expect, it, vi } from "vitest";
import { createAnthropicProvider } from "./anthropic";
import { createOpenAIProvider } from "./openai";
import {
 anthropicEffortFor,
 isReasoningEffort,
 openAIReasoningEffortFor,
 supportsAnthropicAdaptiveThinking,
} from "./reasoning";

afterEach(() => {
 vi.unstubAllGlobals();
});

describe("chat reasoning effort", () => {
 it("validates only the five supported composer levels", () => {
  expect(isReasoningEffort("shallow")).toBe(true);
  expect(isReasoningEffort("max")).toBe(true);
  expect(isReasoningEffort("unlimited")).toBe(false);
  expect(isReasoningEffort(null)).toBe(false);
 });

 it("maps the five levels to distinct native provider efforts", () => {
  const levels = ["shallow", "light", "medium", "high", "max"] as const;
  expect(levels.map(anthropicEffortFor)).toEqual([
   "low",
   "medium",
   "high",
   "xhigh",
   "max",
  ]);
  expect(levels.map((level) => openAIReasoningEffortFor("gpt-5.4", level))).toEqual([
   "minimal",
   "low",
   "medium",
   "high",
   "xhigh",
  ]);
  expect(openAIReasoningEffortFor("gpt-4o-mini", "max")).toBeUndefined();
  expect(supportsAnthropicAdaptiveThinking("claude-sonnet-5")).toBe(true);
  expect(supportsAnthropicAdaptiveThinking("claude-haiku-4-5")).toBe(false);
 });

 it("sends native reasoning effort to GPT-5 requests", async () => {
  vi.stubGlobal(
   "fetch",
   vi.fn().mockResolvedValue(
    new Response(
     JSON.stringify({
      choices: [{ message: { content: "ok" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 1, completion_tokens: 1 },
     }),
     { status: 200, headers: { "content-type": "application/json" } },
    ),
   ),
  );

  const provider = createOpenAIProvider({ apiKey: "test-key", model: "gpt-5.4" });
  await provider.chat({
   model: "gpt-5.4",
   system: "System prompt",
   messages: [{ role: "user", content: "Check this" }],
   tools: [],
   maxTokens: 1400,
   reasoningEffort: "high",
  });

  const request = vi.mocked(globalThis.fetch).mock.calls[0]?.[1];
  const body = JSON.parse(String(request?.body)) as Record<string, unknown>;
  expect(body.reasoning_effort).toBe("high");
  expect(body.max_completion_tokens).toBe(1400);
  expect(body.max_tokens).toBeUndefined();
 });

 it("sends adaptive thinking effort to Claude and omits thinking text", async () => {
  vi.stubGlobal(
   "fetch",
   vi.fn().mockResolvedValue(
    new Response(
     JSON.stringify({
      id: "msg_test",
      type: "message",
      role: "assistant",
      model: "claude-sonnet-5",
      content: [{ type: "text", text: "ok" }],
      stop_reason: "end_turn",
      stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 },
     }),
     { status: 200, headers: { "content-type": "application/json" } },
    ),
   ),
  );

  const provider = createAnthropicProvider({
   apiKey: "test-key",
   model: "claude-sonnet-5",
  });
  await provider.chat({
   model: "claude-sonnet-5",
   system: "System prompt",
   messages: [{ role: "user", content: "Check this" }],
   tools: [],
   maxTokens: 1400,
   reasoningEffort: "high",
  });

  const request = vi.mocked(globalThis.fetch).mock.calls[0]?.[1];
  const body = JSON.parse(String(request?.body)) as {
   thinking?: { type?: string; display?: string };
   output_config?: { effort?: string };
  };
  expect(body.thinking).toEqual({ type: "adaptive", display: "omitted" });
  expect(body.output_config?.effort).toBe("xhigh");
 });

 it("adds calibrated guidance when a model has no native effort control", async () => {
  vi.stubGlobal(
   "fetch",
   vi.fn().mockResolvedValue(
    new Response(
     JSON.stringify({
      choices: [{ message: { content: "ok" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 1, completion_tokens: 1 },
     }),
     { status: 200, headers: { "content-type": "application/json" } },
    ),
   ),
  );

  const provider = createOpenAIProvider({ apiKey: "test-key", model: "gpt-4o-mini" });
  await provider.chat({
   model: "gpt-4o-mini",
   system: "System prompt",
   messages: [{ role: "user", content: "Check this" }],
   tools: [],
   maxTokens: 1400,
   reasoningEffort: "max",
  });

  const request = vi.mocked(globalThis.fetch).mock.calls[0]?.[1];
  const body = JSON.parse(String(request?.body)) as {
   messages: { role: string; content: string }[];
   reasoning_effort?: string;
  };
  expect(body.reasoning_effort).toBeUndefined();
  expect(body.messages[0]?.content).toContain("most thorough analysis available");
  expect(body.messages[0]?.content).toContain("Keep private reasoning internal");
 });
});