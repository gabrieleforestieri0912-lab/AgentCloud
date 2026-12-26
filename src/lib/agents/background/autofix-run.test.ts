import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMProvider, LLMResponse, LLMToolUse } from "@/lib/llm";

const h = vi.hoisted(() => ({
  steps: [] as { id: string; indice: number; tipo: string; tool_name?: string | null; output: string | null; input: Record<string, unknown> | null }[],
  finished: [] as { status: string; errore?: string | null }[],
  executed: [] as { name: string; context: { githubRepo?: unknown } }[],
  notified: [] as { kind: string; params?: unknown }[],
  on: true,
}));

vi.mock("./store", async (original) => ({
  ...(await original<typeof import("./store")>()),
  loadRun: async () => ({ id: "run", user_id: "u", agent_slug: "assistant", status: "queued", istruzioni: "/autofix-pr 7", budget_max_step: 60, budget_max_crediti: 200, crediti_usati: 0 }),
  markRunRunning: async () => ({ ok: true }),
  listSteps: async () => [...h.steps],
  insertStep: async (s: { indice: number; tipo: string; toolName?: string; output?: string | null; input?: Record<string, unknown> }) => {
    const row = { id: String(s.indice), indice: s.indice, tipo: s.tipo, tool_name: s.toolName, output: s.output ?? null, input: s.input ?? null };
    h.steps.push(row);
    return { ok: true, row };
  },
  fillStepOutput: async (id: string, patch: { output: string }) => {
    h.steps.find((s) => s.id === id)!.output = patch.output;
    return true;
  },
  checkpointTotals: async () => true,
  setRunQueued: async () => true,
  finishRun: async (_id: string, patch: { status: string; errore?: string | null }) => h.finished.push(patch),
}));
vi.mock("./autofix-watch", async (original) => ({
  ...(await original<typeof import("./autofix-watch")>()),
  autofixForRun: async () => (h.on ? { owner: "o", repo: "r", number: 7, branch: "fix/a" } : null),
}));
vi.mock("@/lib/billing/token-pool", async (original) => ({ ...(await original<object>()), getPrimaryTokenPool: async () => ({}) }));
vi.mock("@/lib/billing/usage-tracking", () => ({
  assertPrimaryPoolAllowed: async () => ({ allowed: true }),
  assertRunAllowed: async () => ({ allowed: false, code: "NOT_SUBSCRIBED", message: "" }),
  reportOverageForExistingRun: async () => {},
}));
vi.mock("@/lib/agents/tools", async (original) => ({
  ...(await original<object>()),
  executeTool: async (name: string, _input: unknown, context: { githubRepo?: unknown }) => {
    h.executed.push({ name, context });
    return "ok";
  },
}));
vi.mock("@/lib/agents/notifications", async (original) => ({
  ...(await original<object>()),
  createAgentNotification: async (n: { kind: string; params?: unknown }) => h.notified.push(n),
}));

import { executeBackgroundRun } from "./runner";

const commit = (branch: string, path = "src/a.ts") => ({ name: "github_repo_commit_files", input: { branch, message: "fix", files: [{ path, content: "x" }] } });

function provider(turns: { name: string; input: Record<string, unknown> }[][], onChat?: (tools: string[]) => void): LLMProvider {
  let turn = 0;
  return {
    chat: async ({ tools }: { tools?: { name: string }[] }) => {
      onChat?.((tools ?? []).map((t) => t.name));
      const uses: LLMToolUse[] = (turns[turn] ?? []).map((u, i) => ({ id: `${turn}-${i}`, ...u }));
      turn += 1;
      return { text: "fatto", toolUses: uses, stopReason: uses.length ? "tool_use" : "end_turn", usage: { inputTokens: 10, outputTokens: 10 } } as unknown as LLMResponse;
    },
  } as unknown as LLMProvider;
}

describe("run di auto-correzione senza l'utente", () => {
  beforeEach(() => {
    h.steps.length = h.finished.length = h.executed.length = h.notified.length = 0;
    h.on = true;
  });

  it("esegue solo il commit sul branch della pull request e rifiuta tutto il resto", async () => {
    let offered: string[] = [];
    const result = await executeBackgroundRun("run", {
      provider: provider(
        [[commit("main"), commit("fix/a", ".github/workflows/ci.yml"), { name: "github_repo_merge_pull_request", input: { number: 7 } }, { name: "gmail_send", input: { to: "x" } }, { name: "delegate_to_agent", input: {} }], [commit("fix/a")]],
        (tools) => (offered = tools),
      ),
    });
    expect(result.outcome).toBe("succeeded");
    expect(h.executed).toEqual([{ name: "github_repo_commit_files", context: expect.objectContaining({ githubRepo: { owner: "o", repo: "r", branch: "fix/a" } }) }]);
    expect(h.steps.filter((s) => s.output?.startsWith("Refused"))).toHaveLength(5);
    expect(offered).not.toContain("delegate_to_agent");
    expect(h.notified).toEqual([expect.objectContaining({ kind: "pull_request_checked", params: { number: 7, repo: "o/r" } })]);
  });

  it("se l'utente la spegne a metà, il commit non parte", async () => {
    await executeBackgroundRun("run", { provider: provider([[commit("fix/a")]], () => (h.on = false)) });
    expect(h.executed).toEqual([]);
  });

  it("spenta prima di partire, il run non fa nulla", async () => {
    h.on = false;
    const result = await executeBackgroundRun("run", { provider: provider([[commit("fix/a")]]) });
    expect(result.outcome).toBe("failed");
    expect(h.executed).toEqual([]);
  });

  it("ripreso dopo un'interruzione, non riesegue commit letti dal journal", async () => {
    h.steps.push({ id: "0", indice: 0, tipo: "llm", output: "", input: { toolUses: [{ id: "old", ...commit("fix/a") }] } });
    const result = await executeBackgroundRun("run", { provider: provider([]) });
    expect(result.outcome).toBe("succeeded");
    expect(h.executed).toEqual([]);
  });
});
