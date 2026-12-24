import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createOpenAIProvider } from "./openai";
import type { LLMChatParams } from "./types";

const fetchMock = vi.fn<typeof fetch>();
const provider = createOpenAIProvider({ apiKey: "finta", baseUrl: "https://x/v1", model: "m" });
const params: LLMChatParams = {
  model: "m",
  system: "s",
  messages: [{ role: "user", content: "ciao" }],
  tools: [],
  maxTokens: 10,
};

const failure = (code: string) =>
  new Response(JSON.stringify({ error: { code } }), { status: 429, headers: { "retry-after": "5" } });
const busy = () => failure("concurrency_limit_exceeded");
const answer = () => Response.json({ choices: [{ message: { content: "Risposta" }, finish_reason: "stop" }] });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  fetchMock.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("coda per le richieste contemporanee", () => {
  it("aspetta un posto libero oltre i normali tentativi", async () => {
    for (let i = 0; i < 5; i++) fetchMock.mockResolvedValueOnce(busy());
    fetchMock.mockResolvedValueOnce(answer());
    const result = provider.chat(params);
    await vi.advanceTimersByTimeAsync(25_000);
    expect((await result).text).toBe("Risposta");
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("vale anche per lo streaming", async () => {
    for (let i = 0; i < 5; i++) fetchMock.mockResolvedValueOnce(busy());
    fetchMock.mockResolvedValueOnce(new Response('data: {"choices":[{"delta":{"content":"Ciao"}}]}\n\ndata: [DONE]\n\n'));
    const onText = vi.fn();
    const result = provider.chat(params, onText);
    await vi.advanceTimersByTimeAsync(25_000);
    expect((await result).text).toBe("Ciao");
    expect(onText).toHaveBeenCalledWith("Ciao");
  });

  it("si arrende dopo circa 90 secondi", async () => {
    fetchMock.mockImplementation(async () => busy());
    const start = Date.now();
    let waited = 0;
    const result = provider.chat(params).catch((error: Error) => {
      waited = Date.now() - start;
      return error;
    });
    await vi.advanceTimersByTimeAsync(120_000);
    expect(String(await result)).toMatch(/concurrency_limit_exceeded/);
    expect(waited).toBe(90_000);
  });

  it("rispetta una scadenza più vicina", async () => {
    fetchMock.mockImplementation(async () => busy());
    const start = Date.now();
    let waited = 0;
    const result = provider.chat({ ...params, queueUntil: start + 10_000 }).catch(() => {
      waited = Date.now() - start;
    });
    await vi.advanceTimersByTimeAsync(120_000);
    await result;
    expect(waited).toBe(10_000);
  });

  it("una richiesta facoltativa non fa la fila", async () => {
    fetchMock.mockImplementation(async () => busy());
    await expect(provider.chat({ ...params, queueUntil: 0 })).rejects.toThrow(/concurrency_limit_exceeded/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("smette di aspettare quando l'utente interrompe", async () => {
    fetchMock.mockImplementation(async () => busy());
    const controller = new AbortController();
    const result = expect(provider.chat({ ...params, queueSignal: controller.signal })).rejects.toThrow(
      /concurrency_limit_exceeded/,
    );
    await vi.advanceTimersByTimeAsync(1000);
    controller.abort();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("non mette in coda gli altri errori 429", async () => {
    fetchMock.mockImplementation(async () => failure("free_token_quota_exceeded"));
    const result = expect(provider.chat(params)).rejects.toThrow(/free_token_quota_exceeded/);
    await vi.advanceTimersByTimeAsync(120_000);
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
