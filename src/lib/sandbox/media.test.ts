import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import type { Sandbox } from "@vercel/sandbox";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const guard = vi.hoisted(() => ({ open: vi.fn(), state: "running" }));
vi.mock("@/lib/rate-limit", () => ({
  RATE_LIMIT_WINDOWS: { MINUTE_MS: 60_000, HOUR_MS: 3_600_000 },
  rateLimit: vi.fn(async () => ({ allowed: true, retryAfterSeconds: 0 })),
}));
vi.mock("./guard", async (original) => ({
  ...(await original<typeof import("./guard")>()),
  requireSandbox: vi.fn(async (id: string) => ({ ok: true, userId: "u1", conversationId: id })),
}));
vi.mock("./runtime", async (original) => ({
  ...(await original<typeof import("./runtime")>()),
  openSandbox: guard.open,
  peekSandbox: vi.fn(async () => ({ state: guard.state, expiresAt: null })),
}));

import { GET as media } from "@/app/api/sandbox/media/route";
import { POST as upload } from "@/app/api/sandbox/upload/route";
import { runJob } from "./media";
import { MEDIA_PART_BYTES, mediaType, uploadPath } from "./media-types";
import { WORKSPACE_DIR } from "./paths";

/** Una sandbox finta che esegue davvero i comandi, in una cartella temporanea. */
let dir: string;
let sb: Sandbox;
/** Ogni comando avvia bash, che su Windows richiede quasi un secondo. */
const SLOW = { timeout: 30_000 };
const local = (s: string) => s.replaceAll(WORKSPACE_DIR, dir);

