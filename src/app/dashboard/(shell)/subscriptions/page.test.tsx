import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SubscriptionsPage from "./page";

const row = (agent_slug: string, current_period_end: string, config: Record<string, unknown> = {}) => ({
  agent_slug,
  status: "active",
  activated_at: "2025-10-07T00:00:00Z",
  cancelled_at: null,
  current_period_end,
  stripe_subscription_id: `sub_${agent_slug}`,
  config,
});
const tables: Record<string, unknown[]> = vi.hoisted(() => ({}));
tables.user_agents = [
  row("valid", "2099-01-07T00:00:00Z"),
  row("cancelled", "2025-12-07T00:00:00Z", { cancelAtPeriodEnd: true }),
  row("unrenewed", "2025-12-07T00:00:00Z"),
];
tables.subscriptions = ["valid", "cancelled", "unrenewed"].map((agent_id) => ({
  agent_id,
  status: "active",
  stripe_subscription_id: `sub_${agent_id}`,
  created_at: "2025-10-07T00:00:00Z",
}));

vi.mock("@/lib/supabase/server", () => ({ getSessionUser: async () => ({ id: "u1", email: "demo@example.com" }) }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      const query = Object.assign(Promise.resolve({ data: tables[table] }), {
        select: () => query,
        eq: () => query,
        order: () => query,
        limit: () => query,
      });
      return query;
    },
  }),
}));
vi.mock("@/lib/admin-access", () => ({ resolveIsAdmin: async () => false }));
vi.mock("@/lib/i18n/locale", () => ({ getLocale: async () => "en" }));
vi.mock("@/components/DashboardShell", () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

describe("SubscriptionsPage", () => {
  it("non mostra come attivo un abbonamento scaduto e disdetto", async () => {
    const html = renderToStaticMarkup(await SubscriptionsPage({ searchParams: Promise.resolve({}) }));
    const text = html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
    // Un modulo di disdetta a testa per chi può ancora disdire, nessuno per chi ha finito.
    const manageable = [...html.matchAll(/name="agent_slug" value="([^"]+)"/g)].map((m) => m[1]);
    expect(manageable).toEqual(["valid", "unrenewed"]);
    expect(text).toContain("(1)|");
    expect(text).toContain("Expired on 7 Dec 2025, renewal not confirmed");
    expect(text).toContain("|cancelled|Expired|");
    expect(text).toContain("cancelled · Expired|");
    expect(text).toContain("valid · active|");
    expect(html).not.toContain("Turn renewal back on");
  });
});
