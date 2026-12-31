import { describe, expect, it, vi } from "vitest";
import { commandArgs, commandText, matchCommands } from "../../cli/src/tui/commands";
import { bannerDesign, cloudDesign } from "../../cli/src/tui/banner";
import { isApiUrl } from "../../cli/src/config";
import { signCliCode, verifyCliCode } from "./cli-auth";

describe("CLI", () => {
  it("riconosce il comando in qualsiasi forma e conserva le maiuscole degli argomenti", () => {
    const draft = "/Rename Mia Chat API";
    const [def] = matchCommands(draft);
    expect(def.name).toBe("rename");
    expect(commandArgs(def, commandText(draft)).rest).toBe("Mia Chat API");
  });

  it("disegna nuvola e nome con righe tutte larghe uguali", () => {
    for (const design of [cloudDesign(), bannerDesign()!]) {
      expect(design.rows.every((row) => row.length === design.width)).toBe(true);
    }
  });

  it("accetta solo indirizzi sicuri o locali", () => {
    expect(isApiUrl("https://www.agentcloud.agency")).toBe(true);
    expect(isApiUrl("http://localhost:3000")).toBe(true);
    expect(isApiUrl("http://sito.example")).toBe(false);
    expect(isApiUrl("pippo")).toBe(false);
  });

  it("firma il login dal browser anche con la sola TENANT_STORE_KEY", async () => {
    vi.stubEnv("AGENTCLOUD_CLI_SECRET", "");
    vi.stubEnv("INTEGRATIONS_STATE_SECRET", "");
    vi.stubEnv("TENANT_STORE_KEY", "chiave-di-prova");
    const code = await signCliCode({ at: "a", rt: "r", ch: "c", p: 4000, jti: "j" });
    expect(await verifyCliCode(code)).toMatchObject({ ok: true, payload: { at: "a" } });
    vi.unstubAllEnvs();
  });
});
