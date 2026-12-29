import { describe, expect, it } from "vitest";
import { isNewer, pickUpdate } from "../../desktop/src/main/update-policy";
import { isNewerVersion } from "./desktop-release";

const REPO = "x/y";
const release = (version: string, over: object = {}) => {
  const name = `AgentCloud-${version}-win-x64.exe`;
  return {
    tag_name: `desktop-v${version}`,
    assets: [{
      name,
      browser_download_url: `https://github.com/${REPO}/releases/download/desktop-v${version}/${name}`,
      digest: `sha256:${"a".repeat(64)}`,
      size: 10,
      ...over,
    }],
  };
};

describe("aggiornamento del programma desktop", () => {
  it.each([isNewer, isNewerVersion])("confronta le versioni come numeri", (isNewer) => {
    expect(isNewer("0.10.0", "0.9.9")).toBe(true);
    expect(isNewer("0.7.0", "0.7.0")).toBe(false);
    expect(isNewer("0.6.9", "0.7.0")).toBe(false);
    expect(isNewer("latest", "0.7.0")).toBe(false);
  });

  it("prende la versione più alta, mai una uguale o più vecchia", () => {
    expect(pickUpdate([release("0.8.0"), release("0.10.0"), release("0.9.0")], "0.7.0", "win", REPO)?.version).toBe("0.10.0");
    expect(pickUpdate([release("0.7.0")], "0.7.0", "win", REPO)).toBeNull();
  });

  it("rifiuta bozze, file senza impronta e file fuori dal repository", () => {
    expect(pickUpdate([{ ...release("0.8.0"), draft: true }], "0.7.0", "win", REPO)).toBeNull();
    expect(pickUpdate([release("0.8.0", { digest: null })], "0.7.0", "win", REPO)).toBeNull();
    expect(pickUpdate([release("0.8.0", { browser_download_url: "https://evil.test/a.exe" })], "0.7.0", "win", REPO)).toBeNull();
    expect(pickUpdate([release("0.8.0")], "0.7.0", "appimage", REPO)).toBeNull();
  });
});
