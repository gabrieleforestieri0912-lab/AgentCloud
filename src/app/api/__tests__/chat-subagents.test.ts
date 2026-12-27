import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMChatParams, LLMResponse } from "@/lib/llm";
import { SUBAGENT_MAX_STEPS, SUBAGENT_TOKEN_BUDGET } from "@/lib/agents/subagent-limits";

/**
 * Subagenti della chat generica (/api/chat): chi può delegare, cosa riceve un
 * subagente, i limiti di passi e crediti (anche attraverso una pausa), le
 * approvazioni e il conteggio del consumo.
 *
 * Il modello è finto e scriptato: niente rete, niente DB.
 */

const calls: LLMChatParams[] = [];
let script: LLMResponse[] = [];
let sessionUser: { id: string } | null = { id: "user-1" };
const recordUsage = vi.fn<(row: Record<string, unknown>) => Promise<void>>(async () => {});
const executeTool = vi.fn<(name: string, input: unknown) => Promise<string>>(async () => "tool result");

vi.mock("@/lib/llm", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/llm")>();
  return {
    ...actual,
    getLLMProvider: () => ({
      chat: async (req: LLMChatParams, onDelta?: (delta: string) => void) => {
        calls.push(JSON.parse(JSON.stringify(req)));
        const next = script.shift();
        if (!next) throw new Error("script finito");
        if (next.text) onDelta?.(next.text);
        return next;
      },
    }),
  };
});
vi.mock("@/lib/supabase/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase/server")>()),
  getSessionUser: async () => sessionUser,
}));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/agents/platform-context", () => ({ buildPlatformSystemPrompt: async () => "SYSTEM" }));
vi.mock("@/lib/billing/free-usage", () => ({
  checkFreeUsage: async () => ({ allowed: true }),
  consumeFreeUsage: async () => {},
  freeUsageDeniedBody: () => ({}),
}));
vi.mock("@/lib/billing/token-pool", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing/token-pool")>()),
  getPrimaryTokenPool: async () => null,
}));
vi.mock("@/lib/sandbox/subscription", () => ({ hasActiveSubscription: async () => true, hasProPlan: async () => true }));
vi.mock("@/lib/rate-limit", () => ({
  RATE_LIMIT_WINDOWS: { MINUTE_MS: 60_000 },
  rateLimit: async () => ({ allowed: true, retryAfterSeconds: 0 }),
}));
vi.mock("@/lib/audit", () => ({ logAudit: () => {} }));
vi.mock("@/lib/user-preferences", () => ({ readPreferences: async () => ({}) }));
vi.mock("@/lib/mcp/tools", () => ({ loadMcpToolsForTenant: async () => null, toLlmTools: () => [], mcpAppName: () => undefined }));
vi.mock("@/lib/agents/tools", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/agents/tools")>()),
  executeTool: (name: string, input: unknown) => executeTool(name, input),
}));
vi.mock("@/lib/billing/usage-tracking", () => ({
  assertPrimaryPoolAllowed: async () => ({ allowed: true }),
  recordUsage: (row: Record<string, unknown>) => recordUsage(row),
}));

const usage = { inputTokens: 1, outputTokens: 1 };
const REPO = { owner: "acme", repo: "shop" };
const toolUse = (id: string, name: string, input: Record<string, unknown> = {}, u = usage) =>
  ({ text: "", stopReason: "tool_use", toolUses: [{ id, name, input }], usage: u }) as LLMResponse;
const answer = (text: string, u = usage) => ({ text, stopReason: "end_turn", toolUses: [], usage: u }) as LLMResponse;

let POST: typeof import("../chat/route").POST;
beforeAll(async () => {
  ({ POST } = await import("../chat/route"));
}, 60_000);

async function post(body: Record<string, unknown>) {
  const res = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
  const text = await res.text();
  const events = text
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)) as Record<string, unknown>);
  return { status: res.status, events, text };
}

const task = [{ role: "user", content: "Controlla i prezzi dei concorrenti" }];
const lastMeter = (events: Array<Record<string, unknown>>) => events.filter((e) => e.type === "subagent_meter").at(-1);

beforeEach(() => {
  calls.length = 0;
  script = [];
  sessionUser = { id: "user-1" };
  recordUsage.mockClear();
  executeTool.mockClear();
});

