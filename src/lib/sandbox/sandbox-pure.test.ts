import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import { isValidConversationId, sandboxNameFor, userHash } from "./naming";
import { SandboxPathError, WORKSPACE_DIR, resolveWorkspacePath } from "./paths";
import { parseGitChanges } from "./git-changes";
import { isActiveSubscriptionRow, sandboxAccess } from "./access";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

describe("naming", () => {
  it("accetta solo id di conversazione semplici", () => {
    expect(isValidConversationId("abc_DEF-1")).toBe(true);
    expect(isValidConversationId("")).toBe(false);
    expect(isValidConversationId("a/b")).toBe(false);
    expect(isValidConversationId("x".repeat(65))).toBe(false);
    expect(isValidConversationId(42)).toBe(false);
  });

  it("deriva il nome dalla hash dell'utente", () => {
    expect(userHash("u1")).toBe(sha("u1").slice(0, 12));
    expect(sandboxNameFor("u1", "c1")).toBe(`ac-${sha("u1").slice(0, 12)}-c1`);
    expect(sandboxNameFor("u2", "c1")).not.toBe(sandboxNameFor("u1", "c1"));
  });
});

describe("resolveWorkspacePath", () => {
  it("risolve percorsi relativi e assoluti dentro il workspace", () => {
    expect(resolveWorkspacePath("src/a.ts")).toBe(`${WORKSPACE_DIR}/src/a.ts`);
    expect(resolveWorkspacePath(`${WORKSPACE_DIR}/x`)).toBe(`${WORKSPACE_DIR}/x`);
    expect(resolveWorkspacePath("")).toBe(WORKSPACE_DIR);
    expect(resolveWorkspacePath(".")).toBe(WORKSPACE_DIR);
  });

  it("rifiuta i percorsi che escono dal workspace", () => {
    for (const bad of ["../x", "/etc/passwd", "a/../../x", "a\u0000b", `${WORKSPACE_DIR}-evil/x`]) {
      expect(() => resolveWorkspacePath(bad), bad).toThrow(SandboxPathError);
    }
  });
});

describe("parseGitChanges", () => {
  it("unisce numstat e name-status rispetto alla base", () => {
    const changes = parseGitChanges(
      "3\t1\tsrc/a.ts\n-\t-\timg.png\n2\t0\tnew.txt\n0\t4\told.txt\n",
      "M\tsrc/a.ts\nA\timg.png\nA\tnew.txt\nD\told.txt\n",
    );
    expect(changes).toEqual([
      { path: "img.png", status: "added", added: null, removed: null, binary: true },
      { path: "new.txt", status: "added", added: 2, removed: 0, binary: false },
      { path: "old.txt", status: "deleted", added: 0, removed: 4, binary: false },
      { path: "src/a.ts", status: "modified", added: 3, removed: 1, binary: false },
    ]);
  });

  it("riconosce le rinomine", () => {
    const changes = parseGitChanges("2\t0\told => new\n", "R100\told\tnew\n");
    expect(changes).toEqual([{ path: "new", status: "renamed", added: 2, removed: 0, binary: false }]);
  });

  it("restituisce vuoto senza modifiche", () => {
    expect(parseGitChanges("", "")).toEqual([]);
  });
});

describe("sandboxAccess", () => {
  const base = { enabled: true, userId: "u1", ephemeral: false, demo: false, isAdmin: false, activeSubscription: true };

  it("controlla nell'ordine interruttore, utente, ghost, demo, piano", () => {
    expect(sandboxAccess({ ...base, enabled: false, userId: null })).toEqual({ allowed: false, reason: "disabled" });
    expect(sandboxAccess({ ...base, userId: null })).toEqual({ allowed: false, reason: "anonymous" });
    expect(sandboxAccess({ ...base, ephemeral: true })).toEqual({ allowed: false, reason: "ghost" });
    expect(sandboxAccess({ ...base, demo: true })).toEqual({ allowed: false, reason: "demo" });
    expect(sandboxAccess({ ...base, activeSubscription: false })).toEqual({ allowed: false, reason: "plan" });
  });

  it("ammette abbonati e admin", () => {
    expect(sandboxAccess(base)).toEqual({ allowed: true });
    expect(sandboxAccess({ ...base, activeSubscription: false, isAdmin: true })).toEqual({ allowed: true });
  });
});

describe("isActiveSubscriptionRow", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  it("solo active e non scaduto", () => {
    expect(isActiveSubscriptionRow({ status: "active", current_period_end: null }, now)).toBe(true);
    expect(isActiveSubscriptionRow({ status: "active", current_period_end: "2027-01-01T00:00:00Z" }, now)).toBe(true);
    expect(isActiveSubscriptionRow({ status: "active", current_period_end: "2026-12-01T00:00:00Z" }, now)).toBe(false);
    expect(isActiveSubscriptionRow({ status: "past_due", current_period_end: null }, now)).toBe(false);
    expect(isActiveSubscriptionRow({ status: "canceled", current_period_end: null }, now)).toBe(false);
  });
});
