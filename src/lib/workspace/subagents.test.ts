import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  APPROVAL_WINDOW_MS,
  SUBAGENTS_STORAGE_KEY,
  clearAllSubagents,
  decideSubagentApproval,
  getSubagents,
  messageSubagent,
  onDesktopApproval,
  removeConversationSubagents,
  resetSubagentsForTests,
  spawnSubagent,
  stopConversationSubagents,
  stopSubagent,
  waitSubagents,
  type SubagentEnv,
} from "./subagents";
import { SUBAGENT_MAX_PER_TURN, SUBAGENT_MAX_RUNNING } from "@/lib/agents/subagent-limits";
import type { DesktopTerminalBridge } from "@/types/desktop";

/** Risposta SSE come quella di /api/chat. */
function sse(...events: object[]): Response {
  const body = events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("");
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}
const done = { type: "done" };
const meter = (input: number, output: number, steps: number, limit: string | null = null) => ({
  type: "subagent_meter",
  input,
  output,
  steps,
  limit,
});
const never = () => new Promise<Response>(() => {});

let bodies: Array<Record<string, unknown>>;
let urls: string[];
let replies: Array<() => Response | Promise<Response>>;
let stored: Map<string, string>;

beforeEach(() => {
  stored = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
    removeItem: (key: string) => void stored.delete(key),
  });
  resetSubagentsForTests();
  bodies = [];
  urls = [];
  replies = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      urls.push(url);
      bodies.push(JSON.parse(String(init.body)));
      const next = replies.shift();
      if (!next) throw new Error("no reply scripted");
      return next();
    }),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const terminal = { run: vi.fn(async () => "Exit code: 0\nok") } as unknown as DesktopTerminalBridge;
const env: SubagentEnv = {
  url: "/api/chat",
  baseBody: { terminal: true, subagents: true, askUser: true, surface: "chat" },
  tools: { terminal },
  conversationId: "conv1",
  turnId: "turn1",
};
const scope = { conversationId: "conv1", turnId: "turn1" };