describe("/api/chat: delega ai subagenti", () => {
  it("l'agente principale con un account riceve lo strumento di delega e la run si ferma per eseguirlo nella pagina", async () => {
    script = [toolUse("s1", "spawn_subagent", { title: "Prezzi", task_prompt: "Cerca i prezzi" })];
    const { events } = await post({ messages: task, subagents: true });

    const names = calls[0].tools?.map((t) => t.name) ?? [];
    expect(names).toEqual(expect.arrayContaining(["spawn_subagent", "subagent_wait"]));
    expect(calls[0].system).toContain("[Sub-agents]");
    expect(calls[0].system).toContain(`${SUBAGENT_MAX_STEPS} tool steps`);
    const pause = events.find((e) => e.type === "client_tool");
    expect(pause?.uses).toEqual([{ id: "s1", name: "spawn_subagent", input: { title: "Prezzi", task_prompt: "Cerca i prezzi" } }]);
    // L'agente principale non ha contatore da subagente.
    expect(lastMeter(events)).toBeUndefined();
  });

  it("un subagente riceve solo i gruppi di tool ammessi, mai lo spawn né le domande all'utente", async () => {
    script = [answer("report")];
    const { events } = await post({
      messages: task,
      terminal: true,
      browser: true,
      subagents: true,
      askUser: true,
      subagent: true,
      toolsAllowed: ["terminal"],
    });
    expect(calls[0].tools?.map((t) => t.name)).toEqual(["terminal_exec", "terminal_read_output"]);
    expect(calls[0].system).toContain("[You are a sub-agent]");
    expect(calls[0].system).not.toContain("[Sub-agents]");
    expect(lastMeter(events)).toMatchObject({ input: 1, output: 1, steps: 0, limit: null });
    expect(events.find((e) => e.type === "done")?.usage).toEqual({ input: 1, output: 1 });
  });

  it("senza account non si può essere un subagente: nessuna chiamata al modello", async () => {
    sessionUser = null;
    script = [answer("report")];
    const { status } = await post({ messages: task, subagent: true });
    expect(status).toBe(401);
    expect(calls).toHaveLength(0);
    expect(recordUsage).not.toHaveBeenCalled();
  });
});

describe("/api/chat: limiti e crediti di un subagente", () => {
  it("al limite di passi non esegue altri strumenti, chiede il report e registra tutti i giri", async () => {
    script = [
      ...Array.from({ length: SUBAGENT_MAX_STEPS }, (_, i) => toolUse(`t${i}`, "scrape_page", { url: "https://example.com" })),
      toolUse("extra", "scrape_page", { url: "https://example.com/altro" }),
      answer("## Risultato\nTrovato quanto possibile"),
    ];
    const { events } = await post({ messages: task, subagent: true });

    // Otto giri eseguiti, il nono rifiutato.
    expect(executeTool).toHaveBeenCalledTimes(SUBAGENT_MAX_STEPS);
    const wrapUp = calls.at(-1)?.messages.at(-1)?.content as Array<{ id: string; content: string }>;
    expect(wrapUp).toEqual([{ id: "extra", content: expect.stringContaining("step limit") }]);
    expect(events.filter((e) => e.type === "tool_start")).toHaveLength(SUBAGENT_MAX_STEPS);
    expect(lastMeter(events)).toMatchObject({ steps: SUBAGENT_MAX_STEPS, limit: "steps" });
    expect(events.filter((e) => e.type === "error")).toEqual([]);

    // Una riga di consumo, con i token di tutti i giri (non solo dell'ultimo).
    const rounds = SUBAGENT_MAX_STEPS + 2;
    expect(recordUsage).toHaveBeenCalledTimes(1);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({ user_id: "user-1", tokens_input: rounds, tokens_output: rounds });
    expect(events.find((e) => e.type === "done")?.usage).toEqual({ input: rounds, output: rounds });
  });

  it("se insiste a chiedere strumenti oltre il limite la run si chiude comunque", async () => {
    script = [
      ...Array.from({ length: SUBAGENT_MAX_STEPS }, (_, i) => toolUse(`t${i}`, "scrape_page", { url: "https://example.com" })),
      toolUse("extra1", "scrape_page", { url: "https://example.com/a" }),
      toolUse("extra2", "scrape_page", { url: "https://example.com/b" }),
    ];
    const { events } = await post({ messages: task, subagent: true });
    expect(executeTool).toHaveBeenCalledTimes(SUBAGENT_MAX_STEPS);
    expect(script).toHaveLength(0);
    expect(events.some((e) => e.type === "done")).toBe(true);
    expect(recordUsage).toHaveBeenCalledTimes(1);
  });

  it("il limite di crediti vale attraverso una pausa: il consumo viaggia nel token firmato", async () => {
    const big = { inputTokens: SUBAGENT_TOKEN_BUDGET - 100, outputTokens: 50 };
    script = [toolUse("c1", "terminal_exec", { command: "ls" }, big)];
    const first = await post({ messages: task, subagent: true, terminal: true });
    const pause = first.events.find((e) => e.type === "client_tool");
    expect(pause).toBeTruthy();
    // In pausa non si registra nulla: lo fa la ripresa, con il totale.
    expect(recordUsage).not.toHaveBeenCalled();

    script = [
      toolUse("c2", "terminal_exec", { command: "cat a" }, { inputTokens: 60, outputTokens: 10 }),
      answer("## Risultato\nParziale"),
    ];
    const second = await post({
      messages: task,
      subagent: true,
      terminal: true,
      approval: { token: pause?.token },
      clientToolResults: [{ id: "c1", content: "a.txt" }],
    });

    // Il secondo strumento non parte: il budget è finito contando anche prima della pausa.
    expect(second.events.some((e) => e.type === "client_tool")).toBe(false);
    expect(lastMeter(second.events)).toMatchObject({ limit: "credits", steps: 1 });
    const wrapUp = calls.at(-1)?.messages.at(-1)?.content as Array<{ id: string; content: string }>;
    expect(wrapUp[0].content).toContain("credit budget");
    expect(recordUsage).toHaveBeenCalledTimes(1);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({
      tokens_input: SUBAGENT_TOKEN_BUDGET - 100 + 60 + 1,
      tokens_output: 50 + 10 + 1,
    });
  });

  it("un token manomesso non riprende la run", async () => {
    script = [toolUse("c1", "terminal_exec", { command: "ls" })];
    const first = await post({ messages: task, subagent: true, terminal: true });
    const token = String(first.events.find((e) => e.type === "client_tool")?.token);
    const [payload, signature] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ ...JSON.parse(Buffer.from(payload, "base64url").toString("utf8")), x: { i: 0, o: 0, s: 0 } }),
    ).toString("base64url");

    script = [answer("non deve arrivare")];
    const second = await post({ messages: task, subagent: true, terminal: true, approval: { token: `${forged}.${signature}` } });
    expect(second.events.find((e) => e.type === "error")).toMatchObject({ code: "approval_invalid" });
    expect(calls).toHaveLength(1);
  });
});

