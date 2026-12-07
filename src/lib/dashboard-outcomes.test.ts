import { describe, expect, it } from "vitest";
import {
  MINUTES_PER_ACTION,
  MINUTES_PER_COMPLETED_RUN,
  buildFixList,
  computeOutcomes,
  splitMinutes,
  type OutcomeRun,
} from "./dashboard-outcomes";

const NOW = Date.parse("2026-12-07T12:00:00Z");
const run = (p: Partial<OutcomeRun>): OutcomeRun => ({
  id: "r",
  agent_slug: "shopify-agent",
  status: "succeeded",
  tool_calls: 0,
  started_at: "2026-12-07T10:00:00Z",
  ...p,
});

describe("computeOutcomes", () => {
  it("conta solo le run completate e ne stima il tempo", () => {
    const out = computeOutcomes(
      [
        run({ status: "succeeded", tool_calls: 3 }),
        run({ status: "completed", tool_calls: 1 }),
        run({ status: "failed", tool_calls: 5 }),
        run({ status: "running", tool_calls: 2 }),
      ],
      NOW,
    );
    expect(out.completedRuns).toBe(2);
    expect(out.actions).toBe(4);
    expect(out.minutesSaved).toBe(2 * MINUTES_PER_COMPLETED_RUN + 4 * MINUTES_PER_ACTION);
  });

  it("una run rimasta 'running' da più di un giorno conta come completata", () => {
    const out = computeOutcomes([run({ status: "running", started_at: "2026-12-05T10:00:00Z" })], NOW);
    expect(out.completedRuns).toBe(1);
  });
});

describe("splitMinutes", () => {
  it("divide in ore e minuti", () => {
    expect(splitMinutes(380)).toEqual({ hours: 6, minutes: 20 });
    expect(splitMinutes(-5)).toEqual({ hours: 0, minutes: 0 });
  });
});

describe("buildFixList", () => {
  it("ordina per urgenza e raggruppa le run fallite per agente", () => {
    const items = buildFixList({
      pendingApprovals: 2,
      integrationErrors: ["hubspot", "hubspot"],
      schedules: [
        { id: "s1", name: "Report", consecutive_failures: 3 },
        { id: "s2", name: "Ok", consecutive_failures: 1 },
      ],
      failedRuns: [
        run({ id: "a", status: "failed", started_at: "2026-12-06T08:00:00Z", errore: "vecchio" }),
        run({ id: "b", status: "failed", started_at: "2026-12-07T08:00:00Z", errore: "nuovo" }),
      ],
    });
    expect(items.map((i) => i.kind)).toEqual(["approvals", "schedule", "integration", "failed_run"]);
    expect(items[3]).toMatchObject({ runId: "b", error: "nuovo", count: 2 });
  });

  it("niente da segnalare, lista vuota", () => {
    expect(buildFixList({ pendingApprovals: 0, integrationErrors: [], schedules: [], failedRuns: [] })).toEqual([]);
  });
});
