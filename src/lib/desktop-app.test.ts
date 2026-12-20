import { describe, expect, it } from "vitest";
import { isDesktopAppUserAgent } from "./desktop-app";

describe("isDesktopAppUserAgent", () => {
  it("riconosce l'app desktop (user agent reale della 0.5.0 su Windows)", () => {
    expect(
      isDesktopAppUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) agentcloud-desktop/0.5.0 Chrome/138.0.7204.251 Electron/37.10.3 Safari/537.36",
      ),
    ).toBe(true);
  });

  it("non scambia per l'app i browser normali né altre app Electron", () => {
    expect(isDesktopAppUserAgent("Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36")).toBe(false);
    expect(isDesktopAppUserAgent("Mozilla/5.0 Slack/4.41 Chrome/130 Electron/33.2.0 Safari/537.36")).toBe(false);
    expect(isDesktopAppUserAgent(null)).toBe(false);
  });
});
