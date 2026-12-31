import { createHash, randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

type Row = { id: string; user_id: string; name: string; key_hash: string; revoked_at: string | null; agent_slug: string | null };
const { state } = vi.hoisted(() => ({
  state: { user: null as null | { id: string; email: string }, keys: [] as Row[], owned: [] as string[] },
}));

vi.mock("@/lib/supabase/server", () => ({ getSessionUser: async () => state.user }));
vi.mock("@/lib/agents/ownership", () => ({ getOwnedAgentSlugs: async () => state.owned }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    auth: { admin: { getUserById: async (id: string) => ({ data: { user: { id, email: "a@b.c" } } }) } },
    from: () => {
      const tests: ((r: Row) => boolean)[] = [];
      let patch: Partial<Row> | null = null;
      let inserted: Row | null = null;
      const hits = () => state.keys.filter((r) => tests.every((t) => t(r)));
      const b = {
        insert: (row: Omit<Row, "id" | "revoked_at">) => {
          inserted = { revoked_at: null, ...row, id: `k${state.keys.length}` };
          state.keys.push(inserted);
          return b;
        },
        update: (p: Partial<Row>) => ((patch = p), b),
        select: () => b,
        eq: (k: keyof Row, v: unknown) => (tests.push((r) => r[k] === v), b),
        neq: (k: keyof Row, v: unknown) => (tests.push((r) => r[k] !== v), b),
        in: (k: keyof Row, v: unknown[]) => (tests.push((r) => v.includes(r[k])), b),
        is: (k: keyof Row, v: unknown) => (tests.push((r) => r[k] === v), b),
        single: async () => ({ data: inserted, error: null }),
        maybeSingle: async () => ({ data: hits()[0] ?? null, error: null }),
        then: (ok: (v: unknown) => unknown, no: (e: unknown) => unknown) => {
          const rows = hits();
          if (patch) rows.forEach((r) => Object.assign(r, patch));
          return Promise.resolve({ data: rows, error: null }).then(ok, no);
        },
      };
      return b;
    },
  }),
}));

vi.stubEnv("INTEGRATIONS_STATE_SECRET", "test-secret");
vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.agentcloud.agency");

const { POST: authorize } = await import("@/app/api/connect/authorize/route");
const { POST: exchange, DELETE: revoke } = await import("@/app/api/connect/token/route");
const { GET: listAgents } = await import("@/app/api/v1/agents/route");
const { buildSignedUrlToken } = await import("@/lib/integrations/state");

const SITE = "https://www.agentcloud.agency";
const pkce = () => {
  const verifier = randomBytes(32).toString("base64url");
  return { verifier, challenge: createHash("sha256").update(verifier).digest("base64url") };
};
const consent = (fields: Record<string, string>, origin = SITE) =>
  authorize(
    new NextRequest(`${SITE}/api/connect/authorize`, {
      method: "POST",
      headers: { origin },
      body: new URLSearchParams(fields),
    }),
  );
const redeem = async (code: string, code_verifier: string) => {
  const res = await exchange(
    new NextRequest(`${SITE}/api/connect/token`, { method: "POST", body: JSON.stringify({ code, code_verifier }) }),
  );
  return { status: res.status, body: await res.json() };
};
const withKey = (url: string, key: string, method = "GET") =>
  new NextRequest(url, { method, headers: { authorization: `Bearer ${key}` } });

async function connect(app = "resumari") {
  const { verifier, challenge } = pkce();
  const res = await consent({ app, state: "s", code_challenge: challenge, decision: "allow" });
  return redeem(new URL(res.headers.get("location")!).searchParams.get("code")!, verifier);
}

beforeEach(() => {
  state.user = { id: "u1", email: "a@b.c" };
  state.keys = [];
  state.owned = [];
});

describe("consenso per Resumari", () => {
  it("rimanda solo a Resumari e consegna una chiave usabile", async () => {
    const { verifier, challenge } = pkce();
    const res = await consent({ app: "resumari", state: "stato", code_challenge: challenge, decision: "allow" });
    const url = new URL(res.headers.get("location")!);
    expect(res.status).toBe(303);
    expect(url.origin + url.pathname).toBe("https://resumari.vercel.app/api/agentcloud/callback");
    expect(url.searchParams.get("state")).toBe("stato");

    const { body } = await redeem(url.searchParams.get("code")!, verifier);
    expect(body).toMatchObject({ email: "a@b.c", key: expect.stringMatching(/^ack_/) });
    expect(JSON.stringify(state.keys)).not.toContain(body.key);
    expect(state.keys[0].user_id).toBe("u1");
  });

  it("un codice intercettato, alterato o nato per altro non vale", async () => {
    const { challenge, verifier } = pkce();
    const res = await consent({ app: "resumari", state: "s", code_challenge: challenge, decision: "allow" });
    const code = new URL(res.headers.get("location")!).searchParams.get("code")!;
    expect((await redeem(code, pkce().verifier)).status).toBe(400);
    expect((await redeem(`${code}0`, verifier)).status).toBe(400);
    expect((await redeem(buildSignedUrlToken("u1", "woocommerce", { challenge }), verifier)).status).toBe(400);
    expect(state.keys).toEqual([]);
  });

  it("serve la sessione, la nostra pagina e il sì dell'utente", async () => {
    const fields = { app: "resumari", state: "s", code_challenge: pkce().challenge, decision: "allow" };
    expect((await consent(fields, "https://evil.example")).status).toBe(403);
    const denied = new URL((await consent({ ...fields, decision: "deny" })).headers.get("location")!);
    expect(denied.searchParams.get("error")).toBe("access_denied");
    expect(denied.searchParams.get("code")).toBeNull();
    expect((await consent({ ...fields, code_challenge: "corta" })).status).toBe(400);
    expect((await consent({ ...fields, app: "https://evil.example" })).status).toBe(400);
    expect((await consent({ ...fields, app: "constructor" })).status).toBe(400);
    state.user = null;
    expect((await consent(fields)).status).toBe(401);
  });

  it("ricollegarsi sostituisce la chiave di Resumari e lascia le altre", async () => {
    state.keys.push({ id: "mia", user_id: "u1", name: "Il mio script", key_hash: "h", revoked_at: null, agent_slug: null });
    await connect();
    await connect();
    expect(state.keys.map((k) => k.revoked_at === null)).toEqual([true, false, true]);
  });

  it("Resumari può revocare solo la propria chiave", async () => {
    const { body } = await connect();
    const url = `${SITE}/api/connect/token`;
    state.keys[0].name = "Un'altra integrazione";
    expect((await revoke(withKey(url, body.key, "DELETE"))).status).toBe(401);
    state.keys[0].name = "Resumari (connected app)";
    expect((await revoke(withKey(url, body.key, "DELETE"))).status).toBe(200);
    expect((await revoke(withKey(url, body.key, "DELETE"))).status).toBe(401);
  });
});

