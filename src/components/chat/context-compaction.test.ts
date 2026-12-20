import { describe, expect, it } from "vitest";

import type { LocalMessage } from "./chat-model";
import {
  DEFAULT_CONTEXT_WINDOW,
  apiView,
  compactionPlan,
  contextUsage,
  insertCompactDivider,
  shouldAutoCompact,
} from "./context-compaction";

const at = "2026-12-20T10:00:00.000Z";
const msg = (id: string, content = `text ${id}`, role: LocalMessage["role"] = "user"): LocalMessage => ({
  id,
  role,
  content,
  created_at: at,
});
const divider = (id: string, summary: string, compactedCount = 2): LocalMessage => ({
  id,
  role: "system",
  systemKind: "compact",
  content: "",
  summary,
  compactedCount,
  created_at: at,
});
const many = (n: number, from = 1) =>
  Array.from({ length: n }, (_, i) => msg(`m${from + i}`, `text ${from + i}`, i % 2 ? "assistant" : "user"));

describe("apiView", () => {
  it("sends every message when nothing was compacted", () => {
    const messages = many(3);
    expect(apiView(messages)).toEqual({ summary: null, history: messages });
  });

  it("starts after the last compaction and drops other dividers", () => {
    const agentSwitch: LocalMessage = { ...msg("s"), role: "system", systemKind: "agent-switch" };
    const messages = [msg("a"), divider("d1", "first"), msg("b"), divider("d2", "second"), msg("c"), agentSwitch, msg("e")];
    const view = apiView(messages);
    expect(view.summary).toBe("second");
    expect(view.history.map((m) => m.id)).toEqual(["c", "e"]);
  });
});

describe("contextUsage", () => {
  it("adds messages, pending text, summary, system prompt and tools", () => {
    const messages = [divider("d", "s".repeat(40)), msg("a", "a".repeat(400))];
    const usage = contextUsage(messages, { window: 1000, system: 100, tools: 50 }, "p".repeat(40));
    expect(usage).toEqual({
      window: 1000,
      messages: 110,
      summary: 10,
      system: 100,
      tools: 50,
      used: 270,
      ratio: 0.27,
    });
  });

  it("uses the default window and counts only messages without a snapshot", () => {
    const usage = contextUsage([msg("a", "a".repeat(400))]);
    expect(usage.window).toBe(DEFAULT_CONTEXT_WINDOW);
    expect(usage.system).toBe(0);
    expect(usage.tools).toBe(0);
    expect(usage.used).toBe(100);
  });
});

describe("shouldAutoCompact", () => {
  it("never compacts without a snapshot from the server", () => {
    const usage = contextUsage([msg("a", "a".repeat(4000))]);
    expect(shouldAutoCompact({ ...usage, ratio: 2 }, undefined)).toBe(false);
  });

  it("compacts from 80% of the window", () => {
    const snapshot = { window: 1000, system: 0, tools: 0 };
    expect(shouldAutoCompact(contextUsage([msg("a", "a".repeat(3196))], snapshot), snapshot)).toBe(false);
    expect(shouldAutoCompact(contextUsage([msg("a", "a".repeat(3200))], snapshot), snapshot)).toBe(true);
  });
});

describe("compactionPlan", () => {
  it("has nothing to compact in a short conversation", () => {
    expect(compactionPlan([divider("d", "old"), ...many(5)])).toBeNull();
  });

  it("summarizes all but the last four messages, after the previous summary", () => {
    const plan = compactionPlan([msg("x"), divider("d", "old"), ...many(10)]);
    expect(plan?.previousSummary).toBe("old");
    expect(plan?.toSummarize.map((m) => m.id)).toEqual(["m1", "m2", "m3", "m4", "m5", "m6"]);
    expect(plan?.lastId).toBe("m6");
  });
});

describe("insertCompactDivider", () => {
  it("puts the divider right after the last summarized message", () => {
    const messages = many(4);
    const result = insertCompactDivider(messages, "m2", divider("d", "sum"));
    expect(result.map((m) => m.id)).toEqual(["m1", "m2", "d", "m3", "m4"]);
  });
});
