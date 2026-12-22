import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runAgent } from "../../desktop/src/main/artifact-agents";
import {
  APP_CSP,
  agentMessages,
  canGrant,
  isShortcutAllowed,
  parseInstallLink,
  parseRegistry,
  parseRemoteApp,
  planUpdate,
  sessionTier,
} from "../../desktop/src/main/artifact-policy";
import { ArtifactStorage } from "../../desktop/src/main/artifact-storage";
import { installLink } from "./artifact-apps";
import { HTML_PREVIEW_CSP } from "./chat-files";

const ID = "3f2b8c1e-0000-4000-8000-1234567890ab";
const app = {
  id: ID, title: "Demo", version: 2, tier: "app" as const, authorId: "u1", userId: "u1", installedAt: "", commands: [],
};

describe("link e dati in ingresso", () => {
  it("legge il link che crea il web e nessun altro", () => {
    expect(parseInstallLink(installLink(ID))).toBe(ID);
    for (const bad of ["agentcloud://auth?code=x", `https://install?artifactId=${ID}`, "agentcloud://install?artifactId=../x", "x"]) {
      expect(parseInstallLink(bad)).toBeNull();
    }
  });
  it("rifiuta risposte incomplete, di un'altra app o con un livello inventato", () => {
    const remote = { id: ID, title: "Demo", content: "x", version: 1, requestedPermissions: "app", authorId: "u1" };
    expect(parseRemoteApp(remote, ID)?.tier).toBe("app");
    for (const bad of [{ ...remote, id: "altro" }, { ...remote, requestedPermissions: "root" }, { ...remote, version: "1" }, null]) {
      expect(parseRemoteApp(bad, ID)).toBeNull();
    }
  });
  it("il registro su disco scarta le voci non valide: l'id diventa un percorso", () => {
    expect(parseRegistry([app, { ...app, id: "../../etc" }, { ...app, tier: "root" }, null])).toEqual([app]);
    expect(parseRegistry({})).toEqual([]);
  });
  it("la CSP è la stessa delle anteprime in chat", () => {
    expect(APP_CSP).toBe(HTML_PREVIEW_CSP);
  });
});

describe("permessi", () => {
  it.each([
    [{ version: 2, tier: "full" }, "none"],
    [{ version: 3, tier: "app" }, "silent"],
    [{ version: 3, tier: "default" }, "silent"],
    [{ version: 3, tier: "full" }, "approve"],
  ] as const)("aggiornamento %o → %s", (remote, plan) => {
    expect(planUpdate(app, remote)).toBe(plan);
  });
  it("un aumento rifiutato non si richiede finché non esce una versione nuova", () => {
    const declined = { ...app, declinedVersion: 3 };
    expect(planUpdate(declined, { version: 3, tier: "full" })).toBe("none");
    expect(planUpdate(declined, { version: 4, tier: "full" })).toBe("approve");
  });
  it("full solo per l'autore collegato", () => {
    expect(canGrant("full", "u1", "u2")).toBe(false);
    expect(canGrant("app", "u1", "u2")).toBe(true);
    const full = { ...app, tier: "full" as const };
    expect(sessionTier(full, { status: "user", userId: "u1" })).toBe("full");
    expect(sessionTier(full, { status: "offline" })).toBe("full");
    expect(sessionTier(full, { status: "signed_out" })).toBe("app");
    expect(sessionTier(full, { status: "user", userId: "u2" })).toBeNull();
    expect(sessionTier({ ...full, authorId: "u9" }, { status: "offline" })).toBe("app");
  });
  it.each([
    ["CommandOrControl+Shift+K", true],
    ["Alt+Shift+F5", true],
    ["CommandOrControl+C", false],
    ["Shift+Shift+K", false],
    ["K", false],
    ["Ctrl+Alt+Delete", false],
    [null, false],
  ])("scorciatoia %s → %s", (accelerator, ok) => {
    expect(isShortcutAllowed(accelerator)).toBe(ok);
  });
});

describe("agents.run", () => {
  it("accetta solo testo e messaggi, e scarta ogni altro campo", () => {
    expect(agentMessages("ciao")).toEqual([{ role: "user", content: "ciao" }]);
    expect(agentMessages({ messages: [{ role: "user", content: "a", token: "x" }], approval: { token: "t" } })).toEqual([
      { role: "user", content: "a" },
    ]);
    for (const bad of ["", {}, null, { messages: [{ role: "system", content: "a" }] }, { messages: [{ role: "assistant", content: "a" }] }, "x".repeat(200_001)]) {
      expect(agentMessages(bad)).toBeNull();
    }
  });

  const sse = (...events: object[]) => new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""));
  const pending = { type: "tool_confirm", toolName: "gmail_send", toolInput: {}, token: "t" };

  it("riprende con il token solo se l'utente approva", async () => {
    const post = vi.fn().mockResolvedValueOnce(sse({ type: "text", content: "a" }, pending)).mockResolvedValueOnce(sse({ type: "text", content: "b" }));
    expect(await runAgent("x", [], post, async () => true)).toEqual({ ok: true, text: "ab" });
    expect(post.mock.calls[1][0]).toMatchObject({ approval: { token: "t" } });

    const refused = vi.fn().mockResolvedValue(sse(pending));
    expect(await runAgent("x", [], refused, async () => false)).toMatchObject({ ok: false });
    expect(refused).toHaveBeenCalledTimes(1);
  });
  it("riporta gli errori del server", async () => {
    const result = await runAgent("x", [], async () => Response.json({ error: "Crediti finiti" }, { status: 402 }), async () => true);
    expect(result).toEqual({ ok: false, text: "", error: "Crediti finiti" });
  });
});

describe("ArtifactStorage", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "artifact-storage-"));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it("legge, elenca, elimina e ritrova i dati dopo un riavvio", async () => {
    const storage = new ArtifactStorage(dir);
    expect(await storage.get("a")).toBeNull();
    await storage.set("a", { n: 1 });
    await storage.set("../../fuori", "x");
    expect((await readdir(dir)).every((f) => /^[0-9a-f]{64}\.json$/.test(f))).toBe(true);
    const reopened = new ArtifactStorage(dir);
    expect(await reopened.get("a")).toEqual({ n: 1 });
    expect((await reopened.keys()).sort()).toEqual(["../../fuori", "a"]);
    await reopened.delete("a");
    expect(await reopened.get("a")).toBeNull();
    expect(() => reopened.set("a", undefined)).toThrow("JSON");
  });
  it("il tetto vale sul totale, anche con scritture insieme e dopo un riavvio", async () => {
    const storage = new ArtifactStorage(dir, 200);
    const results = await Promise.allSettled(["a", "b", "c"].map((k) => storage.set(k, "x".repeat(80))));
    expect(results.map((r) => r.status)).toEqual(["fulfilled", "rejected", "rejected"]);
    await expect(new ArtifactStorage(dir, 200).set("d", "x".repeat(150))).rejects.toThrow("quota");
    await storage.set("a", "y"); // sovrascrivere libera spazio
    expect(await storage.get("a")).toBe("y");
  });
});
