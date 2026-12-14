import { describe, expect, it } from "vitest";
import {
  criticalActionReason,
  hostOf,
  isCriticalHost,
  normalizeUrl,
} from "../../desktop/src/main/browser-policy";

const button = { tag: "button", type: "", text: "", submits: false, sensitiveForm: false };

describe("agent browser policy", () => {
  it("opens only http(s) addresses", () => {
    expect(normalizeUrl("example.com/a")).toBe("https://example.com/a");
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("file:///etc/passwd")).toBeNull();
    expect(hostOf("https://www.Example.com/x")).toBe("example.com");
  });

  it("treats banks and payment sites as critical", () => {
    expect(isCriticalHost("paypal.com")).toBe(true);
    expect(isCriticalHost("intesasanpaolo.com")).toBe(true);
    expect(isCriticalHost("mybank.example")).toBe(true);
    expect(isCriticalHost("wikipedia.org")).toBe(false);
  });

  it("asks before payments, deletions and sensitive forms", () => {
    expect(criticalActionReason({ ...button, text: "Paga ora" })).not.toBeNull();
    expect(criticalActionReason({ ...button, text: "Delete account" })).not.toBeNull();
    expect(criticalActionReason({ ...button, text: "Login", submits: true, sensitiveForm: true })).not.toBeNull();
    expect(criticalActionReason({ ...button, text: "Search", submits: true })).toBeNull();
    expect(criticalActionReason({ ...button, text: "Next page" })).toBeNull();
  });
});
