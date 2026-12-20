import { beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => {
  class APIError extends Error {
    response: { status: number };
    constructor(status: number, message = "api error") {
      super(message);
      this.response = { status };
    }
  }
  class StreamError extends Error {
    code = "stream";
  }
  return {
    APIError,
    StreamError,
    Sandbox: { getOrCreate: vi.fn(), get: vi.fn(), list: vi.fn() },
  };
});

vi.mock("@vercel/sandbox", () => sdk);
vi.mock("@/lib/rate-limit", () => ({
  RATE_LIMIT_WINDOWS: { MINUTE_MS: 60_000, HOUR_MS: 3_600_000 },
  rateLimit: vi.fn(async () => ({ allowed: true, retryAfterSeconds: 0 })),
}));

import type { Sandbox } from "@vercel/sandbox";
import { SandboxBusyError, openSandbox, runCommand, type SandboxEvent } from "./runtime";

type Log = { stream: "stdout" | "stderr"; data: string };

function fakeCommand(logs: Log[], exitCode: number, opts: { throwAfterLogs?: Error; neverEnds?: boolean } = {}) {
  return {
    cmdId: "cmd_1",
    async *logs() {
      for (const l of logs) yield l;
      if (opts.throwAfterLogs) throw opts.throwAfterLogs;
      if (opts.neverEnds) await new Promise(() => {});
    },
    wait: vi.fn(async () => ({ exitCode })),
    kill: vi.fn(async () => {}),
  };
}

function fakeSandbox(cmd: ReturnType<typeof fakeCommand>) {
  return {
    runCommand: vi.fn(async () => cmd),
    extendTimeout: vi.fn(async () => {}),
    expiresAt: new Date(Date.now() + 60_000),
  } as unknown as Sandbox;
}

describe("runCommand", () => {
  let events: SandboxEvent[];
  const emit = (e: SandboxEvent) => events.push(e);
  beforeEach(() => {
    events = [];
  });

  it("emette running, l'output e done", async () => {
    const sb = fakeSandbox(fakeCommand([{ stream: "stdout", data: "ciao\n" }], 0));
    const result = await runCommand(sb, "echo ciao", { origin: "agent", emit });
    expect(result).toMatchObject({ id: "cmd_1", exitCode: 0, status: "done", tail: "ciao\n" });
    expect(events.map((e) => (e.type === "sandbox_command" ? e.status : "out"))).toEqual(["running", "out", "done"]);
    expect(events[0]).toMatchObject({ command: "echo ciao", origin: "agent" });
  });

  it("segna failed con exit code diverso da zero", async () => {
    const sb = fakeSandbox(fakeCommand([], 2));
    const result = await runCommand(sb, "false", { origin: "user", emit });
    expect(result.status).toBe("failed");
    expect(result.exitCode).toBe(2);
  });

  it("restituisce al modello solo gli ultimi 8000 caratteri", async () => {
    const big = "a".repeat(19_999) + "Z";
    const sb = fakeSandbox(fakeCommand([{ stream: "stdout", data: big }], 0));
    const result = await runCommand(sb, "yes", { origin: "agent", emit });
    expect(result.tail.length).toBe(8000);
    expect(result.tail.endsWith("Z")).toBe(true);
  });

  it("una sandbox fermata a metà dà interrupted, senza eccezioni", async () => {
    const sb = fakeSandbox(fakeCommand([{ stream: "stdout", data: "x" }], 0, { throwAfterLogs: new sdk.StreamError("stopped") }));
    const result = await runCommand(sb, "sleep 100", { origin: "agent", emit });
    expect(result.status).toBe("interrupted");
    expect(events.at(-1)).toMatchObject({ type: "sandbox_command", status: "interrupted" });
  });

  it("in background ritorna senza aspettare la fine", async () => {
    vi.useFakeTimers();
    const cmd = fakeCommand([{ stream: "stdout", data: "listening\n" }], 0, { neverEnds: true });
    const sb = fakeSandbox(cmd);
    const pending = runCommand(sb, "npm run dev", { origin: "agent", background: true, emit });
    await vi.advanceTimersByTimeAsync(5_000);
    const result = await pending;
    vi.useRealTimers();
    expect(result.status).toBe("background");
    expect(cmd.wait).not.toHaveBeenCalled();
    expect(result.tail).toContain("listening");
  });
});

describe("openSandbox", () => {
  it("traduce i rifiuti di quota di Vercel in SandboxBusyError", async () => {
    sdk.Sandbox.get.mockRejectedValue(new sdk.APIError(404));
    sdk.Sandbox.list.mockResolvedValue({ toArray: async () => [] });
    sdk.Sandbox.getOrCreate.mockRejectedValue(new sdk.APIError(429, "concurrency limit"));
    await expect(openSandbox("u1", "c1")).rejects.toBeInstanceOf(SandboxBusyError);
  });
});
