import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMChatParams, LLMResponse } from "@/lib/llm";

/**
 * Messaggi scritti mentre l'agente risponde e piano dal vivo, sulle due route
 * della chat e su /api/chat/steer. Modello e database sono finti.
 */

type Row = { run_id: string; message_id: string; user_id: string; text: string; created_at: string };
const RUN = "11111111-1111-4111-8111-111111111111";
const calls: LLMChatParams[] = [];
let rows: Row[] = [];
/** Ogni voce è la risposta del modello, con un effetto facoltativo mentre "scrive". */
let script: { reply: LLMResponse; during?: () => void }[] = [];
let sessionUser: { id: string } | null = { id: "user-1" };

vi.mock("@/lib/llm", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/llm")>()),
  getLLMProvider: () => ({
    chat: async (req: LLMChatParams, onDelta?: (delta: string) => void) => {
      calls.push(JSON.parse(JSON.stringify(req)));
      const next = script.shift();
      if (!next) throw new Error("script finito");
      next.during?.();
      if (next.reply.text) onDelta?.(next.reply.text);
      return next.reply;
    },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({
      insert: async (row: Omit<Row, "created_at">) => {
        rows.push({ ...row, created_at: new Date(rows.length).toISOString() });
        return { error: null };
      },
      delete: () => {
        const match: Partial<Row> = {};
        const query = {
          lt: async () => ({ error: null }),
          eq: (key: keyof Row, value: string) => {
            match[key] = value;
            return query;
          },
          select: async () => {
            const hit = (row: Row) => Object.entries(match).every(([k, v]) => row[k as keyof Row] === v);
            const data = rows.filter(hit);
            rows = rows.filter((row) => !hit(row));
            return { data, error: null };
          },
        };
        return query;
      },
    }),
  }),
}));
vi.mock("@/lib/supabase/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase/server")>()),
  getSessionUser: async () => sessionUser,
}));
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: async () => false }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/agents/platform-context", () => ({ buildPlatformSystemPrompt: async () => "SYSTEM" }));
vi.mock("@/lib/billing/usage-tracking", () => ({
  assertRunAllowed: async () => ({ allowed: true, overage: false }),
  assertPrimaryPoolAllowed: async () => ({ allowed: true }),
  recordUsage: async () => {},
  recordUsageAndReportOverage: async () => {},
}));
vi.mock("@/lib/billing/free-usage", () => ({
  checkFreeUsage: async () => ({ allowed: true }),
  consumeFreeUsage: async () => {},
  freeUsageDeniedBody: () => ({}),
}));
vi.mock("@/lib/billing/free-limit", () => ({ incrementAnonymousFreeCount: async () => {} }));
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
vi.mock("@/lib/mcp/tools", () => ({
  loadMcpToolsForTenant: async () => ({ tools: [], writeToolNames: new Set<string>() }),
  toLlmTools: () => [],
  mcpAppName: () => undefined,
}));
vi.mock("@/lib/integrations/microsoft/tenant", () => ({
  isMicrosoftConnected: async () => false,
  isOutlookConnected: async () => false,
}));
vi.mock("@/lib/skills/installed", () => ({
  prepareSkillsForRun: async () => ({ indexBlock: "", turnMessage: null, skills: [] }),
  logSkillActivations: async () => {},
}));
vi.mock("@/lib/agents/notifications", () => ({ buildActionNotification: () => null, createAgentNotification: async () => {} }));
vi.mock("@/lib/agents/tools", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/agents/tools")>()),
  executeTool: async () => "tool result",
}));
vi.mock("@/lib/memory/runtime", () => ({
  getMemoryExtractor: () => ({}),
  getMemoryService: async () => ({
    config: { enabled: false, retrievalK: 3, tokenBudget: 500, shortTermTokenThreshold: 1_000_000, anonTtlDays: 1 },
    service: { search: async () => [] },
  }),
}));
vi.mock("@/lib/memory/ingest", () => ({ ingestConversationMemory: async () => {} }));

const usage = { inputTokens: 1, outputTokens: 1 };
const answer = (text: string) => ({ text, stopReason: "end_turn", toolUses: [], usage }) as LLMResponse;
const tools = (...uses: [string, Record<string, unknown>][]) =>
  ({ text: "", stopReason: "tool_use", toolUses: uses.map(([name, input], i) => ({ id: `t${i}`, name, input })), usage }) as LLMResponse;
const steer = (text: string, userId = "user-1") => () =>
  void rows.push({ run_id: RUN, message_id: `m-${text}`, user_id: userId, text, created_at: new Date(rows.length).toISOString() });

const routes: Record<string, (req: Request) => Promise<Response>> = {};
beforeAll(async () => {
  routes.agent = (await import("../agent/run/route")).POST;
  routes.chat = (await import("../chat/route")).POST;
  routes.steer = (await import("../chat/steer/route")).POST;
}, 60_000);

