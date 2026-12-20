import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const deps = vi.hoisted(() => ({
  user: null as null | { id: string; email: string },
  admin: false,
  subscribed: false,
}));

vi.mock("@/lib/supabase/server", () => ({ getSessionUser: vi.fn(async () => deps.user) }));
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: vi.fn(async () => deps.admin) }));
vi.mock("./subscription", () => ({ hasActiveSubscription: vi.fn(async () => deps.subscribed) }));

import { requireSandbox } from "./guard";

describe("requireSandbox", () => {
  beforeEach(() => {
    process.env.AGENT_SANDBOX = "on";
    deps.user = { id: "u1", email: "a@b.c" };
    deps.admin = false;
    deps.subscribed = true;
  });
  afterEach(() => {
    delete process.env.AGENT_SANDBOX;
  });

  it("404 se la funzione è spenta", async () => {
    delete process.env.AGENT_SANDBOX;
    const r = await requireSandbox("c1");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.response.status).toBe(404);
  });

  it("401 senza sessione", async () => {
    deps.user = null;
    const r = await requireSandbox("c1");
    if (r.ok) throw new Error("expected denial");
    expect(r.response.status).toBe(401);
  });

  it("403 con motivo plan per chi non è abbonato", async () => {
    deps.subscribed = false;
    const r = await requireSandbox("c1");
    if (r.ok) throw new Error("expected denial");
    expect(r.response.status).toBe(403);
    expect(await r.response.json()).toMatchObject({ reason: "plan" });
  });

  it("400 con un id di conversazione non valido", async () => {
    const r = await requireSandbox("a/b");
    if (r.ok) throw new Error("expected denial");
    expect(r.response.status).toBe(400);
  });

  it("403 ghost se la chat è in modalità Ghost", async () => {
    const r = await requireSandbox("c1", { ephemeral: true });
    if (r.ok) throw new Error("expected denial");
    expect(r.response.status).toBe(403);
    expect(await r.response.json()).toMatchObject({ reason: "ghost" });
  });

  it("ammette un admin senza abbonamento", async () => {
    deps.subscribed = false;
    deps.admin = true;
    expect(await requireSandbox("c1")).toEqual({ ok: true, userId: "u1", conversationId: "c1" });
  });
});
