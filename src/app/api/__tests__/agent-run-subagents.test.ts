import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMChatParams, LLMResponse } from "@/lib/llm";
import { SUBAGENT_MAX_STEPS } from "@/lib/agents/subagent-limits";

/**
 * Subagenti di un agente del catalogo (/api/agent/run): l'agente principale
 * delega a copie di sé, che hanno gli stessi strumenti, gli stessi controlli
 * di abbonamento, le stesse approvazioni e limiti propri.
 *
 * Il modello è finto e scriptato: niente rete, niente DB.
 */

const AGENT = "email-manager";
const calls: LLMChatParams[] = [];
let script: LLMResponse[] = [];
let sessionUser: { id: string } | null = { id: "user-1" };
let runCheck: Record<string, unknown> = { allowed: true, overage: false };
const recordUsage = vi.fn<(row: Record<string, unknown>) => Promise<void>>(async () => {});
const executeTool = vi.fn<(name: string, input: unknown) => Promise<string>>(async () => "tool result");
const ingestMemory = vi.fn<(options: unknown) => Promise<void>>(async () => {});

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
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: async () => false }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/billing/usage-tracking", () => ({
  assertRunAllowed: async () => runCheck,
  recordUsageAndReportOverage: (row: Record<string, unknown>) => recordUsage(row),
}));
vi.mock("@/lib/billing/free-usage", () => ({
  checkFreeUsage: async () => ({ allowed: true }),
  freeUsageDeniedBody: () => ({}),
}));
vi.mock("@/lib/billing/free-limit", () => ({ incrementAnonymousFreeCount: async () => {} }));
vi.mock("@/lib/rate-limit", () => ({
  RATE_LIMIT_WINDOWS: { MINUTE_MS: 60_000 },
  rateLimit: async () => ({ allowed: true, retryAfterSeconds: 0 }),
}));
vi.mock("@/lib/audit", () => ({ logAudit: () => {} }));
vi.mock("@/lib/user-preferences", () => ({ readPreferences: async () => ({}) }));
vi.mock("@/lib/mcp/tools", () => ({
  loadMcpToolsForTenant: async () => ({ tools: [], writeToolNames: new Set<string>() }),
  toLlmTools: () => [],
  mcpAppName: () => undefined,
}));
vi.mock("@/lib/integrations/microsoft/tenant", () => ({
  isMicrosoftConnected: async () => false,
  isOutlookConnected: async () => false,
}));
let loadedSkills: Array<{ slug: string; name: string; source: "official" }> = [];
vi.mock("@/lib/skills/installed", () => ({
  prepareSkillsForRun: async () => ({ indexBlock: "", turnMessage: loadedSkills.length ? "[skills]" : null, skills: loadedSkills }),
  logSkillActivations: async () => {},
}));
vi.mock("@/lib/agents/feature-flags", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/agents/feature-flags")>()),
  getEnabledToolsForAgent: () => ["web_search", "gmail_send"],
}));
vi.mock("@/lib/agents/notifications", () => ({
  buildActionNotification: () => null,
  createAgentNotification: async () => {},
}));
vi.mock("@/lib/agents/tools", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/agents/tools")>()),
  executeTool: (name: string, input: unknown) => executeTool(name, input),
}));
vi.mock("@/lib/memory/runtime", () => ({
  getMemoryExtractor: () => ({}),
  getMemoryService: async () => ({
    config: { enabled: true, retrievalK: 3, tokenBudget: 500, shortTermTokenThreshold: 1_000_000, anonTtlDays: 1 },
    service: { search: async () => [] },
  }),
}));
vi.mock("@/lib/memory/ingest", () => ({ ingestConversationMemory: (options: unknown) => ingestMemory(options) }));

const usage = { inputTokens: 10, outputTokens: 5 };
const toolUse = (id: string, name: string, input: Record<string, unknown> = {}) =>
  ({ text: "", stopReason: "tool_use", toolUses: [{ id, name, input }], usage }) as LLMResponse;
const answer = (text: string) => ({ text, stopReason: "end_turn", toolUses: [], usage }) as LLMResponse;

let POST: typeof import("../agent/run/route").POST;
beforeAll(async () => {
  ({ POST } = await import("../agent/run/route"));
}, 60_000);

