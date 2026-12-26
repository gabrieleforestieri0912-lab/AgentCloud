import { expect, it, vi } from "vitest";

const row = (agent_slug: string, planId: string, sub: string, tokenLimit: number) => ({
  agent_slug, status: "active", stripe_subscription_id: sub, stripe_customer_id: null, current_period_end: null,
  config: { planId, poolId: sub, tokenLimit, periodStart: "2026-12-01T00:00:00Z", periodEnd: "2099-01-01T00:00:00Z" },
});
const tables: Record<string, Record<string, unknown>[]> = {
  user_agents: [row("seo-agent", "shopify-starter", "sub_small", 1_000_000), row("ads-agent", "shopify-growth", "sub_big", 5_000_000)],
  agent_runs: [
    { agent_slug: "assistant", input_tokens: 40_000, output_tokens: 2_000 },
    { agent_slug: "ads-agent", input_tokens: 10_000, output_tokens: 0 },
    { agent_slug: "seo-agent", input_tokens: 5_000, output_tokens: 0 },
  ],
};
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      let data = tables[table];
      const q = {
        select: () => q, eq: () => q, gte: () => q, lt: () => q, order: () => q,
        // Come Supabase: mai più di 1000 righe per richiesta.
        range: (from: number, to: number) => Promise.resolve({ data: data.slice(from, Math.min(to + 1, from + 1000)) }),
        in: (key: string, values: string[]) => ((data = data.filter((r) => values.includes(r[key] as string))), q),
        then: (resolve: (v: unknown) => unknown) => Promise.resolve({ data }).then(resolve),
      };
      return q;
    },
  }),
}));

import { getPrimaryTokenPool, getTokenPoolsForUser } from "./token-pool";

it("i messaggi all'assistente scalano i crediti del piano più grande, una volta sola", async () => {
  expect((await getTokenPoolsForUser("u1")).map((p) => [p.poolId, p.used])).toEqual([["sub_big", 52_000], ["sub_small", 5_000]]);
  expect((await getPrimaryTokenPool("u1"))?.used).toBe(52_000);
});

it("conta tutte le esecuzioni del mese, anche oltre le 1000", async () => {
  const before = tables.agent_runs;
  tables.agent_runs = Array.from({ length: 2300 }, () => ({ agent_slug: "seo-agent", input_tokens: 100, output_tokens: 0 }));
  const small = (await getTokenPoolsForUser("u1")).find((p) => p.poolId === "sub_small");
  tables.agent_runs = before;
  expect(small?.used).toBe(230_000);
});
