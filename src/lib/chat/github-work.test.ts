import { describe, expect, it } from "vitest";
import type { PullSummary } from "@/lib/integrations/github-pulls";
import { MAX_AUTOFIX_RUNS, applyGithubEvent, autofixReasons, isOpenPull, workIcon, type GithubWork } from "./github-work";

const pull: PullSummary = { number: 7, title: "t", url: "", state: "open", branch: "fix/a", base: "main", checks: "failing", sha: "s1", lastCommentAt: 500 };
const work: GithubWork = { owner: "o", repo: "r", at: 1, branch: "fix/a", number: 7, pull, autofix: { runs: 0, commentAt: 400 } };

describe("lavoro su GitHub di una chat", () => {
  it("segue branch e pull request, e riparte da zero su un altro branch o repository", () => {
    let w = applyGithubEvent(undefined, { owner: "o", repo: "r", branch: "fix/a" }, 1);
    expect(workIcon(w)).toBe("branch");
    w = applyGithubEvent(w, { owner: "o", repo: "r", pull: 7 }, 2);
    expect(workIcon(w)).toBe("open");
    expect(isOpenPull(w)).toBe(true);
    expect(workIcon({ ...work, pull: { ...pull, state: "merged" } })).toBe("merged");
    expect(applyGithubEvent(work, { owner: "o", repo: "r", branch: "feature/b" }, 3)).toEqual({ owner: "o", repo: "r", at: 3, branch: "feature/b" });
    expect(applyGithubEvent(work, { owner: "x", repo: "r", pull: 1 }, 3)).toEqual({ owner: "x", repo: "r", at: 3, number: 1 });
    expect(applyGithubEvent(work, { rotto: true }, 3)).toBe(work);
  });

  it("l'auto-correzione parte una volta per commit fallito e per commento nuovo", () => {
    expect(autofixReasons(work, pull)).toEqual(["checks", "comments"]);
    expect(autofixReasons({ ...work, autofix: { runs: 1, sha: "s1", commentAt: 500 } }, pull)).toEqual([]);
    expect(autofixReasons({ ...work, autofix: { runs: MAX_AUTOFIX_RUNS, commentAt: 0 } }, pull)).toEqual([]);
    expect(autofixReasons(work, { ...pull, state: "merged" })).toEqual([]);
    expect(autofixReasons({ ...work, autofix: undefined }, pull)).toEqual([]);
    expect(autofixReasons(work, { ...pull, fork: true })).toEqual([]);
    const commented = applyGithubEvent(work, { owner: "o", repo: "r", pull: 7, commented: true }, 900)!;
    expect(autofixReasons(commented, { ...pull, checks: "passing", lastCommentAt: 850 })).toEqual([]);
  });
});
