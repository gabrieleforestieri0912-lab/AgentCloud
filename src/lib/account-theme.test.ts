import { afterEach, describe, expect, it, vi } from "vitest";
import { loadAccountTheme } from "./account-theme";

function setup(local: string | null, preferences: Record<string, unknown>, ok = true) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    void init;
    return { ok, json: async () => ({ preferences }) };
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", { getItem: () => local });
  return () => fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT").map(([, init]) => init?.body);
}

afterEach(() => vi.unstubAllGlobals());

describe("tema dell'account", () => {
  it("vale quello salvato nell'account, anche se il browser ne ha un altro", async () => {
    const writes = setup("light", { agentcloud_theme: "dark" });
    expect(await loadAccountTheme()).toBe("dark");
    expect(writes()).toEqual([]);
  });

  it("chi aveva scelto prima che il tema stesse nell'account non perde la scelta", async () => {
    const writes = setup("dark", {});
    expect(await loadAccountTheme()).toBeNull();
    expect(writes()).toEqual([JSON.stringify({ key: "agentcloud_theme", value: "dark" })]);
  });

  it("se la lettura fallisce non sovrascrive l'account", async () => {
    const writes = setup("dark", {}, false);
    expect(await loadAccountTheme()).toBeNull();
    expect(writes()).toEqual([]);
  });
});
