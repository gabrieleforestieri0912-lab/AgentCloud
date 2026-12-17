import { describe, expect, it } from "vitest";
import {
  TELEGRAM_LINK_TTL_MS,
  chatSignature,
  linkToken,
  verifiedChat,
  verifyLinkToken,
  webhookSecret,
  webhookSecretMatches,
} from "./link";

const user = "0b7c1f7e-2d7a-4c55-9a51-3f0f5f3b9b10";

describe("link token", () => {
  it("fits Telegram's start parameter", () => {
    expect(linkToken(user, 0)).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });
  it("round-trips until it expires", () => {
    const token = linkToken(user, 1_000);
    expect(verifyLinkToken(token, 1_000)).toBe(user);
    expect(verifyLinkToken(token, 1_000 + TELEGRAM_LINK_TTL_MS + 1)).toBeNull();
  });
  it("rejects a token for another user or with a forged signature", () => {
    const token = linkToken(user, 0);
    const other = "1b7c1f7e-2d7a-4c55-9a51-3f0f5f3b9b10";
    expect(verifyLinkToken(token.replace(user, other), 0)).toBeNull();
    expect(verifyLinkToken(token.slice(0, -1) + (token.endsWith("0") ? "1" : "0"), 0)).toBeNull();
  });
});

describe("linked chat", () => {
  it("trusts only a chat signed for the same user", () => {
    expect(verifiedChat(user, { chatId: "42", sig: chatSignature(user, "42") })).toBe("42");
    expect(verifiedChat(user, { chatId: "43", sig: chatSignature(user, "42") })).toBeNull();
    expect(verifiedChat(user, { chatId: "42" })).toBeNull();
  });
});

describe("webhook secret", () => {
  it("matches only the secret derived from the bot token", () => {
    expect(webhookSecret("t")).toMatch(/^[0-9a-f]{64}$/);
    expect(webhookSecretMatches("t", webhookSecret("t"))).toBe(true);
    expect(webhookSecretMatches("t", webhookSecret("u"))).toBe(false);
    expect(webhookSecretMatches("t", null)).toBe(false);
  });
});
