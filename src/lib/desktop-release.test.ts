import { describe, expect, it } from "vitest";
import { parseSignedPlatforms, pickDesktopRelease } from "./desktop-release";

const asset = (name: string) => ({ name, browser_download_url: `https://example.test/${name}`, size: 100 });

describe("pickDesktopRelease", () => {
  // Nomi reali prodotti dalla CI (run del 20/12/2026).
  it("prende la release desktop più recente con file dal nome giusto", () => {
    const r = pickDesktopRelease([
      {
        tag_name: "desktop-v0.5.0",
        html_url: "https://github.com/x/y/releases/tag/desktop-v0.5.0",
        body: "signed: mac,win",
        assets: [
          asset("AgentCloud-0.5.0-linux-amd64.deb"),
          asset("AgentCloud-0.5.0-mac-x64.dmg"),
          asset("AgentCloud-0.5.0-linux-x86_64.AppImage"),
          asset("AgentCloud-0.5.0-mac-arm64.dmg"),
          asset("AgentCloud-0.5.0-win-x64.exe"),
          asset("latest.yml"),
        ],
      },
    ]);
    expect(r?.version).toBe("0.5.0");
    expect(r?.assets.map((a) => `${a.platform}-${a.arch}.${a.kind}`)).toEqual([
      "mac-arm64.dmg",
      "mac-x64.dmg",
      "win-x64.exe",
      "linux-x86_64.AppImage",
      "linux-amd64.deb",
    ]);
  });

  it("ignora bozze, pre-release, altri tag e vecchie build con nomi diversi", () => {
    expect(
      pickDesktopRelease([
        { tag_name: "desktop-v0.6.0", draft: true, assets: [asset("AgentCloud-0.6.0-linux-amd64.deb")] },
        { tag_name: "desktop-v0.6.0-beta", prerelease: true, assets: [asset("AgentCloud-0.6.0-beta-linux-amd64.deb")] },
        { tag_name: "v1.0.0", assets: [asset("AgentCloud-1.0.0-linux-amd64.deb")] },
        { tag_name: "desktop-v0.1.0", assets: [asset("AgentCloud Setup 0.1.0.exe")] },
      ]),
    ).toBeNull();
  });

  it("Windows e Mac non firmati non vengono offerti, Linux sì", () => {
    const assets = ["win-x64.exe", "mac-arm64.dmg", "linux-amd64.deb"].map((f) => asset(`AgentCloud-0.6.0-${f}`));
    const r = pickDesktopRelease([{ tag_name: "desktop-v0.6.0", body: "signed: none", assets }]);
    expect(r?.assets.map((a) => a.platform)).toEqual(["linux"]);
  });

  it("i file di un'altra versione non contano", () => {
    expect(pickDesktopRelease([{ tag_name: "desktop-v0.5.0", assets: [asset("AgentCloud-0.4.0-linux-amd64.deb")] }])).toBeNull();
  });
});

describe("parseSignedPlatforms", () => {
  it("legge la riga signed delle note", () => {
    expect(parseSignedPlatforms("App desktop di AgentCloud 0.5.0.\n\nsigned: mac,win")).toEqual(["mac", "win"]);
    expect(parseSignedPlatforms("signed: none")).toEqual([]);
    expect(parseSignedPlatforms("note senza riga")).toEqual([]);
    expect(parseSignedPlatforms(null)).toEqual([]);
  });

  it("la release riporta i sistemi firmati", () => {
    const r = pickDesktopRelease([
      { tag_name: "desktop-v0.5.0", body: "x\n\nsigned: mac", assets: [asset("AgentCloud-0.5.0-mac-x64.dmg")] },
    ]);
    expect(r?.signed).toEqual(["mac"]);
  });
});