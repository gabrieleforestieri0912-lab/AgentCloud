import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  decideSubagentApproval,
  getSubagents,
  messageSubagent,
  onDesktopApproval,
  resetSubagentsForTests,
  spawnSubagent,
  stopSubagent,
  waitSubagents,
  type SubagentEnv,
} from "./subagents";
import type { DesktopTerminalBridge } from "@/types/desktop";

/** Risposta SSE come quella di /api/chat. */
function sse(...events: object[]): Response {
  const body = events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("");
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}
const done = { type: "done", usage: { input: 10, output: 5 } };

let bodies: Array<Record<string, unknown>>;
let replies: Array<() => Response | Promise<Response>>;

beforeEach(() => {
  resetSubagentsForTests();
  bodies = [];
  replies = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      const next = replies.shift();
      if (!next) throw new Error("no reply scripted");
      return next();
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const terminal = { run: vi.fn(async () => "Exit code: 0\nok") } as unknown as DesktopTerminalBridge;
const env: SubagentEnv = {
  url: "/api/chat",
  baseBody: { terminal: true, subagents: true, surface: "chat" },
  tools: { terminal },
};

describe("sotto-agenti", () => {
  it("esegue i tool del client come sotto-agente e restituisce il report", async () => {
    replies.push(
      () => sse({ type: "text", content: "Controllo." }, { type: "client_tool", token: "tok1", uses: [{ id: "u1", name: "terminal_exec", input: { command: "ls" } }] }, { type: "awaiting_client_tool" }),
      () => sse({ type: "text", content: "## Risultato\nTutto ok" }, done),
    );
    const started = spawnSubagent({ task_prompt: "Verifica i test", tools_allowed: ["terminal"] }, env);
    expect(started).toMatch(/Started sub-agent sa1/);

    const report = await waitSubagents({ ids: ["sa1"], timeout_seconds: 5 });
    expect(report).toContain("Status: completed");
    expect(report).toContain("Tutto ok");
    expect(terminal.run).toHaveBeenCalledWith("terminal_exec", { command: "ls" }, "sa1", null);

    // Prima richiesta: sotto-agente, niente spawn annidato, gruppi di tool ristretti.
    expect(bodies[0]).toMatchObject({ subagent: true, toolsAllowed: ["terminal"], messages: [{ role: "user", content: "Verifica i test" }] });
    expect(bodies[0].subagents).toBeUndefined();
    // Ripresa con il token firmato e i risultati del desktop.
    expect(bodies[1]).toMatchObject({ approval: { token: "tok1" }, clientToolResults: [{ id: "u1", content: "Exit code: 0\nok" }] });
    expect(getSubagents()[0]).toMatchObject({ status: "completed", tokens: 15 });
  });

  it("si ferma su una conferma lato server finché l'utente non decide", async () => {
    replies.push(
      () => sse({ type: "tool_confirm", toolName: "github_repo_write_file", toolInput: { path: "a" }, token: "conf1" }, { type: "awaiting_confirmation" }),
      () => sse({ type: "text", content: "Scritto." }, done),
    );
    spawnSubagent({ task_prompt: "Scrivi il file" }, env);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("waiting_approval"));
    expect(getSubagents()[0].approval?.toolName).toBe("github_repo_write_file");

    decideSubagentApproval("sa1", true);
    await waitSubagents({ timeout_seconds: 5 });
    expect(bodies[1]).toMatchObject({ approval: { token: "conf1" } });
    expect(getSubagents()[0].report).toBe("Scritto.");
  });

  it("riprende la conversazione quando l'utente gli scrive dopo la fine", async () => {
    replies.push(() => sse({ type: "text", content: "Primo report" }, done), () => sse({ type: "text", content: "Secondo" }, done));
    spawnSubagent({ task_prompt: "A" }, env);
    await waitSubagents({ timeout_seconds: 5 });
    messageSubagent("sa1", "Approfondisci");
    await waitSubagents({ timeout_seconds: 5 });
    expect(bodies[1].messages).toEqual([
      { role: "user", content: "A" },
      { role: "assistant", content: "Primo report" },
      { role: "user", content: "Approfondisci" },
    ]);
    expect(getSubagents()[0].report).toBe("Secondo");
  });

  it("Stop, limite di sotto-agenti attivi e approvazioni del desktop", async () => {
    replies.push(...Array.from({ length: 3 }, () => () => new Promise<Response>(() => {})));
    for (const t of ["a", "b", "c"]) spawnSubagent({ task_prompt: t }, env);
    expect(spawnSubagent({ task_prompt: "d" }, env)).toMatch(/already running/);

    onDesktopApproval({ agent: "sa2", pending: true });
    expect(getSubagents()[1].status).toBe("waiting_approval");
    onDesktopApproval({ agent: "sa2", pending: false });
    expect(getSubagents()[1].status).toBe("running");

    stopSubagent("sa1");
    expect(getSubagents()[0].status).toBe("stopped");
    expect(await waitSubagents({ ids: ["sa1"], timeout_seconds: 0 })).toContain("Stopped by the user");
    expect(await waitSubagents({ ids: ["sa2"], timeout_seconds: 0 })).toContain("Status: running");
  });

  it("senza task risponde con un errore", () => {
    expect(spawnSubagent({}, env)).toMatch(/task_prompt is required/);
  });
});
