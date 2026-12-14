import { describe, expect, it, vi } from "vitest";
import { localFolderPayload, parseClientToolEvent, runClientTools } from "./local-folders";
import { getArtifacts, resetArtifactsForTests } from "./workspace/artifacts";
import type { DesktopBrowserBridge, DesktopFoldersBridge, DesktopTerminalBridge } from "@/types/desktop";

describe("parseClientToolEvent", () => {
  it("tiene solo le operazioni sulla cartella", () => {
    expect(
      parseClientToolEvent({
        type: "client_tool",
        token: "t.sig",
        uses: [
          { id: "1", name: "local_folder_read_file", input: { path: "a.ts" } },
          { id: "2", name: "web_search", input: {} },
          { id: 3, name: "local_folder_list_files" },
        ],
      }),
    ).toEqual({ token: "t.sig", uses: [{ id: "1", name: "local_folder_read_file", input: { path: "a.ts" } }] });
  });

  it("ignora eventi di altro tipo o senza token", () => {
    expect(parseClientToolEvent({ type: "tool_confirm", token: "x", uses: [] })).toBeNull();
    expect(parseClientToolEvent({ type: "client_tool", uses: [] })).toBeNull();
    expect(parseClientToolEvent(null)).toBeNull();
  });
});

describe("runClientTools", () => {
  const folder = { id: "abc123def", name: "shop", branch: "main" };

  it("esegue in ordine e trasforma gli errori in risultati", async () => {
    const run = vi.fn(async (_id: string, tool: string) => {
      if (tool === "local_folder_write_file") throw new Error("boom");
      return `ok ${tool}`;
    });
    const bridge = { run, list: vi.fn(), pick: vi.fn(), remove: vi.fn() } as unknown as DesktopFoldersBridge;
    const results = await runClientTools(
      [
        { id: "1", name: "local_folder_read_file", input: { path: "a" } },
        { id: "2", name: "local_folder_write_file", input: { path: "b", content: "x" } },
      ],
      { folders: bridge, folder },
    );
    expect(run).toHaveBeenCalledWith("abc123def", "local_folder_read_file", { path: "a" }, "main");
    expect(results).toEqual([
      { id: "1", content: "ok local_folder_read_file" },
      { id: "2", content: "Error: the desktop app could not run this operation." },
    ]);
  });

  it("senza cartella o senza ponte risponde comunque", async () => {
    const results = await runClientTools([{ id: "1", name: "local_folder_list_files", input: {} }], {});
    expect(results[0].content).toMatch(/No local folder/);
  });
});

describe("runClientTools con il browser", () => {
  it("manda i browser_ al browser e rispetta lo Stop", async () => {
    const run = vi.fn(async () => "Page: Example");
    const browser = { run } as unknown as DesktopBrowserBridge;
    let stop = false;
    const results = await runClientTools(
      [
        { id: "1", name: "browser_navigate", input: { url: "example.com" } },
        { id: "2", name: "browser_click", input: { element_id: 3 } },
      ],
      {
        browser,
        agent: "sa1",
        shouldStop: () => {
          const now = stop;
          stop = true;
          return now;
        },
      },
    );
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith("browser_navigate", { url: "example.com" }, "sa1");
    expect(results.map((r) => r.content)).toEqual(["Page: Example", "Stopped by the user before this step."]);
  });

  it("senza browser risponde al modello invece di bloccarsi", async () => {
    const results = await runClientTools([{ id: "1", name: "browser_extract_content", input: {} }], {});
    expect(results[0].content).toMatch(/not available/);
  });
});

describe("runClientTools con terminale e sotto-agenti", () => {
  it("passa agente e cartella al terminale, e i sotto-agenti all'orchestratore", async () => {
    const terminal = { run: vi.fn(async () => "Exit code: 0") } as unknown as DesktopTerminalBridge;
    const subagents = vi.fn(async () => "Started sub-agent sa1");
    const results = await runClientTools(
      [
        { id: "1", name: "terminal_exec", input: { command: "ls" } },
        { id: "2", name: "spawn_subagent", input: { task_prompt: "x" } },
      ],
      { terminal, subagents, folder: { id: "f1", name: "shop", branch: null }, agent: "main" },
    );
    expect(terminal.run).toHaveBeenCalledWith("terminal_exec", { command: "ls" }, "main", "f1");
    expect(subagents).toHaveBeenCalledWith("spawn_subagent", { task_prompt: "x" });
    expect(results.map((r) => r.content)).toEqual(["Exit code: 0", "Started sub-agent sa1"]);
  });

  it("accetta gli eventi client_tool dei nuovi tool", () => {
    expect(
      parseClientToolEvent({ type: "client_tool", token: "t", uses: [{ id: "1", name: "terminal_exec", input: {} }, { id: "2", name: "subagent_wait" }] })?.uses.map((u) => u.name),
    ).toEqual(["terminal_exec", "subagent_wait"]);
  });
});

describe("localFolderPayload", () => {
  it("manda id, nome e branch (solo se c'è)", () => {
    expect(localFolderPayload(null)).toBeUndefined();
    expect(localFolderPayload({ id: "abc123def", name: "shop", branch: null })).toEqual({ id: "abc123def", name: "shop" });
  });
});

describe("runClientTools: MCP locale e artefatti", () => {
  it("manda i tool mcpl__ al desktop e registra i file scritti come artefatti versionati", async () => {
    resetArtifactsForTests();
    const mcp = { run: vi.fn(async () => "rows: 3") };
    const run = vi.fn(async (_id: string, tool: string, input: Record<string, unknown>) =>
      tool === "local_folder_read_file" ? "const a = 2;\n" : `File updated: ${String(input.path)} (12 bytes) in the sandbox copy (the user applies it to the folder).`,
    );
    const folders = { run } as unknown as DesktopFoldersBridge;
    const folder = { id: "f1", name: "app", branch: null };
    const results = await runClientTools(
      [
        { id: "1", name: "mcpl__db_ab12__query", input: { sql: "select 1" } },
        { id: "2", name: "local_folder_write_file", input: { path: "src/a.ts", content: "const a = 1;\n" } },
        { id: "3", name: "local_folder_apply_diff", input: { path: "src/a.ts", edits: [] } },
      ],
      { folders, folder, mcp: mcp as never, agent: "sa2" },
    );
    expect(mcp.run).toHaveBeenCalledWith("mcpl__db_ab12__query", { sql: "select 1" }, "sa2", "f1");
    expect(results[0].content).toBe("rows: 3");
    const [artifact] = getArtifacts();
    expect(artifact).toMatchObject({ key: "file:f1:src/a.ts", path: "src/a.ts", sandbox: true });
    expect(artifact.versions.map((v) => [v.version, v.content, v.agent])).toEqual([
      [1, "const a = 1;\n", "sa2"],
      [2, "const a = 2;\n", "sa2"],
    ]);
  });

  it("senza desktop i tool MCP locali rispondono al modello", async () => {
    const [r] = await runClientTools([{ id: "1", name: "mcpl__x__y", input: {} }], {});
    expect(r.content).toMatch(/only available in the desktop app/);
  });
});
