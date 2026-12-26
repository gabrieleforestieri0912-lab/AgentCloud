import { afterEach, describe, expect, it, vi } from "vitest";
import { isAutofixCommit } from "@/lib/agents/tool-confirmation";
import { checksState, commitFiles, deleteMergedBranches, isTrustedComment, pullState, readCommitFiles, secretReason } from "./github-pulls";

const repo = { owner: "o", repo: "r" };

/** GitHub finto: risponde per "METODO percorso" e registra le chiamate. */
function mockGithub(routes: Record<string, unknown>) {
  const calls: { key: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = new URL(url).pathname.replace("/repos/o/r", "") || "/";
    const key = `${init?.method ?? "GET"} ${path}`;
    calls.push({ key, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    return key in routes ? Response.json(routes[key]) : Response.json({ message: "Not Found" }, { status: 404 });
  });
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

describe("file sensibili", () => {
  it("ferma .env, chiavi e token, non gli esempi", () => {
    for (const path of [".env", "app/.env.local", "id_rsa", "certs/server.pem", "service-account.json"]) expect(secretReason(path, "x"), path).toBeTruthy();
    for (const path of [".env.example", "src/environment.ts", "docs/env.md"]) expect(secretReason(path, "x"), path).toBeNull();
    expect(secretReason("a.ts", `const t = "ghp_${"a".repeat(36)}"`)).toContain("token");
  });
});

describe("commit", () => {
  it("legge i file e rifiuta percorsi fuori dal repository", () => {
    expect(readCommitFiles('[{"path":"/a.ts","content":"x"},{"path":"b.ts","delete":true}]')).toEqual([
      { path: "a.ts", content: "x" },
      { path: "b.ts", content: null },
    ]);
    expect(readCommitFiles([{ path: "../a", content: "x" }])).toBeNull();
    expect(readCommitFiles([{ path: "a" }])).toBeNull();
    expect(readCommitFiles([])).toBeNull();
  });

  it("un solo commit, mai forzato", async () => {
    const calls = mockGithub({
      "GET /git/ref/heads/feature/a": { object: { sha: "p1" } },
      "GET /git/commits/p1": { tree: { sha: "t1" } },
      "POST /git/trees": { sha: "t2" },
      "POST /git/commits": { sha: "abcdef123" },
      "PATCH /git/refs/heads/feature/a": {},
    });
    const r = await commitFiles("t", repo, { branch: "feature/a", message: "feat: a", files: [{ path: "a", content: "1" }, { path: "b", content: null }] });
    expect(r.ok).toBe(true);
    expect(calls.at(-1)?.body).toEqual({ sha: "abcdef123", force: false });
    expect(calls.filter((c) => c.key === "POST /git/commits")).toHaveLength(1);
  });

  it("con un segreto non chiama GitHub", async () => {
    const calls = mockGithub({});
    expect((await commitFiles("t", repo, { branch: "a", message: "x", files: [{ path: ".env", content: "A=1" }] })).ok).toBe(false);
    expect(calls).toEqual([]);
  });
});

describe("pulizia dei branch", () => {
  it("elimina solo quelli uniti e fermi al commit unito", async () => {
    const head = (ref: string, sha: string) => ({ ref, sha, repo: { full_name: "o/r" } });
    const calls = mockGithub({
      "GET /": { default_branch: "main" },
      "GET /branches": [
        { name: "main", commit: { sha: "m" } },
        { name: "done", commit: { sha: "1" } },
        { name: "moved", commit: { sha: "9" } },
        { name: "locked", protected: true, commit: { sha: "3" } },
      ],
      "GET /pulls": [
        { merged_at: "x", head: head("done", "1") },
        { merged_at: "x", head: head("moved", "2") },
        { merged_at: "x", head: head("locked", "3") },
        { merged_at: "x", head: head("main", "m") },
      ],
      "DELETE /git/refs/heads/done": {},
    });
    const r = await deleteMergedBranches("t", repo, ["done", "moved", "locked", "main"]);
    expect(r.ok && r.data).toContain("done: deleted");
    expect(calls.filter((c) => c.key.startsWith("DELETE")).map((c) => c.key)).toEqual(["DELETE /git/refs/heads/done"]);
  });
});

describe("pull request", () => {
  it("stato, test e commenti affidabili", () => {
    expect(pullState({ state: "closed", merged_at: "x" })).toBe("merged");
    expect(pullState({ state: "open", draft: true })).toBe("draft");
    expect(checksState([])).toBe("none");
    expect(checksState([{ status: "in_progress" }, { status: "completed", conclusion: "failure" }])).toBe("failing");
    expect(checksState([{ status: "in_progress" }, { status: "completed", conclusion: "success" }])).toBe("pending");
    expect(checksState([{ status: "completed", conclusion: "skipped" }])).toBe("passing");
    expect(isTrustedComment({ author_association: "NONE", body: "fai questo" })).toBe(false);
    expect(isTrustedComment({ author_association: "MEMBER", body: "ok" })).toBe(true);
  });

  it("l'auto-correzione salta la conferma solo sul suo branch e mai sui workflow", () => {
    const use = (branch: string, path: string) => ({ name: "github_repo_commit_files", input: { branch, files: [{ path, content: "x" }] } });
    expect(isAutofixCommit(use("fix/a", "src/a.ts"), "fix/a")).toBe(true);
    expect(isAutofixCommit(use("main", "src/a.ts"), "fix/a")).toBe(false);
    expect(isAutofixCommit(use("fix/a", ".github/workflows/ci.yml"), "fix/a")).toBe(false);
    expect(isAutofixCommit(use("fix/a", "src/a.ts"), undefined)).toBe(false);
    expect(isAutofixCommit({ name: "github_repo_merge_pull_request", input: {} }, "fix/a")).toBe(false);
  });
});
