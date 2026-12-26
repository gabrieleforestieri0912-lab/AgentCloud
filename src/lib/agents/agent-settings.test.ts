import { describe, expect, it } from "vitest";
import {
  AGENT_SETTINGS_DEFAULTS,
  actionGroupsForTools,
  sanitizeAgentSettings,
} from "./agent-settings";

describe("sanitizeAgentSettings", () => {
  it("nome: una riga, senza markup, massimo 30 caratteri", () => {
    const name = (customName: unknown) => sanitizeAgentSettings({ customName }).customName;
    expect(name("  Luna\n\n**bella** ")).toBe("Luna bella");
    expect(name("🐱".repeat(40))).toBe("🐱".repeat(30));
    expect(name("   ")).toBe("");
    expect(name(42)).toBe("");
  });

  it("falls back to defaults for missing or invalid input", () => {
    expect(sanitizeAgentSettings(null)).toEqual(AGENT_SETTINGS_DEFAULTS);
    expect(sanitizeAgentSettings({ maxCreditsPerRun: "abc", notifyActions: "no" })).toEqual(
      AGENT_SETTINGS_DEFAULTS,
    );
  });

  it("clamps numbers into the allowed range", () => {
    const s = sanitizeAgentSettings({ maxCreditsPerRun: 999_999, maxStepsPerRun: 0.5 });
    expect(s.maxCreditsPerRun).toBe(5_000);
    expect(s.maxStepsPerRun).toBe(1);
  });

  it("keeps valid values", () => {
    expect(
      sanitizeAgentSettings({ customName: "Luna", maxCreditsPerRun: "120", maxStepsPerRun: 30, notifyApprovals: false, notifyActions: false, notifySms: true, notifyTelegram: true }),
    ).toEqual({ customName: "Luna", maxCreditsPerRun: 120, maxStepsPerRun: 30, notifyApprovals: false, notifyActions: false, notifySms: true, notifyTelegram: true });
  });
});

describe("actionGroupsForTools", () => {
  it("groups only side-effect tools, in a fixed order", () => {
    expect(
      actionGroupsForTools(["web_search", "write_file", "gmail_send", "shopify_create_product", "read_file"]),
    ).toEqual([
      { id: "email", tools: ["gmail_send"] },
      { id: "store", tools: ["shopify_create_product"] },
      { id: "files", tools: ["write_file"] },
    ]);
  });

  it("returns nothing for read-only agents", () => {
    expect(actionGroupsForTools(["web_search", "scrape_page"])).toEqual([]);
  });
});
