import { describe, expect, it } from "vitest";
import {
  CLIENT_RESULT_MAX_CHARS,
  clientToolIndex,
  clientToolRequests,
  isValidResumeTarget,
  parseLocalFolder,
  readClientToolResults,
  resolveResumedBatch,
} from "./local-folder-tools";
import type { PendingBatch } from "./tool-confirmation";

function batch(partial: Partial<PendingBatch>): PendingBatch {
  return {
    t: "tenant",
    a: "chat",
    u: [],
    c: 0,
    e: Date.now() + 60_000,
    ...partial,
  };
}

describe("parseLocalFolder", () => {
  it("accetta solo un id opaco, nome e branch puliti", () => {
    expect(parseLocalFolder({ id: "abc123def", name: "shop", branch: "main" })).toEqual({
      id: "abc123def",
      name: "shop",
      branch: "main",
    });
    // Il nome non porta percorsi.
    expect(parseLocalFolder({ id: "abc123def", name: "/Users/me/shop" })?.name).toBe("Usersmeshop");
  });

  it("rifiuta id che sembrano percorsi o mancanti", () => {
    expect(parseLocalFolder({ id: "../etc", name: "x" })).toBeNull();
    expect(parseLocalFolder({ id: "/Users/me", name: "x" })).toBeNull();
    expect(parseLocalFolder({ name: "x" })).toBeNull();
    expect(parseLocalFolder(null)).toBeNull();
    expect(parseLocalFolder("abc123def")).toBeNull();
  });
});

describe("pausa per il client", () => {
  const uses = [
    { id: "1", name: "web_search", input: { q: "x" } },
    { id: "2", name: "local_folder_read_file", input: { path: "a.ts" } },
    { id: "3", name: "local_folder_list_files", input: {} },
  ];

  it("trova la prima operazione locale e manda solo quelle al client", () => {
    expect(clientToolIndex(uses)).toBe(1);
    expect(clientToolIndex([{ name: "web_search" }])).toBe(-1);
    expect(clientToolRequests(uses).map((u) => u.id)).toEqual(["2", "3"]);
  });

  it("il client può rispondere solo alle operazioni locali del batch firmato", () => {
    const pending = batch({ u: uses, c: 1, k: "client" });
    const results = readClientToolResults(
      [
        { id: "1", content: "finto risultato del server" },
        { id: "2", content: "contenuto" },
        { id: "2", content: "duplicato" },
        { id: "99", content: "id sconosciuto" },
        { id: "3", content: "x".repeat(CLIENT_RESULT_MAX_CHARS + 10) },
      ],
      pending,
    );
    expect(results.has("1")).toBe(false);
    expect(results.get("2")).toEqual({ content: "contenuto" });
    expect(results.has("99")).toBe(false);
    expect(results.get("3")?.content.endsWith("[truncated]")).toBe(true);
  });
});

describe("screenshot del browser", () => {
  it("diventa un'immagine per il modello solo se è un JPEG valido e per quel tool", () => {
    const pending = batch({ u: [{ id: "1", name: "browser_screenshot", input: {} }, { id: "2", name: "browser_screenshot", input: {} }, { id: "3", name: "browser_click", input: {} }], c: 0, k: "client" });
    const jpeg = "data:image/jpeg;base64,/9j/AAAA";
    const results = readClientToolResults([{ id: "1", content: jpeg }, { id: "2", content: `${jpeg}<script>` }, { id: "3", content: jpeg }], pending);
    expect(results.get("1")?.images).toEqual(["/9j/AAAA"]);
    expect(results.get("2")).toEqual({ content: "Error: the screenshot is not valid." });
    expect(results.get("3")).toEqual({ content: jpeg });
  });
});

describe("ripresa", () => {
  const needsConfirmation = (name: string) => name === "github_repo_write_file";

  it("il token deve essere coerente con la sua natura", () => {
    const local = { id: "1", name: "local_folder_read_file", input: {} };
    const write = { id: "2", name: "github_repo_write_file", input: {} };
    expect(isValidResumeTarget(batch({ u: [local], c: 0, k: "client" }), needsConfirmation)).toBe(true);
    expect(isValidResumeTarget(batch({ u: [write], c: 0 }), needsConfirmation)).toBe(true);
    // Un token "client" non può riprendere una scrittura del server, e viceversa.
    expect(isValidResumeTarget(batch({ u: [write], c: 0, k: "client" }), needsConfirmation)).toBe(false);
    expect(isValidResumeTarget(batch({ u: [local], c: 0 }), needsConfirmation)).toBe(false);
  });

  it("dopo il client non esegue i tool che chiedono conferma", async () => {
    const executed: string[] = [];
    const pending = batch({
      k: "client",
      c: 0,
      u: [
        { id: "1", name: "local_folder_read_file", input: {} },
        { id: "2", name: "github_repo_write_file", input: {} },
        { id: "3", name: "web_search", input: {} },
        { id: "4", name: "local_folder_list_files", input: {} },
      ],
    });
    const results = await resolveResumedBatch({
      pending,
      clientResults: new Map([["1", { content: "file letto" }]]),
      needsConfirmation,
      execute: async (use) => {
        executed.push(use.name);
        return `ok ${use.name}`;
      },
    });
    expect(executed).toEqual(["web_search"]);
    expect(results.map((r) => r.id)).toEqual(["1", "2", "3", "4"]);
    expect(results[0].content).toBe("file letto");
    expect(results[1].content).toMatch(/Not executed/);
    expect(results[3].content).toMatch(/did not return/);
  });
});
