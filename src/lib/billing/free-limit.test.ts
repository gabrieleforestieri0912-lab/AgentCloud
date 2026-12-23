import { describe, expect, it, vi } from "vitest";

const runs = [
  { input_tokens: 9_000, output_tokens: 95 }, // la più recente
  { input_tokens: null, output_tokens: null },
  { input_tokens: 4_000, output_tokens: 0 },
];
const query = {
  select: () => query,
  eq: () => query,
  gte: () => query,
  order: async () => ({ data: runs }),
};
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: () => query }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

import { getFreeCreditsUsedSince } from "./free-limit";

describe("getFreeCreditsUsedSince", () => {
  it("1 credito ogni 1.000 token, arrotondato per eccesso e mai zero", async () => {
    expect(await getFreeCreditsUsedSince("user-1", new Date())).toBe(10 + 1 + 4);
  });

  it("conta solo le run non coperte dalla prova", async () => {
    expect(await getFreeCreditsUsedSince("user-1", new Date(), 1)).toBe(10);
    expect(await getFreeCreditsUsedSince("user-1", new Date(), 0)).toBe(0);
  });
});