describe("subagenti", () => {
  it("esegue i tool del client come subagente e restituisce il report all'agente principale", async () => {
    replies.push(
      () =>
        sse(
          { type: "text", content: "Controllo." },
          meter(100, 20, 1),
          { type: "client_tool", token: "tok1", uses: [{ id: "u1", name: "terminal_exec", input: { command: "ls" } }] },
          { type: "awaiting_client_tool" },
        ),
      () => sse({ type: "text", content: "## Risultato\nTutto ok" }, meter(260, 40, 1), done),
    );
    const started = spawnSubagent({ title: "Verifica test", task_prompt: "Verifica i test", tools_allowed: ["terminal"] }, env);
    expect(started).toMatch(/Started sub-agent sa1/);

    const report = await waitSubagents({ ids: ["sa1"], timeout_seconds: 5 }, scope);
    expect(report).toContain("Status: completed");
    expect(report).toContain("Tutto ok");
    expect(terminal.run).toHaveBeenCalledWith("terminal_exec", { command: "ls" }, "sa1", null);

    // Prima richiesta: subagente, niente spawn annidato né domande, gruppi di tool ristretti.
    expect(bodies[0]).toMatchObject({ subagent: true, toolsAllowed: ["terminal"], messages: [{ role: "user", content: "Verifica i test" }] });
    expect(bodies[0].subagents).toBeUndefined();
    expect(bodies[0].askUser).toBeUndefined();
    // Ripresa con il token firmato e i risultati del desktop.
    expect(bodies[1]).toMatchObject({ approval: { token: "tok1" }, clientToolResults: [{ id: "u1", content: "Exit code: 0\nok" }] });
    // Token e passi sono i totali contati dal server, non la somma dei giri.
    expect(getSubagents()[0]).toMatchObject({
      status: "completed",
      title: "Verifica test",
      number: 1,
      conversationId: "conv1",
      tokens: 300,
      steps: 1,
    });
  });

  it("un agente del catalogo delega a copie di sé sulla sua stessa route", async () => {
    replies.push(() => sse({ type: "text", content: "Fatto" }, done));
    const agentEnv: SubagentEnv = {
      ...env,
      url: "/api/agent/run",
      baseBody: { agentId: "scout", subagents: true, askUser: true },
      agentName: "Scout",
    };
    spawnSubagent({ task_prompt: "Cerca i concorrenti" }, agentEnv);
    await waitSubagents({ timeout_seconds: 5 }, scope);
    expect(urls[0]).toBe("/api/agent/run");
    expect(bodies[0]).toMatchObject({ agentId: "scout", subagent: true });
    expect(bodies[0].subagents).toBeUndefined();
    expect(getSubagents()[0]).toMatchObject({ agentName: "Scout", report: "Fatto" });
  });

  it("si ferma su una conferma lato server finché l'utente non decide", async () => {
    replies.push(
      () => sse({ type: "tool_confirm", toolName: "github_repo_write_file", toolInput: { path: "a" }, token: "conf1" }, { type: "awaiting_confirmation" }),
      () => sse({ type: "text", content: "Scritto." }, done),
    );
    spawnSubagent({ task_prompt: "Scrivi il file" }, env);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("waiting_approval"));
    expect(getSubagents()[0].approval?.toolName).toBe("github_repo_write_file");
    // L'agente principale sa che serve l'utente.
    expect(await waitSubagents({ timeout_seconds: 0 }, scope)).toContain("Waiting for the user to approve github_repo_write_file");

    decideSubagentApproval("sa1", true);
    await waitSubagents({ timeout_seconds: 5 }, scope);
    expect(bodies[1]).toMatchObject({ approval: { token: "conf1" } });
    expect(getSubagents()[0].report).toBe("Scritto.");
  });

  it("un'azione rifiutata ferma il subagente e salda il consumo fatto prima della pausa", async () => {
    replies.push(
      () => sse(meter(500, 50, 1), { type: "tool_confirm", toolName: "gmail_send", toolInput: {}, token: "conf2" }, { type: "awaiting_confirmation" }),
      () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    spawnSubagent({ task_prompt: "Manda la mail" }, env);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("waiting_approval"));

    decideSubagentApproval("sa1", false);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("stopped"));
    expect(getSubagents()[0]).toMatchObject({ errorCode: "denied", approval: null });
    // Nessuna ripresa: l'azione non parte. Parte solo la registrazione del consumo.
    await vi.waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies[1]).toMatchObject({ subagent: true, settle: true, approval: { token: "conf2" } });
    expect(await waitSubagents({ timeout_seconds: 0 }, scope)).toContain("Do not retry that action");
  });

  it("un'approvazione senza risposta scade e l'azione non viene eseguita", async () => {
    vi.useFakeTimers();
    replies.push(
      () => sse({ type: "tool_confirm", toolName: "gmail_send", toolInput: {}, token: "conf3" }, { type: "awaiting_confirmation" }),
      () => new Response("{}", { status: 200 }),
    );
    spawnSubagent({ task_prompt: "Manda la mail" }, env);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("waiting_approval"));

    await vi.advanceTimersByTimeAsync(APPROVAL_WINDOW_MS + 10);
    await vi.waitFor(() => expect(getSubagents()[0].status).toBe("failed"));
    expect(getSubagents()[0].errorCode).toBe("approval_expired");
    expect(bodies.some((b) => b.approval && !b.settle)).toBe(false);
  });

  it("riprende la conversazione quando l'utente gli scrive dopo la fine", async () => {
    replies.push(
      () => sse({ type: "text", content: "Primo report" }, meter(100, 10, 2), done),
      () => sse({ type: "text", content: "Secondo" }, meter(50, 5, 1), done),
    );
    spawnSubagent({ task_prompt: "A" }, env);
    await waitSubagents({ timeout_seconds: 5 }, scope);
    messageSubagent("sa1", "Approfondisci");
    await waitSubagents({ timeout_seconds: 5 }, scope);
    expect(bodies[1].messages).toEqual([
      { role: "user", content: "A" },
      { role: "assistant", content: "Primo report" },
      { role: "user", content: "Approfondisci" },
    ]);
    // Il secondo turno si somma al primo.
    expect(getSubagents()[0]).toMatchObject({ report: "Secondo", tokens: 165, steps: 3 });
  });

  it("limita quanti lavorano insieme e quanti per messaggio, per conversazione", async () => {
    replies.push(...Array.from({ length: 20 }, () => never));
    for (let i = 0; i < SUBAGENT_MAX_RUNNING; i++) expect(spawnSubagent({ task_prompt: `t${i}` }, env)).toMatch(/Started/);
    expect(spawnSubagent({ task_prompt: "troppi" }, env)).toMatch(/already running/);
    // Un'altra conversazione ha il suo conteggio.
    expect(spawnSubagent({ task_prompt: "altrove" }, { ...env, conversationId: "conv2" })).toMatch(/Started/);

    // Liberando posti si arriva al tetto per messaggio.
    for (let i = SUBAGENT_MAX_RUNNING; i < SUBAGENT_MAX_PER_TURN; i++) {
      stopSubagent(getSubagents().find((s) => s.conversationId === "conv1" && s.status === "running")!.id);
      expect(spawnSubagent({ task_prompt: `t${i}` }, env)).toMatch(/Started/);
    }
    stopConversationSubagents("conv1");
    expect(spawnSubagent({ task_prompt: "oltre" }, env)).toMatch(/limit of 6 sub-agents for this request/);
    // Un nuovo messaggio dell'utente riparte da zero.
    expect(spawnSubagent({ task_prompt: "nuovo turno" }, { ...env, turnId: "turn2" })).toMatch(/Started/);
  });

  it("Stop del singolo, Stop della chat e approvazioni del desktop", async () => {
    replies.push(...Array.from({ length: 3 }, () => never));
    for (const t of ["a", "b", "c"]) spawnSubagent({ task_prompt: t }, env);

    onDesktopApproval({ agent: "sa2", pending: true });
    expect(getSubagents()[1].status).toBe("waiting_approval");
    onDesktopApproval({ agent: "sa2", pending: false });
    expect(getSubagents()[1].status).toBe("running");

    stopSubagent("sa1");
    expect(getSubagents()[0].status).toBe("stopped");
    expect(await waitSubagents({ ids: ["sa1"], timeout_seconds: 0 }, scope)).toContain("Stopped by the user");
    expect(await waitSubagents({ ids: ["sa2"], timeout_seconds: 0 }, scope)).toContain("Status: running");

    // Lo Stop della chat ferma tutti quelli della conversazione.
    stopConversationSubagents("conv1");
    expect(getSubagents().map((s) => s.status)).toEqual(["stopped", "stopped", "stopped"]);
  });

  it("l'attesa finisce quando l'agente principale viene fermato e dice se qualcuno lavora ancora", async () => {
    replies.push(never);
    spawnSubagent({ task_prompt: "lungo" }, env);
    let stopped = false;
    const waiting = waitSubagents({ timeout_seconds: 30 }, { ...scope, mainStopped: () => stopped });
    stopped = true;
    expect(await waiting).toContain("Status: running");

    vi.useFakeTimers();
    const timed = waitSubagents({ timeout_seconds: 2 }, scope);
    await vi.advanceTimersByTimeAsync(2_500);
    expect(await timed).toContain("still working: call subagent_wait again");
  });

  it("un errore del subagente non fa fallire l'attesa: arriva come esito", async () => {
    replies.push(() => sse({ type: "error", message: "boom" }));
    spawnSubagent({ task_prompt: "A" }, env);
    const report = await waitSubagents({ timeout_seconds: 5 }, scope);
    expect(report).toContain("Status: failed");
    expect(report).toContain("Error: boom");
    expect(getSubagents()[0].errorCode).toBe("failed");
  });

  it("un subagente che chiude senza testo risulta senza risultato", async () => {
    replies.push(() => sse(meter(10, 0, 8, "steps"), done));
    spawnSubagent({ task_prompt: "A" }, env);
    await waitSubagents({ timeout_seconds: 5 }, scope);
    expect(getSubagents()[0]).toMatchObject({ status: "failed", errorCode: "no_report", limitHit: "steps" });
  });

  it("dopo una ricarica chi lavorava risulta interrotto e chi aveva finito conserva il risultato", async () => {
    replies.push(() => sse({ type: "text", content: "Report salvato" }, meter(100, 10, 2), done), never);
    spawnSubagent({ task_prompt: "finito" }, env);
    await waitSubagents({ timeout_seconds: 5 }, scope);
    spawnSubagent({ task_prompt: "in corso" }, env);
    expect(stored.has(SUBAGENTS_STORAGE_KEY)).toBe(true);

    resetSubagentsForTests({ rehydrate: true });
    const [finished, running] = getSubagents();
    expect(finished).toMatchObject({ status: "completed", report: "Report salvato", tokens: 110, restored: true });
    expect(running).toMatchObject({ status: "interrupted", restored: true });
    expect(await waitSubagents({ ids: [running.id], timeout_seconds: 0 }, scope)).toContain("Interrupted: the page was reloaded");
    // Un subagente letto dal salvataggio non riparte.
    messageSubagent(running.id, "continua");
    expect(getSubagents()[1].status).toBe("interrupted");
    // Gli id nuovi non riusano quelli salvati.
    replies.push(never);
    expect(spawnSubagent({ task_prompt: "nuovo" }, { ...env, turnId: "turn2" })).toMatch(/Started sub-agent sa3/);
  });

  it("le chat Ghost non vengono salvate; eliminare la conversazione o cambiare account pulisce tutto", async () => {
    replies.push(never, never);
    spawnSubagent({ task_prompt: "segreto" }, { ...env, conversationId: "ghost", ephemeral: true });
    expect(stored.has(SUBAGENTS_STORAGE_KEY)).toBe(false);

    spawnSubagent({ task_prompt: "normale" }, env);
    expect(JSON.parse(stored.get(SUBAGENTS_STORAGE_KEY) ?? "[]")).toHaveLength(1);

    removeConversationSubagents("conv1");
    expect(getSubagents().map((s) => s.conversationId)).toEqual(["ghost"]);
    expect(stored.has(SUBAGENTS_STORAGE_KEY)).toBe(false);

    clearAllSubagents();
    expect(getSubagents()).toEqual([]);
  });

  it("senza task risponde con un errore", () => {
    expect(spawnSubagent({}, env)).toMatch(/task_prompt is required/);
    expect(getSubagents()).toEqual([]);
  });
});
