import { readFileSync } from "node:fs";
import path from "node:path";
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

describe("extension page policy", () => {
  // File vanilla dell'estensione, senza moduli: si valuta e si prendono le funzioni.
  const ext = new Function(
    `${readFileSync(path.join(process.cwd(), "extension/shared/page-policy.js"), "utf8")}; return { pageHost, pageUrl, isCriticalPageHost, needsPageApproval };`,
  )() as {
    pageHost: typeof hostOf;
    pageUrl: typeof normalizeUrl;
    isCriticalPageHost: typeof isCriticalHost;
    needsPageApproval: (t: typeof button & { enter?: boolean; multiline?: boolean }) => boolean;
  };

  it("never asks less than the desktop app", () => {
    for (const url of ["example.com/a", "javascript:alert(1)", "file:///etc/passwd", "https://www.Example.com/x", ""]) {
      expect(ext.pageUrl(url)).toBe(normalizeUrl(url));
      expect(ext.pageHost(url)).toBe(hostOf(url));
    }
    for (const host of ["paypal.com", "intesasanpaolo.com", "mybank.example", "wikipedia.org"]) {
      expect(ext.isCriticalPageHost(host)).toBe(isCriticalHost(host));
    }
    for (const text of ["Paga ora", "Delete account", "Conferma ordine", "Search", "Avanti"]) {
      if (criticalActionReason({ ...button, text })) expect(ext.needsPageApproval({ ...button, text })).toBe(true);
    }
    expect(ext.needsPageApproval({ ...button, text: "Login", submits: true, sensitiveForm: true })).toBe(true);
  });

  it("also asks before sending and publishing, not for plain links and searches", () => {
    expect(ext.needsPageApproval({ ...button, text: "Invia" })).toBe(true);
    expect(ext.needsPageApproval({ ...button, text: "Pubblica" })).toBe(true);
    expect(ext.needsPageApproval({ ...button, tag: "div", enter: true, multiline: true })).toBe(true);
    expect(ext.needsPageApproval({ ...button, tag: "a", text: "Read the post" })).toBe(false);
    expect(ext.needsPageApproval({ ...button, tag: "input", text: "Search", submits: true, enter: true })).toBe(false);
  });
});
