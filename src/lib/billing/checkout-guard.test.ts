import { describe, expect, it } from "vitest";
import { isSpeculativeRequest } from "./checkout-guard";

const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const h = (init: Record<string, string>) => new Headers({ "user-agent": chrome, ...init });

describe("isSpeculativeRequest", () => {
  it("un clic normale passa", () => {
    expect(isSpeculativeRequest(h({}))).toBe(false);
    expect(isSpeculativeRequest(h({ rsc: "1" }))).toBe(false);
  });

  it("precaricamenti di Next.js e del browser no", () => {
    expect(isSpeculativeRequest(h({ "next-router-prefetch": "1" }))).toBe(true);
    expect(isSpeculativeRequest(h({ purpose: "prefetch" }))).toBe(true);
    expect(isSpeculativeRequest(h({ "sec-purpose": "prefetch;prerender" }))).toBe(true);
  });

  it("bot e client senza user agent no", () => {
    expect(isSpeculativeRequest(new Headers({ "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" }))).toBe(true);
    expect(isSpeculativeRequest(new Headers())).toBe(true);
  });
});
