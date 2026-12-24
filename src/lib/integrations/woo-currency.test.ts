import { beforeEach, expect, it, vi } from "vitest";

const { currency } = vi.hoisted(() => ({ currency: { ok: true } }));
vi.mock("@/lib/supabase/admin", () => {
  const row = { status: "connected", access_token: "ck", refresh_token: "cs", expires_at: null, external_account_id: null, metadata: { store_url: "https://shop.example.com" } };
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row, error: null }) };
  return { createAdminClient: () => ({ from: () => q }) };
});
vi.mock("./encryption", () => ({ decryptMaybe: (v: string) => v, encryptToken: (v: string) => v }));
vi.mock("./safe-url", async (original) => ({
  ...(await original<typeof import("./safe-url")>()),
  assertPublicHost: async (host: string) => ({ ok: true, url: new URL(`https://${host}`) }),
}));
vi.mock("./public-fetch", () => ({
  publicFetch: async (url: string) =>
    String(url).includes("/data/currencies/current")
      ? Response.json({ code: "USD" }, { status: currency.ok ? 200 : 403 })
      : Response.json([{ id: 10, name: "Shirt", regular_price: "19.90" }]),
}));

import { wooApiProxy } from "./api-proxy";

beforeEach(() => void (currency.ok = true));

it("mostra i prezzi nella valuta del negozio", async () => {
  expect(await wooApiProxy("listProducts", {}, "t")).toMatchObject({ ok: true, data: expect.stringContaining("19.90 USD") });
});

it("se la valuta non è leggibile non ne inventa una", async () => {
  currency.ok = false;
  const res = await wooApiProxy("listProducts", {}, "t");
  expect(res).toMatchObject({ ok: true, data: expect.stringContaining("19.90 (store currency)") });
  expect(JSON.stringify(res)).not.toContain("EUR");
});
