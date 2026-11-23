import { describe, it, expect } from "vitest";
import { encryptToken, decryptToken } from "./crypto";

describe("connector crypto", () => {
  it("round-trips a token", () => {
    const plain = "secret-access-token-123";
    const env = encryptToken(plain);
    expect(decryptToken(env)).toBe(plain);
  });

  it("returns null on tampered ciphertext", () => {
    const env = encryptToken("abc");
    const tampered = { ...env, data: Buffer.from("x").toString("base64") };
    expect(decryptToken(tampered)).toBeNull();
  });

  it("uses a fresh IV each time", () => {
    const a = encryptToken("same");
    const b = encryptToken("same");
    expect(a.iv).not.toBe(b.iv);
  });
});
