import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMChatParams, LLMResponse } from "@/lib/llm";

/**
 * Estensione del browser su /api/agent/run: l'agente lavora sulla pagina
 * accanto con i tool `browser_*`, che esegue l'estensione. Modello finto.
 */

const calls: LLMChatParams[] = [];
let script: LLMResponse[] = [];
let sessionUser: { id: string } | null = { id: "user-1" };
let pro = true;

vi.mock("@/lib/llm", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/llm")>()),
  getLLMProvider: () => ({
    chat: async (req: LLMChatParams) => {
      calls.push(JSON.parse(JSON.stringify(req)));
      return script.shift();
    },
  }),
}));
vi.mock("@/lib/supabase/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase/server")>()),
  getSessionUser: async () => sessionUser,
}));
vi.mock("@/lib/sandbox/subscription", () => ({ hasActiveSubscription: async () => true, hasProPlan: async () => pro }));
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: async () => false }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "it" }));
vi.mock("@/lib/billing/usage-tracking", () => ({
  assertRunAllowed: async () => ({ allowed: true, overage: false }),
  recordUsageAndReportOverage: async () => {},
}));
vi.mock("@/lib/billing/free-usage", () => ({ checkFreeUsage: async () => ({ allowed: true }), freeUsageDeniedBody: () => ({}) }));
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
vi.mock("@/lib/integrations/microsoft/tenant", () => ({ isMicrosoftConnected: async () => false, isOutlookConnected: async () => false }));
vi.mock("@/lib/skills/installed", () => ({
  prepareSkillsForRun: async () => ({ indexBlock: "", turnMessage: null, skills: [] }),
  logSkillActivations: async () => {},
}));
vi.mock("@/lib/memory/runtime", () => ({
  getMemoryExtractor: () => ({}),
  getMemoryService: async () => ({
    config: { enabled: true, retrievalK: 3, tokenBudget: 500, shortTermTokenThreshold: 1_000_000, anonTtlDays: 1 },
    service: { search: async () => [] },
  }),
}));
vi.mock("@/lib/memory/ingest", () => ({ ingestConversationMemory: async () => {} }));

const usage = { inputTokens: 10, outputTokens: 5 };
const click = { text: "", stopReason: "tool_use", toolUses: [{ id: "c1", name: "browser_click", input: { element_id: 4 } }], usage } as LLMResponse;
const answer = { text: "Fatto", stopReason: "end_turn", toolUses: [], usage } as LLMResponse;

let POST: typeof import("../agent/run/route").POST;
beforeAll(async () => {
  ({ POST } = await import("../agent/run/route"));
}, 60_000);

async function post(body: Record<string, unknown>) {
  const res = await POST(
    new Request("http://localhost/api/agent/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId: "email-manager", messages: [{ role: "user", content: "Apri i dettagli" }], ...body }),
    }),
  );
  return (await res.text())
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)) as Record<string, unknown>);
}
const toolNames = (i = 0) => calls[i].tools?.map((t) => t.name) ?? [];

beforeEach(() => {
  calls.length = 0;
  sessionUser = { id: "user-1" };
  pro = true;
});

describe("/api/agent/run: pagina accanto all'estensione", () => {
  it("si ferma perché l'estensione clicchi, poi riprende con la pagina aggiornata", async () => {
    script = [click];
    const first = await post({ browser: "extension" });
    expect(toolNames()).toContain("browser_click");
    expect(calls[0].system).toContain("[Pagina accanto al pannello]");
    const pause = first.find((e) => e.type === "client_tool");
    expect(pause?.uses).toEqual([{ id: "c1", name: "browser_click", input: { element_id: 4 } }]);

    script = [answer];
    const second = await post({
      browser: "extension",
      approval: { token: pause?.token },
      clientToolResults: [{ id: "c1", content: "URL: https://example.com/dettagli" }],
    });
    expect(second.filter((e) => e.type === "error")).toEqual([]);
    expect(JSON.stringify(calls[1].messages.at(-1))).toContain("example.com/dettagli");
  });

  it("senza piano Pro, senza account o senza estensione i tool della pagina non ci sono", async () => {
    pro = false;
    script = [answer, answer, answer];
    await post({ browser: "extension" });
    expect(toolNames(0)).not.toContain("browser_click");
    expect(calls[0].system).toContain("/plans");

    pro = true;
    sessionUser = null;
    await post({ browser: "extension" });
    expect(toolNames(1)).not.toContain("browser_click");

    sessionUser = { id: "user-1" };
    await post({ browser: true });
    expect(toolNames(2)).not.toContain("browser_click");
    expect(calls[2].system).not.toContain("[Pagina accanto al pannello]");
  });
});