async function post(body: Record<string, unknown>) {
  const res = await POST(
    new Request("http://localhost/api/agent/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId: AGENT, ...body }),
    }),
  );
  const text = await res.text();
  const events = text
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)) as Record<string, unknown>);
  return { status: res.status, events, text };
}

const task = [{ role: "user", content: "Riassumi le email di questa settimana" }];
const lastMeter = (events: Array<Record<string, unknown>>) => events.filter((e) => e.type === "subagent_meter").at(-1);

beforeEach(() => {
  loadedSkills = [];
  calls.length = 0;
  script = [];
  sessionUser = { id: "user-1" };
  runCheck = { allowed: true, overage: false };
  recordUsage.mockClear();
  executeTool.mockClear();
  ingestMemory.mockClear();
});

describe("/api/agent/run: delega ai subagenti", () => {
  it("l'agente principale può delegare: la run si ferma perché la pagina avvii le copie", async () => {
    script = [toolUse("s1", "spawn_subagent", { title: "Fornitori", task_prompt: "Riassumi le email dei fornitori" })];
    const { events } = await post({ messages: task, subagents: true });

    const names = calls[0].tools?.map((t) => t.name) ?? [];
    expect(names).toEqual(expect.arrayContaining(["web_search", "gmail_send", "spawn_subagent", "subagent_wait"]));
    // Le copie hanno sempre gli stessi strumenti: niente scelta dei gruppi.
    const spawn = calls[0].tools?.find((t) => t.name === "spawn_subagent");
    expect(Object.keys(spawn?.input_schema.properties ?? {})).toEqual(["title", "task_prompt", "context_files"]);
    expect(calls[0].system).toContain("[Sub-agents]");
    expect(events.find((e) => e.type === "client_tool")?.uses).toEqual([
      { id: "s1", name: "spawn_subagent", input: { title: "Fornitori", task_prompt: "Riassumi le email dei fornitori" } },
    ]);
    expect(lastMeter(events)).toBeUndefined();
  });

  it("senza il flag della pagina, o senza account, lo strumento di delega non c'è", async () => {
    script = [answer("ok")];
    await post({ messages: task });
    expect(calls[0].tools?.map((t) => t.name)).not.toContain("spawn_subagent");

    sessionUser = null;
    script = [answer("ok")];
    await post({ messages: task, subagents: true });
    expect(calls[1].tools?.map((t) => t.name)).not.toContain("spawn_subagent");
  });

  it("un subagente è una copia dello stesso agente: stessi strumenti, niente spawn, niente domande", async () => {
    script = [toolUse("t1", "web_search", { query: "x" }), answer("## Risultato\nFatto")];
    const { events } = await post({ messages: task, subagent: true, subagents: true, askUser: true });

    const names = calls[0].tools?.map((t) => t.name) ?? [];
    expect(names).toEqual(expect.arrayContaining(["web_search", "gmail_send"]));
    expect(names).not.toContain("spawn_subagent");
    expect(names).not.toContain("ask_user");
    expect(calls[0].system).toContain("[You are a sub-agent]");
    expect(calls[0].system).not.toContain("[Sub-agents]");
    expect(lastMeter(events)).toMatchObject({ input: 20, output: 10, steps: 1, limit: null });

    // Conteggiato come una run dello stesso agente, con tutti i giri.
    expect(recordUsage).toHaveBeenCalledTimes(1);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({
      user_id: "user-1",
      agent_slug: AGENT,
      tokens_input: 20,
      tokens_output: 10,
      tool_calls: 1,
    });
    // Il lavoro interno non diventa memoria dell'utente.
    expect(ingestMemory).not.toHaveBeenCalled();
  });

  it("la run dell'agente principale continua ad alimentare la memoria", async () => {
    script = [answer("Ecco il riassunto")];
    await post({ messages: task });
    expect(ingestMemory).toHaveBeenCalledTimes(1);
  });

  it("senza account non si può essere un subagente", async () => {
    sessionUser = null;
    const { status } = await post({ messages: task, subagent: true });
    expect(status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("passa dagli stessi controlli di crediti dell'agente principale", async () => {
    runCheck = { allowed: false, status: 402, code: "TOKEN_LIMIT", message: "limite raggiunto" };
    const { status, text } = await post({ messages: task, subagent: true });
    expect(status).toBe(402);
    expect(JSON.parse(text)).toMatchObject({ code: "TOKEN_LIMIT" });
    expect(calls).toHaveLength(0);
  });
});

describe("/api/agent/run: limiti e approvazioni di un subagente", () => {
  it("al limite di passi non esegue altri strumenti e chiede il report", async () => {
    script = [
      ...Array.from({ length: SUBAGENT_MAX_STEPS }, (_, i) => toolUse(`t${i}`, "web_search", { query: `q${i}` })),
      toolUse("extra", "web_search", { query: "ancora" }),
      answer("## Risultato\nQuello che ho trovato"),
    ];
    const { events } = await post({ messages: task, subagent: true });

    expect(executeTool).toHaveBeenCalledTimes(SUBAGENT_MAX_STEPS);
    const wrapUp = calls.at(-1)?.messages.at(-1)?.content as Array<{ id: string; content: string }>;
    expect(wrapUp).toEqual([{ id: "extra", content: expect.stringContaining("step limit") }]);
    expect(lastMeter(events)).toMatchObject({ steps: SUBAGENT_MAX_STEPS, limit: "steps" });
    expect(events.some((e) => e.type === "done")).toBe(true);
    expect(recordUsage.mock.calls[0][0]).toMatchObject({ tokens_input: 10 * (SUBAGENT_MAX_STEPS + 2) });
  });

  it("un'azione che chiede conferma la chiede anche da un subagente; i passi continuano dopo la pausa", async () => {
    script = [toolUse("t1", "web_search", { query: "x" }), toolUse("m1", "gmail_send", { to: "a@b.it", subject: "s", body: "b" })];
    const first = await post({ messages: task, subagent: true });
    const confirm = first.events.find((e) => e.type === "tool_confirm");
    expect(confirm).toMatchObject({ toolName: "gmail_send" });
    expect(executeTool).toHaveBeenCalledTimes(1);
    expect(executeTool.mock.calls.map((c) => c[0])).not.toContain("gmail_send");
    expect(lastMeter(first.events)).toMatchObject({ steps: 2 });

    script = [answer("## Risultato\nEmail inviata")];
    const second = await post({ messages: task, subagent: true, approval: { token: confirm?.token } });
    expect(executeTool.mock.calls.map((c) => c[0])).toEqual(["web_search", "gmail_send"]);
    expect(second.events.filter((e) => e.type === "error")).toEqual([]);
    // Il contatore riparte dal consumo portato nel token: 2 passi e 20+10 token di prima.
    expect(lastMeter(second.events)).toMatchObject({ steps: 2, input: 30, output: 15 });
  });

  it("le skill caricate si mostrano una volta sola, non di nuovo dopo una conferma", async () => {
    loadedSkills = [{ slug: "order-tracking", name: "Tracking Ordine", source: "official" }];
    script = [toolUse("m1", "gmail_send", { to: "a@b.it", subject: "s", body: "b" })];
    const first = await post({ messages: task });
    expect(first.events.filter((e) => e.type === "skill")).toEqual([
      expect.objectContaining({ slug: "order-tracking", icon: "shopping-cart" }),
    ]);

    const token = first.events.find((e) => e.type === "tool_confirm")?.token;
    script = [answer("Fatto")];
    const second = await post({ messages: task, approval: { token } });
    expect(second.events.some((e) => e.type === "done")).toBe(true);
    expect(second.events.some((e) => e.type === "skill")).toBe(false);
  });

  it("il token di un altro agente non riprende la run", async () => {
    script = [toolUse("m1", "gmail_send", { to: "a@b.it", subject: "s", body: "b" })];
    const first = await post({ messages: task, subagent: true });
    const token = first.events.find((e) => e.type === "tool_confirm")?.token;

    const second = await post({ agentId: "seo-agent", messages: task, subagent: true, approval: { token } });
    expect(second.events.find((e) => e.type === "error")).toMatchObject({ code: "approval_invalid" });
    expect(executeTool).not.toHaveBeenCalled();
  });
});