beforeEach(() => {
  // Barre normali anche su Windows: bash perde quelle rovesciate, Node accetta entrambe.
  dir = mkdtempSync(join(tmpdir(), "agentcloud-media-")).replaceAll("\\", "/");
  sb = {
    extendTimeout: async () => {},
    runCommand: ({ cmd, args, detached }: { cmd: string; args: string[]; detached?: boolean }) =>
      new Promise((resolve) => {
        // Un lavoro staccato parte con calma, come può capitare sulla macchina vera.
        const run = detached ? args.with(-1, `sleep 0.3; ${args.at(-1)}`) : args;
        const child = spawn(cmd, run.map(local), { cwd: dir });
        let out = "";
        child.stdout.on("data", (d) => (out += d));
        const done = (exitCode: number) => ({ exitCode, stdout: async () => out, stderr: async () => "" });
        if (detached) resolve(done(0));
        child.on("close", (code) => resolve(done(code ?? 1)));
      }),
    writeFiles: async (files: { path: string; content: Buffer }[]) => {
      for (const f of files) {
        mkdirSync(dirname(local(f.path)), { recursive: true });
        writeFileSync(local(f.path), f.content);
      }
    },
    readFile: async ({ path }: { path: string }) => {
      const { Readable } = await import("node:stream");
      return Readable.from([readFileSync(local(path))]);
    },
  } as unknown as Sandbox;
  guard.open.mockResolvedValue(sb);
  guard.state = "running";
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const url = (path: string, q: Record<string, string>) => `http://x/api/sandbox/${path}?${new URLSearchParams({ conversationId: "c1", ...q })}`;

describe("caricamento di video e audio", () => {
  it("nomi sicuri, senza sovrascritture", () => {
    expect(uploadPath("../../Città d'Estate.MOV", "ab12cd34")).toBe("uploads/citta-d-estate-ab12cd34.mov");
    expect(uploadPath("🎬.mp4", "ab12cd34")).toBe("uploads/media-ab12cd34.mp4");
    expect(mediaType("x.constructor")).toBeNull();
    expect(mediaType("a.sh")).toBeNull();
  });

  it("riunisce i pezzi in ordine; se ne manca uno il file non nasce", SLOW, async () => {
    const data = Buffer.alloc(MEDIA_PART_BYTES + 5, 1);
    data.fill(2, MEDIA_PART_BYTES);
    const q = { id: "ab12cd34", name: "Clip.mp4", size: String(data.length) };
    const send = (part: number) =>
      upload(new Request(url("upload", { ...q, part: String(part) }), { method: "POST", body: data.subarray(part * MEDIA_PART_BYTES, (part + 1) * MEDIA_PART_BYTES) }));
    expect((await send(1)).status).toBe(200);
    expect((await upload(new Request(url("upload", q), { method: "POST" }))).status).toBe(409);
    await send(1);
    await send(0);
    const done = await upload(new Request(url("upload", q), { method: "POST" }));
    expect(await done.json()).toEqual({ path: "uploads/clip-ab12cd34.mp4" });
    expect(readFileSync(join(dir, "uploads/clip-ab12cd34.mp4")).equals(data)).toBe(true);
  });

  it("rifiuta formati, dimensioni e pezzi fuori limite", async () => {
    const q = { id: "ab12cd34", name: "a.mp4", size: "10", part: "0" };
    for (const bad of [{ name: "a.sh" }, { id: "../x" }, { size: String(201 * 1024 * 1024) }, { part: "1" }, { part: "-1" }]) {
      expect((await upload(new Request(url("upload", { ...q, ...bad }), { method: "POST", body: "x" }))).status).toBe(400);
    }
  });
});

describe("lettura dei video", () => {
  const get = (path: string) => media(new Request(url("media", { path })));
  it("consegna un video e niente fuori dalle cartelle dei media", SLOW, async () => {
    mkdirSync(join(dir, "videos"));
    writeFileSync(join(dir, "videos/a-v1.mp4"), "film");
    writeFileSync(join(dir, "segreto.mp4"), "no");
    const ok = await get("videos/a-v1.mp4");
    expect(ok.headers.get("content-type")).toBe("video/mp4");
    expect(await ok.text()).toBe("film");
    for (const path of ["segreto.mp4", "videos/manca.mp4", "videos/../segreto.mp4"]) expect((await get(path)).status).toBe(404);
    expect((await get("../../etc/passwd")).status).not.toBe(200);
  });
  it("dice `gone` se la chat è scaduta, senza ricrearla", async () => {
    guard.state = "none";
    guard.open.mockClear();
    expect((await get("videos/a-v1.mp4")).status).toBe(404);
    expect(guard.open).not.toHaveBeenCalled();
  });
});

describe("runJob", SLOW, () => {
  it("un lavoro più lungo della risposta riprende senza ripartire", async () => {
    // Finisce solo quando il test crea `fine`: l'esito non dipende dalla velocità della macchina.
    const command = "bash -c 'echo via >> starts; for i in $(seq 200); do [ -e fine ] && break; sleep 0.1; done; echo fatto'";
    expect(await runJob(sb, "render-1", command, { waitMs: 0 })).toMatchObject({ done: false });
    expect(await runJob(sb, "render-1", command, { waitMs: 0 })).toMatchObject({ done: false });
    writeFileSync(join(dir, "fine"), "");
    expect(await runJob(sb, "render-1", command, { waitMs: 20_000 })).toEqual({ done: true, ok: true, log: "fatto" });
    expect(readFileSync(join(dir, "starts"), "utf8")).toBe("via\n");
  });
  it("un lavoro che finisce durante il controllo non perde il testo", async () => {
    // Il lavoro termina subito dopo la lettura del log, dentro lo stesso controllo.
    const race = `tail() { command tail "$@"; touch fine; for i in $(seq 200); do [ -e .video/jobs/r.exit ] && break; sleep 0.1; done; }; `;
    const { runCommand } = sb as unknown as { runCommand: (c: { cmd: string; args: string[] }) => Promise<unknown> };
    Object.assign(sb, {
      runCommand: (c: { cmd: string; args: string[] }) =>
        runCommand(c.args.at(-1)?.includes("tail -c") ? { ...c, args: c.args.with(-1, race + c.args.at(-1)) } : c),
    });
    const command = "bash -c 'for i in $(seq 200); do [ -e fine ] && break; sleep 0.1; done; echo fatto'";
    expect(await runJob(sb, "r", command, { waitMs: 20_000 })).toEqual({ done: true, ok: true, log: "fatto" });
  });
  it("riporta gli errori del comando", async () => {
    expect(await runJob(sb, "x", "bash -c 'echo rotto; exit 3'", { waitMs: 20_000 })).toEqual({ done: true, ok: false, log: "rotto" });
  });
});