describe("consenso per Semplycode", () => {
  it("rimanda solo a Semplycode e non tocca la chiave di Resumari", async () => {
    await connect("resumari");
    const { verifier, challenge } = pkce();
    const res = await consent({ app: "semplycode", state: "s", code_challenge: challenge, decision: "allow" });
    const url = new URL(res.headers.get("location")!);
    expect(url.origin + url.pathname).toBe("https://semplycode.vercel.app/api/agentcloud/callback");
    const { body } = await redeem(url.searchParams.get("code")!, verifier);
    expect(state.keys.map((k) => [k.name, k.revoked_at])).toEqual([
      ["Resumari (connected app)", null],
      ["Semplycode (connected app)", null],
    ]);
    expect((await revoke(withKey(`${SITE}/api/connect/token`, body.key, "DELETE"))).status).toBe(200);
    expect(state.keys.map((k) => k.revoked_at === null)).toEqual([true, false]);
  });
});

describe("consenso per Maxthenics", () => {
  it("rimanda solo a Maxthenics e crea una chiave a suo nome", async () => {
    const { verifier, challenge } = pkce();
    const res = await consent({ app: "maxthenics", state: "s", code_challenge: challenge, decision: "allow" });
    const url = new URL(res.headers.get("location")!);
    expect(url.origin + url.pathname).toBe("https://maxthenics.vercel.app/api/agentcloud/callback");
    expect((await redeem(url.searchParams.get("code")!, verifier)).status).toBe(200);
    expect(state.keys.map((k) => k.name)).toEqual(["Maxthenics (connected app)"]);
  });
});

describe("consenso per Curriculuxe", () => {
  it("rimanda solo a Curriculuxe e crea una chiave a suo nome", async () => {
    const { verifier, challenge } = pkce();
    const res = await consent({ app: "curriculuxe", state: "s", code_challenge: challenge, decision: "allow" });
    const url = new URL(res.headers.get("location")!);
    expect(url.origin + url.pathname).toBe("https://curriculuxe.vercel.app/api/agentcloud/callback");
    expect((await redeem(url.searchParams.get("code")!, verifier)).status).toBe(200);
    expect(state.keys.map((k) => k.name)).toEqual(["Curriculuxe (connected app)"]);
  });
});

describe("consenso per CaptionBoost", () => {
  it("rimanda solo a CaptionBoost e crea una chiave a suo nome", async () => {
    const { verifier, challenge } = pkce();
    const res = await consent({ app: "captionboost", state: "s", code_challenge: challenge, decision: "allow" });
    const url = new URL(res.headers.get("location")!);
    expect(url.origin + url.pathname).toBe("https://captionboost.vercel.app/api/agentcloud/callback");
    expect((await redeem(url.searchParams.get("code")!, verifier)).status).toBe(200);
    expect(state.keys.map((k) => k.name)).toEqual(["CaptionBoost (connected app)"]);
  });
});

describe("GET /api/v1/agents", () => {
  const url = `${SITE}/api/v1/agents?locale=it`;

  it("elenca gli agenti, prima quelli attivi, e rispetta il limite della chiave", async () => {
    const { body } = await connect();
    state.owned = ["copywriter"];
    const { agents } = await (await listAgents(withKey(url, body.key))).json();
    expect(agents[0]).toMatchObject({ slug: "copywriter", owned: true });
    expect(agents.length).toBeGreaterThan(1);
    state.keys[0].agent_slug = "seo-agent";
    const limited = await (await listAgents(withKey(url, body.key))).json();
    expect(limited.agents.map((a: { slug: string }) => a.slug)).toEqual(["seo-agent"]);
  });

  it("rifiuta una chiave revocata o sconosciuta", async () => {
    const { body } = await connect();
    state.keys[0].revoked_at = "2026-12-27";
    expect((await listAgents(withKey(url, body.key))).status).toBe(401);
    expect((await listAgents(withKey(url, "x"))).status).toBe(401);
  });
});
