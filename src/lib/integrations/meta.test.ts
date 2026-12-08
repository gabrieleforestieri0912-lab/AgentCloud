import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizeWhatsAppNumber } from "./meta";
import { getEnabledToolsForAgent, META_TOOLS_BY_AGENT } from "@/lib/agents/feature-flags";
import { TOOL_DEFINITIONS } from "@/lib/agents/tools";
import { toolRequiresConfirmation } from "@/lib/agents/tool-confirmation";
import { SIDE_EFFECT_TOOLS } from "@/lib/agents/autonomy";

afterEach(() => vi.unstubAllEnvs());

describe("strumenti Meta", () => {
  it("sono definiti e gli invii chiedono sempre approvazione", () => {
    for (const tools of Object.values(META_TOOLS_BY_AGENT)) {
      for (const tool of tools) expect(TOOL_DEFINITIONS[tool], tool).toBeDefined();
    }
    for (const tool of ["whatsapp_send_message", "instagram_reply_comment"]) {
      expect(toolRequiresConfirmation(tool)).toBe(true);
      expect(SIDE_EFFECT_TOOLS.has(tool)).toBe(true);
    }
  });

  it("restano spenti senza META_MESSAGING_ENABLED", () => {
    vi.stubEnv("META_MESSAGING_ENABLED", "");
    expect(getEnabledToolsForAgent("support-agent")).not.toContain("whatsapp_send_message");
    vi.stubEnv("META_MESSAGING_ENABLED", "1");
    expect(getEnabledToolsForAgent("support-agent")).toContain("whatsapp_send_message");
    expect(getEnabledToolsForAgent("social-media-agent")).toContain("instagram_reply_comment");
    expect(getEnabledToolsForAgent("social-media-agent")).not.toContain("whatsapp_send_message");
  });
});

describe("normalizeWhatsAppNumber", () => {
  it("toglie +, spazi e trattini", () => {
    expect(normalizeWhatsAppNumber("+39 333 123-4567")).toBe("393331234567");
    expect(normalizeWhatsAppNumber("123")).toBeNull();
  });
});