const request = (body: unknown) =>
  new Request("http://localhost/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function run(route: "agent" | "chat", body: Record<string, unknown> = {}) {
  const res = await routes[route](
    request({
      ...(route === "agent" ? { agentId: "email-manager" } : {}),
      messages: [{ role: "user", content: "Prepara una email per i clienti" }],
      plan: [],
      runId: RUN,
      ...body,
    }),
  );
  const events = (await res.text())
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)) as Record<string, unknown>);
  return { events, text: events.filter((e) => e.type === "text").map((e) => e.content).join("") };
}

beforeEach(() => {
  calls.length = 0;
  rows = [];
  script = [];
  sessionUser = { id: "user-1" };
});

const items = [{ text: "Leggo la pagina", status: "in_progress" }];

describe.each(["agent", "chat"] as const)("messaggi durante la risposta: %s", (route) => {
  it("un messaggio arrivato mentre scrive viene unito e la risposta continua", async () => {
    script = [{ reply: answer("Prima parte."), during: steer("in inglese") }, { reply: answer("Second part.") }];
    const { events, text } = await run(route);

    expect(events.filter((e) => e.type === "steer_merged")).toEqual([{ type: "steer_merged", ids: ["m-in inglese"] }]);
    expect(events.filter((e) => e.type === "done")).toHaveLength(1);
    expect(text).toBe("Prima parte.\n\nSecond part.");
    const sent = calls[1].messages.slice(-2);
    expect(sent[0]).toEqual({ role: "assistant", content: "Prima parte." });
    expect(sent[1].content).toContain("in inglese");
    expect(rows).toEqual([]);
  });

  it("arriva anche fra uno strumento e l'altro", async () => {
    script = [
      { reply: tools(["scrape_page", { url: "https://example.com" }]), during: steer("aggiungi il prezzo") },
      { reply: answer("Fatto") },
    ];
    await run(route);
    expect(JSON.stringify(calls[1].messages.at(-1))).toContain("aggiungi il prezzo");
  });

  it("non legge i messaggi di un altro account, né in Ghost", async () => {
    script = [{ reply: answer("Ok"), during: steer("altrui", "user-2") }];
    expect((await run(route)).events.some((e) => e.type === "steer_merged")).toBe(false);

    script = [{ reply: answer("Ok"), during: steer("mio") }];
    expect((await run(route, { ephemeral: true })).events.some((e) => e.type === "steer_merged")).toBe(false);
    expect(rows).toHaveLength(2);
  });

  it("il piano arriva alla pagina e non consuma i giri di lavoro", async () => {
    const plan = { reply: tools(["update_plan", { items }]) };
    script = [plan, plan, plan, plan, plan, plan, { reply: answer("Fatto") }];
    const { events, text } = await run(route);
    expect(events.filter((e) => e.type === "plan")).toHaveLength(6);
    expect(events.find((e) => e.type === "plan")).toEqual({ type: "plan", items });
    expect(events.some((e) => e.type === "tool_start")).toBe(false);
    expect(text).toBe("Fatto");
  });

  it("senza il flag della pagina lo strumento del piano non c'è", async () => {
    script = [{ reply: answer("Ok") }, { reply: answer("Ok") }];
    await run(route);
    await run(route, { plan: undefined });
    const has = (i: number) => calls[i].tools?.some((t) => t.name === "update_plan");
    expect([has(0), has(1)]).toEqual([true, false]);
  });
});

describe("/api/chat/steer", () => {
  const ask = async (body: Record<string, unknown> = {}) => {
    const res = await routes.steer(request({ runId: RUN, messageId: "m1", task: "Scrivi una email", message: "in inglese", ...body }));
    return { status: res.status, body: (await res.json()) as { merge?: boolean } };
  };

  it("consegna alla risposta in corso solo i messaggi collegati", async () => {
    script = [{ reply: answer("RELATED") }];
    expect((await ask()).body).toEqual({ merge: true });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ run_id: RUN, user_id: "user-1", text: "in inglese" });

    script = [{ reply: answer("SEPARATE") }, { reply: answer("RELATED or SEPARATE?") }];
    expect((await ask({ messageId: "m2" })).body).toEqual({ merge: false });
    expect((await ask({ messageId: "m3" })).body).toEqual({ merge: false });
    // Modello non disponibile: resta in coda.
    expect((await ask({ messageId: "m4" })).body).toEqual({ merge: false });
    expect(rows).toHaveLength(1);
  });

  it("vuole un account e una richiesta valida", async () => {
    expect((await ask({ runId: "x" })).status).toBe(400);
    sessionUser = null;
    expect((await ask()).status).toBe(401);
    expect(calls).toHaveLength(0);
  });
});
