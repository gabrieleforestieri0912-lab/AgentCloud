import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMChatParams, LLMResponse } from "@/lib/llm";

/** VPS dell'utente nella chat (/api/chat): chi riceve `vps_exec`, l'approvazione, un comando per volta. */

const calls: LLMChatParams[] = [];
let script: LLMResponse[] = [];
let sessionUser: { id: string } | null = { id: "user-1" };
const runOnVps = vi.fn(async (_target: unknown, _command: string) => ({ exitCode: 0, output: "ok", timedOut: false, fingerprint: "f" }));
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
vi.mock("@/lib/vps/store", () => ({
  getVps: async () => ({ host: "1.2.3.4", port: 22, username: "root", auth: "password", secret: "segreto", fingerprint: "f" }),
}));
vi.mock("@/lib/vps/ssh", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/vps/ssh")>()),
  runOnVps: (target: unknown, command: string) => runOnVps(target, command),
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

const task = [{ role: "user", content: "Riavvia nginx" }];

beforeEach(() => {
  calls.length = 0;
  script = [];
  sessionUser = { id: "user-1" };
  recordUsage.mockClear();
  executeTool.mockClear();
  runOnVps.mockClear();
});

const toolNames = () => calls[0].tools?.map((t) => t.name) ?? [];

describe("/api/chat: VPS dell'utente", () => {
  it("lo strumento c'è solo se la pagina lo chiede, con un account, mai per demo e subagenti", async () => {
    for (const [body, user, expected] of [
      [{ vps: true }, { id: "user-1" }, true],
      [{}, { id: "user-1" }, false],
      [{ vps: true }, null, false],
      [{ vps: true, surface: "demo" }, { id: "user-1" }, false],
      [{ vps: true, subagent: true }, { id: "user-1" }, false],
    ] as const) {
      calls.length = 0;
      sessionUser = user;
      script = [answer("ciao")];
      await post({ messages: task, ...body });
      expect(toolNames().includes("vps_exec"), JSON.stringify(body)).toBe(expected);
      expect(JSON.stringify(calls[0])).not.toContain("segreto");
    }
  });

  it("nulla parte senza approvazione; dopo, parte solo il comando letto", async () => {
    const batch = toolUse("a", "vps_exec", { command: "systemctl restart nginx" });
    batch.toolUses.push({ id: "b", name: "vps_exec", input: { command: "rm -rf /srv" } });
    script = [batch];
    const { events } = await post({ messages: task, vps: true });
    const confirm = events.find((e) => e.type === "tool_confirm");
    expect(confirm).toMatchObject({ toolName: "vps_exec", toolInput: { command: "systemctl restart nginx" } });
    expect(runOnVps).not.toHaveBeenCalled();

    script = [answer("fatto")];
    await post({ messages: task, vps: true, approval: { token: confirm?.token } });
    expect(runOnVps.mock.calls.map((c) => c[1])).toEqual(["systemctl restart nginx"]);
    expect(JSON.stringify(calls.at(-1)?.messages)).toContain("one command at a time");
  });
});
