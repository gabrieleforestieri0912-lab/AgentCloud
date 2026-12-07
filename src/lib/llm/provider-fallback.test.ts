import { describe, expect, it, vi } from "vitest";
import { withFallback } from "./index";
import { cleanEnvValue, normalizeBaseUrl } from "./openai";
import type { LLMProvider, LLMResponse } from "./types";

const ok: LLMResponse = { text: "ciao", toolUses: [], stopReason: "end_turn", usage: { inputTokens: 1, outputTokens: 1 } };
const params = { system: "s", messages: [], tools: [], maxTokens: 10 } as unknown as Parameters<LLMProvider["chat"]>[0];

describe("withFallback", () => {
  it("passa al secondo provider se il primo fallisce prima di scrivere", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const primary: LLMProvider = { name: "xt", chat: async () => { throw new Error("OpenAI API error 401: invalid key"); } };
    const secondary: LLMProvider = { name: "anthropic", chat: async () => ok };
    await expect(withFallback(primary, secondary).chat(params)).resolves.toBe(ok);
  });

  it("non ripete la richiesta se il testo è già uscito", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const primary: LLMProvider = {
      name: "xt",
      chat: async (_p, onText) => {
        onText?.("parz");
        throw new Error("stream cut");
      },
    };
    const secondary = { name: "anthropic" as const, chat: vi.fn(async () => ok) };
    await expect(withFallback(primary, secondary).chat(params, () => {})).rejects.toThrow("stream cut");
    expect(secondary.chat).not.toHaveBeenCalled();
  });
});

describe("configurazione xKiro", () => {
  it("ripulisce chiavi incollate con spazi, a capo o virgolette", () => {
    expect(cleanEnvValue('  "sk-xt-abc"\n')).toBe("sk-xt-abc");
    expect(cleanEnvValue("   ")).toBeUndefined();
  });

  it("normalizza la base URL", () => {
    expect(normalizeBaseUrl("https://api.xkiro.com")).toBe("https://api.xkiro.com/v1");
    expect(normalizeBaseUrl("https://api.xkiro.com/v1/")).toBe("https://api.xkiro.com/v1");
    expect(normalizeBaseUrl("https://api.xkiro.com/v1/chat/completions")).toBe("https://api.xkiro.com/v1");
    expect(normalizeBaseUrl("api.xkiro.com/v1")).toBe("https://api.xkiro.com/v1");
    expect(normalizeBaseUrl("https://api.openai.com/v1")).toBe("https://api.openai.com/v1");
  });
});
