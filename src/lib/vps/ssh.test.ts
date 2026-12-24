import { generateKeyPairSync } from "node:crypto";
import type { AddressInfo } from "node:net";
import { Server } from "ssh2";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// Il server di prova sta su 127.0.0.1, che in produzione è vietato.
const guard = vi.hoisted(() => ({ blocked: false }));
vi.mock("@/lib/integrations/safe-url", () => ({ isBlockedIp: () => guard.blocked }));

import { executeVpsCommand } from "@/lib/agents/vps-tools";
import { toolRequiresConfirmation } from "@/lib/agents/tool-confirmation";
import { parseVpsTarget, runOnVps, type VpsTarget } from "./ssh";

const pem = () =>
  generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs1", format: "pem" },
    publicKeyEncoding: { type: "pkcs1", format: "pem" },
  }).privateKey;

let server: Server;
let target: VpsTarget;
const commands: string[] = [];

beforeAll(async () => {
  server = new Server({ hostKeys: [pem()] }, (client) => {
    client.on("error", () => {});
    client.on("authentication", (ctx) => {
      if (ctx.method === "password" && ctx.password === "giusta") return ctx.accept();
      if (ctx.method === "publickey" && ctx.username === "deploy") return ctx.accept();
      ctx.reject(["password", "publickey"]);
    });
    client.on("ready", () =>
      client.on("session", (accept) =>
        accept().on("exec", (acceptExec, _reject, info) => {
          commands.push(info.command);
          const stream = acceptExec();
          if (info.command === "sleep") return;
          if (info.command === "long") stream.write("x".repeat(20_000));
          stream.write("però ");
          stream.stderr.write("avviso");
          stream.exit(info.command === "fail" ? 3 : 0);
          stream.end();
        }),
      ),
    );
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  target = { host: "127.0.0.1", port, username: "root", auth: "password", secret: "giusta" };
});
afterAll(() => {
  server.close();
});

describe("VPS via SSH", () => {
  it("esegue il comando e riporta output, errori, codice e impronta", async () => {
    const ok = await runOnVps(target, "fail");
    expect(ok).toMatchObject({ exitCode: 3, timedOut: false });
    expect(ok.output).toContain("però");
    expect(ok.output).toContain("avviso");
    expect(ok.fingerprint).toMatch(/^SHA256:/);
    expect((await runOnVps({ ...target, fingerprint: ok.fingerprint }, "true")).exitCode).toBe(0);
    expect((await runOnVps(target, "long")).output.length).toBe(8_000);
  });

  it("accede con la chiave privata", async () => {
    const secret = pem();
    expect(parseVpsTarget({ host: "1.2.3.4", username: "deploy", auth: "key", secret }).auth).toBe("key");
    expect((await runOnVps({ ...target, username: "deploy", auth: "key", secret }, "true")).exitCode).toBe(0);
  });

  it("si ferma se il server è cambiato, senza mandare nulla", async () => {
    const before = commands.length;
    await expect(runOnVps({ ...target, fingerprint: "SHA256:altro" }, "true")).rejects.toMatchObject({ code: "host_changed" });
    expect(commands.length).toBe(before);
  });

  it("distingue credenziali sbagliate, server assente e indirizzo privato", async () => {
    await expect(runOnVps({ ...target, secret: "sbagliata" }, "true")).rejects.toMatchObject({ code: "auth" });
    await expect(runOnVps({ ...target, port: 1 }, "true")).rejects.toMatchObject({ code: "unreachable" });
    guard.blocked = true;
    await expect(runOnVps(target, "true")).rejects.toMatchObject({ code: "unreachable" });
    guard.blocked = false;
  });

  it("un comando troppo lungo o interrotto non risulta riuscito", async () => {
    expect(await runOnVps(target, "sleep", { timeoutMs: 100 })).toMatchObject({ exitCode: null, timedOut: true });
    const abort = new AbortController();
    setTimeout(() => abort.abort(), 300);
    expect(await runOnVps(target, "sleep", { signal: abort.signal })).toMatchObject({ exitCode: null, timedOut: false });
  });

  it.each([
    { host: "localhost" },
    { host: "http://1.2.3.4" },
    { host: "" },
    { port: 0 },
    { port: 70_000 },
    { username: "-oProxy" },
    { secret: "" },
  ])("rifiuta dati non validi: %o", (wrong) => {
    const good = { host: "1.2.3.4", port: "22", username: "root", secret: "x" };
    expect(parseVpsTarget(good).port).toBe(22);
    expect(() => parseVpsTarget({ ...good, ...wrong })).toThrow("invalid");
  });

  it("rifiuta una chiave non valida", () => {
    expect(() => parseVpsTarget({ host: "1.2.3.4", username: "root", auth: "key", secret: "no" })).toThrow("key");
  });

  it("lo strumento chiede sempre conferma e non mostra il segreto", async () => {
    expect(toolRequiresConfirmation("vps_exec")).toBe(true);
    const text = await executeVpsCommand({ ...target, secret: "sbagliata" }, { command: "true" }, { timeoutMs: 60_000 });
    expect(text).toMatch(/^Error: .*refused/);
    expect(text).not.toContain("sbagliata");
  });
});
