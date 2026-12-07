import { afterEach, describe, expect, it, vi } from "vitest";
import { getLLMProvider } from "./index";
import { cleanEnvValue, normalizeBaseUrl, postCompletion, withTimeout, MAX_ATTEMPTS } from "./openai";

afterEach(() => vi.restoreAllMocks());

describe("provider", () => {
  it("usa sempre xKiro, anche se viene chiesto Anthropic", () => {
    expect(getLLMProvider("anthropic").name).toBe("xt");
    expect(getLLMProvider().name).toBe("xt");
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
  });
});

describe("rete xKiro", () => {
  it("ritenta gli errori temporanei e poi risponde", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response("busy", { status: 503 }))
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }));
    const res = await postCompletion("https://x/v1/chat/completions", "k", {}, fetchImpl as unknown as typeof fetch, 1);
    expect(res.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it("non ritenta una chiave rifiutata", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("bad key", { status: 401 }));
    const res = await postCompletion("https://x", "k", {}, fetchImpl as unknown as typeof fetch, 1);
    expect(res.status).toBe(401);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("si arrende con un errore chiaro invece di restare appesa", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    await expect(postCompletion("https://x", "k", {}, fetchImpl as unknown as typeof fetch, 1)).rejects.toThrow(/unreachable/);
    expect(fetchImpl).toHaveBeenCalledTimes(MAX_ATTEMPTS);
  });

  it("interrompe un'attesa troppo lunga", async () => {
    const onTimeout = vi.fn();
    await expect(withTimeout(new Promise(() => {}), 10, "test", onTimeout)).rejects.toThrow(/timeout/);
    expect(onTimeout).toHaveBeenCalled();
  });
});
