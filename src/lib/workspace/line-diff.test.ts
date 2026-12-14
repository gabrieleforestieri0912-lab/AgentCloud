import { describe, expect, it } from "vitest";
import { diffStats, lineDiff } from "./line-diff";

describe("lineDiff", () => {
  it("pairs a modified line side by side and keeps the rest", () => {
    const rows = lineDiff("a\nb\nc", "a\nB\nc");
    expect(rows).toEqual([
      { type: "same", left: "a", right: "a", leftNo: 1, rightNo: 1 },
      { type: "change", left: "b", right: "B", leftNo: 2, rightNo: 2 },
      { type: "same", left: "c", right: "c", leftNo: 3, rightNo: 3 },
    ]);
    expect(diffStats(rows)).toEqual({ added: 1, removed: 1 });
  });

  it("handles inserts, deletes and new files", () => {
    expect(diffStats(lineDiff("a\nc", "a\nb\nc"))).toEqual({ added: 1, removed: 0 });
    expect(diffStats(lineDiff("a\nb\nc", "a\nc"))).toEqual({ added: 0, removed: 1 });
    expect(diffStats(lineDiff("", "x\ny"))).toEqual({ added: 2, removed: 0 });
    const rows = lineDiff("1\n2\nx\n3\n4", "1\n2\n3\n4\ny");
    expect(rows.filter((r) => r.type === "same").map((r) => r.left)).toEqual(["1", "2", "3", "4"]);
  });
});
