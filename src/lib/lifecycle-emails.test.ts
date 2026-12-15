import { beforeEach, describe, expect, it, vi } from "vitest";

const sends: string[] = [];
vi.mock("@/lib/resend", () => ({
  getResend: () => ({ emails: { send: async (m: { to: string }) => { sends.push(m.to); return { error: null }; } } }),
}));

import { sendLifecycleEmails } from "./lifecycle-emails";

type Row = Record<string, unknown>;

// Finto client Supabase: filtra righe in memoria con i pochi operatori usati dal modulo.
function fakeDb(tables: Record<string, Row[]>) {
  return {
    from(table: string) {
      const filters: ((r: Row) => boolean)[] = [];
      let patch: Row | null = null;
      const q = {
        select: () => q,
        update: (p: Row) => ((patch = p), q),
        eq: (c: string, v: unknown) => (filters.push((r) => r[c] === v), q),
        is: (c: string, v: unknown) => (filters.push((r) => (r[c] ?? null) === v), q),
        in: (c: string, vs: unknown[]) => (filters.push((r) => vs.includes(r[c])), q),
        gte: (c: string, v: string) => (filters.push((r) => String(r[c]) >= v), q),
        lte: (c: string, v: string) => (filters.push((r) => String(r[c]) <= v), q),
        limit: () => q,
        run() {
          const rows = (tables[table] ?? []).filter((r) => filters.every((f) => f(r)));
          if (patch) rows.forEach((r) => Object.assign(r, patch));
          return rows;
        },
        maybeSingle: async () => ({ data: q.run()[0] ?? null, error: null }),
        then: (ok: (v: { data: Row[]; error: null }) => void) => ok({ data: q.run(), error: null }),
      };
      return q;
    },
  };
}

const NOW = Date.parse("2026-12-15T10:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 86400000).toISOString();
const user = (id: string, created: string) => ({ id, email: `${id}@x.it`, full_name: "Ada Rossi", auth_method_completed: true, created_at: created });

beforeEach(() => {
  sends.length = 0;
  process.env.RESEND_API_KEY = "test";
});

describe("sendLifecycleEmails", () => {
  it("sends each email once and skips stores, opt-outs and old accounts", async () => {
    const db = fakeDb({
      profiles: [
        user("new", daysAgo(0.5)),
        user("idle", daysAgo(4)),
        user("shop", daysAgo(4)),
        user("woo", daysAgo(4)),
        user("optout", daysAgo(4)),
        user("old", daysAgo(30)),
      ],
      shopify_connections: [{ user_id: "shop", uninstalled_at: null }],
      tenant_integrations: [{ tenant_id: "woo", provider: "woocommerce", status: "connected" }],
      user_preferences: [{ user_id: "optout", key: "agentcloud_pref_email_notif", value: false }],
    });
    // @ts-expect-error finto client
    expect(await sendLifecycleEmails(db, NOW)).toEqual({ welcome: 1, reminder: 1 });
    expect(sends).toEqual(["new@x.it", "idle@x.it"]);
    // @ts-expect-error finto client
    expect(await sendLifecycleEmails(db, NOW)).toEqual({ welcome: 0, reminder: 0 });
  });
});
