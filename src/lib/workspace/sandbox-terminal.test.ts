import { describe, expect, it } from "vitest";

import { MAX_LINE_CHARS, MAX_LINES, applySandboxEvent, parseUserCommand, type TerminalState } from "./sandbox-terminal";

const run = (id = "c1") =>
  ({ type: "sandbox_command", id, command: "ls", origin: "agent", status: "running" }) as const;

describe("applySandboxEvent", () => {
  it("crea il comando quando parte", () => {
    const s = applySandboxEvent({}, "conv", run(), 1000);
    expect(s.conv).toEqual([
      { id: "c1", command: "ls", origin: "agent", status: "running", exitCode: null, lines: [], partial: null, hidden: 0, startedAt: 1000 },
    ]);
  });

  it("spezza l'output in righe tenendo la riga parziale", () => {
    let s: TerminalState = applySandboxEvent({}, "conv", run(), 1);
    s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stdout", data: "ab" });
    s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stdout", data: "c\nd\n" });
    expect(s.conv[0].lines).toEqual([
      { stream: "stdout", text: "abc" },
      { stream: "stdout", text: "d" },
    ]);
    expect(s.conv[0].partial).toBeNull();
  });

  it("aggiorna stato ed exit code alla fine, chiudendo la riga parziale", () => {
    let s: TerminalState = applySandboxEvent({}, "conv", run(), 1);
    s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stderr", data: "boom" });
    s = applySandboxEvent(s, "conv", { ...run(), status: "failed", exitCode: 1 });
    expect(s.conv[0]).toMatchObject({ status: "failed", exitCode: 1, partial: null, lines: [{ stream: "stderr", text: "boom" }] });
  });

  it("tiene al massimo MAX_LINES righe e conta le nascoste", () => {
    let s: TerminalState = applySandboxEvent({}, "conv", run(), 1);
    const data = Array.from({ length: MAX_LINES + 500 }, (_, i) => `l${i}`).join("\n") + "\n";
    s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stdout", data });
    expect(MAX_LINES).toBe(2000);
    expect(s.conv[0].lines).toHaveLength(MAX_LINES);
    expect(s.conv[0].hidden).toBe(500);
    expect(s.conv[0].lines[0].text).toBe("l500");
  });

  it("taglia le righe lunghissime senza a capo (anche quella in corso)", () => {
    let s: TerminalState = applySandboxEvent({}, "conv", run(), 1);
    for (let i = 0; i < 50; i++) {
      s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stdout", data: "z".repeat(10_000) });
    }
    expect(MAX_LINE_CHARS).toBe(4000);
    expect(s.conv[0].partial?.text.length).toBeLessThanOrEqual(MAX_LINE_CHARS + 1);
    s = applySandboxEvent(s, "conv", { type: "sandbox_output", id: "c1", stream: "stdout", data: "\n" + "y".repeat(9000) + "\n" });
    expect(s.conv[0].lines.every((l) => l.text.length <= MAX_LINE_CHARS + 1)).toBe(true);
    expect(s.conv[0].lines[0].text.endsWith("…")).toBe(true);
  });

  it("tiene separate le conversazioni", () => {
    let s: TerminalState = applySandboxEvent({}, "a", run("x"), 1);
    s = applySandboxEvent(s, "b", run("y"), 1);
    expect(s.a.map((c) => c.id)).toEqual(["x"]);
    expect(s.b.map((c) => c.id)).toEqual(["y"]);
  });
});

describe("parseUserCommand", () => {
  it("una & finale lancia il comando in background", () => {
    expect(parseUserCommand("npm run dev &")).toEqual({ command: "npm run dev", background: true });
    expect(parseUserCommand("  python3 -m http.server 8000&  ")).toEqual({ command: "python3 -m http.server 8000", background: true });
  });

  it("&& e comandi normali restano in primo piano", () => {
    expect(parseUserCommand("npm i && npm test")).toEqual({ command: "npm i && npm test", background: false });
    expect(parseUserCommand("ls -la")).toEqual({ command: "ls -la", background: false });
    expect(parseUserCommand("echo a &&")).toEqual({ command: "echo a &&", background: false });
    expect(parseUserCommand("&")).toEqual({ command: "&", background: false });
  });
});