describe("/api/chat: approvazioni di un subagente", () => {
  it("un'azione che chiede conferma la chiede anche da un subagente e non viene eseguita", async () => {
    script = [toolUse("w1", "github_repo_write_file", { path: "README.md", content: "ciao" }, { inputTokens: 400, outputTokens: 40 })];
    const first = await post({ messages: task, subagent: true, githubRepo: REPO });
    const confirm = first.events.find((e) => e.type === "tool_confirm");
    expect(confirm).toMatchObject({ toolName: "github_repo_write_file" });
    expect(first.events.some((e) => e.type === "awaiting_confirmation")).toBe(true);
    expect(executeTool).not.toHaveBeenCalled();
    expect(recordUsage).not.toHaveBeenCalled();

    // Approvata: l'azione parte e il compito continua, con il consumo sommato.
    script = [answer("## Risultato\nFile scritto")];
    const second = await post({ messages: task, subagent: true, githubRepo: REPO, approval: { token: confirm?.token } });
    expect(executeTool).toHaveBeenCalledTimes(1);
    expect(executeTool.mock.calls[0][0]).toBe("github_repo_write_file");
    expect(second.events.filter((e) => e.type === "error")).toEqual([]);
    expect(recordUsage).toHaveBeenCalledTimes(1);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({ tokens_input: 401, tokens_output: 41 });
  });

  it("rifiutata o scaduta: il consumo fatto prima della pausa viene registrato, l'azione no", async () => {
    script = [toolUse("w1", "github_repo_write_file", { path: "README.md", content: "ciao" }, { inputTokens: 400, outputTokens: 40 })];
    const first = await post({ messages: task, subagent: true, githubRepo: REPO });
    const token = first.events.find((e) => e.type === "tool_confirm")?.token;

    const settled = await post({ messages: [], subagent: true, settle: true, approval: { token } });
    expect(settled.status).toBe(200);
    expect(JSON.parse(settled.text)).toEqual({ ok: true });
    expect(executeTool).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
    expect(recordUsage).toHaveBeenCalledTimes(1);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({ user_id: "user-1", tokens_input: 400, tokens_output: 40 });
  });

  it("il saldo ignora i token di un altro utente o non firmati", async () => {
    script = [toolUse("w1", "github_repo_write_file", { path: "README.md", content: "ciao" })];
    const first = await post({ messages: task, subagent: true, githubRepo: REPO });
    const token = String(first.events.find((e) => e.type === "tool_confirm")?.token);

    sessionUser = { id: "user-2" };
    await post({ messages: [], subagent: true, settle: true, approval: { token } });
    await post({ messages: [], subagent: true, settle: true, approval: { token: "falso.token" } });
    expect(recordUsage).not.toHaveBeenCalled();
  });
});
