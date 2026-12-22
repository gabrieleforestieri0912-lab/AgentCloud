import { beforeEach, describe, expect, it, vi } from "vitest";

/** Blocco lato server ai limiti di 5 ore e settimanale, con un DB finto. */

type Row = Record<string, unknown>;
let userAgents: Row[] = [];
let runs: Row[] = [];

/** Query builder minimo: applica i filtri che il codice usa davvero. */
function query(rows: Row[]) {
  let out = rows;
  const q = {
    select: () => q,
    order: () => q,
    eq: (k: string, v: unknown) => ((out = out.filter((r) => r[k] === v)), q),
    neq: (k: string, v: unknown) => ((out = out.filter((r) => r[k] !== v)), q),
    in: (k: string, v: unknown[]) => ((out = out.filter((r) => v.includes(r[k]))), q),
    gte: (k: string, v: string) => ((out = out.filter((r) => String(r[k]) >= v)), q),
    lt: (k: string, v: string) => ((out = out.filter((r) => String(r[k]) < v)), q),
    range: (a: number, b: number) => ((out = out.slice(a, b + 1)), q),
    maybeSingle: async () => ({ data: out[0] ?? null }),
    then: (resolve: (v: { data: Row[] }) => unknown) => Promise.resolve({ data: out }).then(resolve),
  };
  return q;
}
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: (t: string) => query(t === "user_agents" ? userAgents : runs) }),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => null }));

import { assertPrimaryPoolAllowed, assertRunAllowed } from "./usage-tracking";

const HOUR = 60 * 60 * 1000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
const run = (hours: number, tokens: number, slug = "a"): Row => ({
  user_id: "u",
  agent_slug: slug,
  started_at: ago(hours),
  input_tokens: tokens,
  output_tokens: 0,
});

beforeEach(() => {
  runs = [];
  // 800 token al mese: 200 a settimana, 100 ogni 5 ore.
  userAgents = [
    {
      user_id: "u",
      agent_slug: "a",
      status: "active",
      config: { poolId: "p", planId: "shopify-growth", tokenLimit: 800, periodStart: ago(72), periodEnd: ago(-600) },
    },
  ];
});

describe("limiti di 5 ore e settimanale", () => {
  it("sotto i limiti si può scrivere", async () => {
    runs = [run(1, 99)];
    expect(await assertRunAllowed("u", "a", "it")).toEqual({ allowed: true, overage: false });
    expect(await assertPrimaryPoolAllowed("u", "it")).toEqual({ allowed: true, overage: false });
  });

  it("5 ore piene: bloccati sia l'agente sia la chat generica", async () => {
    runs = [run(1.5, 60), run(1, 40, "assistant")];
    for (const check of [await assertRunAllowed("u", "a", "it"), await assertPrimaryPoolAllowed("u", "it")]) {
      expect(check).toMatchObject({ allowed: false, status: 429, code: "WINDOW_LIMIT_REACHED" });
      expect(check).toHaveProperty("message", expect.stringMatching(/queste 5 ore\. Si ricaricano tra 4 ore\.$/));
    }
  });

  it("settimana piena anche con le 5 ore libere", async () => {
    runs = [run(40, 100), run(20, 100)];
    const check = await assertRunAllowed("u", "a", "it");
    expect(check).toHaveProperty("message", expect.stringContaining("questa settimana"));
  });

  it("la demo della home e gli admin non contano", async () => {
    runs = [run(1, 500, "demo")];
    expect((await assertRunAllowed("u", "a", "it")).allowed).toBe(true);
    runs = [run(1, 500)];
    expect((await assertRunAllowed("u", "a", "it", true)).allowed).toBe(true);
  });

  it("oltre 1000 run legge tutte le pagine", async () => {
    userAgents[0].config = { ...(userAgents[0].config as Row), tokenLimit: 8_400 };
    runs = Array.from({ length: 1050 }, () => run(1, 1));
    expect((await assertRunAllowed("u", "a", "it")).allowed).toBe(false);
  });

  it("a budget mensile finito resta il messaggio del mese", async () => {
    runs = [run(1, 800)];
    expect(await assertRunAllowed("u", "a", "it")).toMatchObject({ code: "LIMIT_EXCEEDED" });
  });
});
