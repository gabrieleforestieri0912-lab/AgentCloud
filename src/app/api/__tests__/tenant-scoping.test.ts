/**
 * Le route `credit-ledger` e `business-brain` devono usare SEMPRE l'utente
 * della sessione: un id utente passato dal client non deve mai arrivare alle
 * query (il client service-role salta le RLS).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

type Filter = [string, unknown];

const calls: { table: string; filters: Filter[]; upsert?: Record<string, unknown> }[] = [];

function fakeQuery(table: string) {
  const call: (typeof calls)[number] = { table, filters: [] };
  calls.push(call);
  const result = { data: null, error: null };
  const q: Record<string, unknown> = {
    select: () => q,
    eq: (col: string, val: unknown) => {
      call.filters.push([col, val]);
      return q;
    },
    order: () => Promise.resolve({ data: [], error: null }),
    maybeSingle: () => Promise.resolve(result),
    single: () => Promise.resolve({ data: call.upsert ?? null, error: null }),
    upsert: (row: Record<string, unknown>) => {
      call.upsert = row;
      return q;
    },
  };
  return q;
}

let sessionUser: { id: string } | null = null;

vi.mock("@/lib/supabase/server", () => ({
  getSessionUser: async () => sessionUser,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: (table: string) => fakeQuery(table) }),
}));

const ledger = await import("../credit-ledger/route");
const brain = await import("../business-brain/route");

beforeEach(() => {
  calls.length = 0;
  sessionUser = { id: "me" };
});

describe("credit-ledger", () => {
  it("rifiuta le richieste senza sessione", async () => {
    sessionUser = null;
    const res = await ledger.GET(new Request("http://x/api/credit-ledger?user=victim"));
    expect(res.status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("ignora ?user= e legge solo il registro dell'utente in sessione", async () => {
    const res = await ledger.GET(new Request("http://x/api/credit-ledger?user=victim"));
    expect(res.status).toBe(200);
    expect(calls[0].filters).toContainEqual(["tenant_id", "me"]);
    expect(calls[0].filters).not.toContainEqual(["tenant_id", "victim"]);
  });

  it("non espone più un POST per scrivere crediti", () => {
    expect((ledger as Record<string, unknown>).POST).toBeUndefined();
  });
});

describe("business-brain", () => {
  it("rifiuta GET e POST senza sessione", async () => {
    sessionUser = null;
    expect((await brain.GET(new Request("http://x/api/business-brain?user=victim"))).status).toBe(401);
    const post = new Request("http://x/api/business-brain", {
      method: "POST",
      body: JSON.stringify({ userId: "victim", projectId: "p" }),
    });
    expect((await brain.POST(post)).status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("legge solo il brain dell'utente in sessione", async () => {
    await brain.GET(new Request("http://x/api/business-brain?user=victim&project=p"));
    expect(calls[0].filters).toContainEqual(["tenant_id", "me"]);
    expect(calls[0].filters).not.toContainEqual(["tenant_id", "victim"]);
  });

  it("scrive con il tenant della sessione anche se il body dice altro", async () => {
    const post = new Request("http://x/api/business-brain", {
      method: "POST",
      body: JSON.stringify({ userId: "victim", tenant_id: "victim", projectId: "p", brandName: "B" }),
    });
    const res = await brain.POST(post);
    expect(res.status).toBe(200);
    expect(calls[0].upsert).toMatchObject({ tenant_id: "me", project_id: "p", brand_name: "B" });
  });
});
