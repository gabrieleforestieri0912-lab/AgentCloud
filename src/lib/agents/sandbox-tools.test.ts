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
import { MODEL_READ_CHARS, SANDBOX_TOOL_DEFINITIONS, executeSandboxTool, fileSliceForModel, isSandboxTool } from "./sandbox-tools";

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

describe("fileSliceForModel", () => {
  const file = Array.from({ length: 1000 }, (_, i) => `line ${i + 1}`).join("\n") + "\n";

  it("manda all'AI le prime 400 righe numerate e dice come continuare", () => {
    const out = fileSliceForModel("a.txt", file, {});
    expect(out.startsWith("1\tline 1\n2\tline 2")).toBe(true);
    expect(out).toContain("400\tline 400");
    expect(out).not.toContain("401\tline 401");
    expect(out).toContain("lines 1-400 of 1000; continue with offset 401");
  });

  it("legge da un punto preciso e si ferma alla fine del file", () => {
    const out = fileSliceForModel("a.txt", file, { offset: 990, limit: 50 });
    expect(out.split("\n")[0]).toBe("990\tline 990");
    expect(out.trim().endsWith("1000\tline 1000")).toBe(true);
    expect(fileSliceForModel("a.txt", file, { offset: 2000 })).toContain("past the end");
  });

  it("non supera il tetto di caratteri anche con righe lunghe", () => {
    const wide = Array.from({ length: 100 }, () => "x".repeat(1000)).join("\n");
    const out = fileSliceForModel("wide.txt", wide, {});
    expect(out.length).toBeLessThan(MODEL_READ_CHARS + 200);
    expect(out).toContain("continue with offset");
  });

  it("segnala un file oltre i 200 KB e un file vuoto", () => {
    expect(fileSliceForModel("big.txt", "a\nb\n", { truncatedAtSource: true })).toContain("larger than 200 KB");
    expect(fileSliceForModel("empty.txt", "", {})).toBe("empty.txt is empty.");
  });
});