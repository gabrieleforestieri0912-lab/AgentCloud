import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/sandbox/runtime", async () => {
  class SandboxBusyError extends Error {}
  class SandboxLimitError extends Error {
    retryAfterSeconds = 60;
  }
  return {
    SandboxBusyError,
    SandboxLimitError,
    MODEL_TAIL_CHARS: 8000,
    runCommand: vi.fn(async (_sb: unknown, command: string) => ({ id: "cmd_9", exitCode: 0, status: "done", tail: `out of ${command}` })),
    readCommandOutput: vi.fn(async () => "log"),
    writeTextFile: vi.fn(async () => {}),
    readTextFile: vi.fn(async () => ({ content: "x", truncated: false, binary: false })),
    listFiles: vi.fn(async () => [{ name: "a.py", path: "a.py", dir: false, size: 3 }]),
  };
});

import { SandboxBusyError } from "@/lib/sandbox/runtime";
import { SANDBOX_TOOL_DEFINITIONS, executeSandboxTool, isSandboxTool } from "./sandbox-tools";

const ctx = () => ({ open: vi.fn(async () => ({}) as never), emit: vi.fn() });

describe("sandbox tools", () => {
  it("definisce i cinque strumenti", () => {
    expect(Object.keys(SANDBOX_TOOL_DEFINITIONS).sort()).toEqual([
      "sandbox_exec",
      "sandbox_list_files",
      "sandbox_read_file",
      "sandbox_read_output",
      "sandbox_write_file",
    ]);
    expect(isSandboxTool("sandbox_exec")).toBe(true);
    expect(isSandboxTool("terminal_exec")).toBe(false);
  });

  it("sandbox_exec restituisce id, exit code e output", async () => {
    const result = await executeSandboxTool("sandbox_exec", { command: "ls" }, ctx());
    expect(result).toContain("cmd_9");
    expect(result).toContain("exit code 0");
    expect(result).toContain("out of ls");
  });

  it("sandbox_exec senza comando è un errore leggibile", async () => {
    const result = await executeSandboxTool("sandbox_exec", {}, ctx());
    expect(result).toMatch(/^Error:/);
  });

  it("un percorso fuori dal workspace viene rifiutato", async () => {
    const result = await executeSandboxTool("sandbox_write_file", { path: "../x", content: "a" }, ctx());
    expect(result).toMatch(/^Error:.*workspace/);
  });

  it("sandbox occupata diventa un messaggio per il modello", async () => {
    const c = ctx();
    c.open.mockRejectedValueOnce(new SandboxBusyError("full"));
    const result = await executeSandboxTool("sandbox_exec", { command: "ls" }, c);
    expect(result).toMatch(/busy/i);
  });
});
