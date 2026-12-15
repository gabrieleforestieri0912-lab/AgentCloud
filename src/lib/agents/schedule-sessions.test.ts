import { describe, expect, it } from "vitest";
import { groupSessions, type ScheduleSession } from "./schedule-sessions";

const run = (id: string, schedule_id: string | null): ScheduleSession => ({
  id,
  schedule_id,
  status: "succeeded",
  trigger: "schedule",
  started_at: null,
  finished_at: null,
});

describe("groupSessions", () => {
  it("groups by schedule, keeps order, caps per schedule and skips orphan runs", () => {
    const grouped = groupSessions(
      [run("1", "a"), run("2", "b"), run("3", "a"), run("4", null), run("5", "a")],
      2,
    );
    expect(grouped.a.map((r) => r.id)).toEqual(["1", "3"]);
    expect(grouped.b.map((r) => r.id)).toEqual(["2"]);
    expect(Object.keys(grouped)).toEqual(["a", "b"]);
  });
});
