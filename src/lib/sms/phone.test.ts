import { describe, expect, it } from "vitest";
import { codeHash, codeMatches, normalizePhone, phoneSignature, verifiedPhone } from "./phone";

describe("normalizePhone", () => {
  it("accepts international numbers with spaces, dashes and 00", () => {
    expect(normalizePhone("+39 333 123-4567")).toBe("+393331234567");
    expect(normalizePhone("0039 333 1234567")).toBe("+393331234567");
  });
  it("rejects numbers without country code or too short", () => {
    expect(normalizePhone("333 1234567")).toBeNull();
    expect(normalizePhone("+39 12")).toBeNull();
  });
});

describe("verification", () => {
  const user = "user-1";
  const phone = "+393331234567";

  it("trusts only a phone signed for the same user", () => {
    expect(verifiedPhone(user, { phone, sig: phoneSignature(user, phone) })).toBe(phone);
    expect(verifiedPhone("user-2", { phone, sig: phoneSignature(user, phone) })).toBeNull();
    expect(verifiedPhone(user, { phone: "+15550001111", sig: phoneSignature(user, phone) })).toBeNull();
    expect(verifiedPhone(user, { phone })).toBeNull();
  });

  it("matches the right code before it expires", () => {
    const pending = { phone, hash: codeHash(user, phone, "123456"), exp: 1_000 };
    expect(codeMatches(user, { pending }, "123456", 999)).toBe(true);
    expect(codeMatches(user, { pending }, "123457", 999)).toBe(false);
    expect(codeMatches(user, { pending }, "123456", 1_001)).toBe(false);
    expect(codeMatches("user-2", { pending }, "123456", 999)).toBe(false);
  });
});
