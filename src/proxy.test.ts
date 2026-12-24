import { NextRequest, type NextFetchEvent } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SUPABASE_USER_HEADER } from "@/lib/supabase/session-header";

const getUser = vi.fn();
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth: { getUser } }) }));
vi.mock("./agent-front", () => ({ handleAgentFront: async () => null }));

import { proxy } from "./proxy";

const PUBLIC_API = "https://app.test/api/agent/run";

/** L'header d'identità che arriva davvero alla route. */
async function forwardedUser(url = PUBLIC_API) {
  const forged = JSON.stringify({ id: "vittima", email: "admin@app.test" });
  const res = await proxy(
    new NextRequest(url, { headers: { [SUPABASE_USER_HEADER]: forged, cookie: "locale=it" } }),
    {} as NextFetchEvent,
  );
  // Next sostituisce gli header solo se l'elenco c'è: senza, passa l'originale.
  expect(res.headers.get("x-middleware-override-headers")).not.toBeNull();
  return res.headers.get(`x-middleware-request-${SUPABASE_USER_HEADER}`);
}

describe("proxy: identità dell'utente", () => {
  beforeEach(() => {
    getUser.mockReset();
  });

  it("passa l'utente vero anche con un nome fuori da Latin-1", async () => {
    const user = { id: "u1", user_metadata: { full_name: "漢字 Łukasz 🎉" } };
    getUser.mockResolvedValue({ data: { user } });
    expect(JSON.parse((await forwardedUser())!)).toEqual(user);
  });

  it("scarta l'header falsificato di un anonimo", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect(await forwardedUser()).toBeNull();
  });

  it("scarta l'header falsificato quando il controllo della sessione fallisce", async () => {
    getUser.mockRejectedValue(new Error("rete"));
    expect(await forwardedUser()).toBeNull();
    expect(await forwardedUser("https://app.test/percorso-sconosciuto")).toBeNull();
  });
});

describe("proxy: indirizzi per lingua", () => {
  const visit = (path: string, headers: Record<string, string> = {}, method = "GET") =>
    proxy(new NextRequest(`https://app.test${path}`, { headers, method }), {} as NextFetchEvent);
  const URL_LOCALE = "x-middleware-request-x-agentcloud-url-locale";

  beforeEach(() => {
    getUser.mockReset();
    getUser.mockResolvedValue({ data: { user: null } });
  });

  it("serve /it/plans dalla pagina /plans, in italiano per chiunque", async () => {
    const res = await visit("/it/plans?a=1", { "x-vercel-ip-country": "US" });
    expect(res.headers.get("x-middleware-rewrite")).toBe("https://app.test/plans?a=1");
    expect(res.headers.get(URL_LOCALE)).toBe("it");
    expect(res.cookies.get("agentcloud_locale")?.value).toBe("it");
  });

  it("non cambia la lingua già scelta di chi apre un link /it", async () => {
    const res = await visit("/it/plans", { cookie: "agentcloud_locale=de" });
    expect(res.headers.get(URL_LOCALE)).toBe("it");
    expect(res.cookies.get("agentcloud_locale")).toBeUndefined();
  });

  it("porta il visitatore all'indirizzo della sua lingua, con un redirect temporaneo", async () => {
    const res = await visit("/plans?a=1", { "x-vercel-ip-country": "IT" });
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://app.test/it/plans?a=1");
  });

  it("lascia in inglese i crawler dagli Stati Uniti e chi ha scelto l'inglese", async () => {
    for (const headers of [{ "x-vercel-ip-country": "US" }, { "x-vercel-ip-country": "IT", cookie: "agentcloud_locale=en" }]) {
      const res = await visit("/plans", headers as Record<string, string>);
      expect(res.headers.get("location")).toBeNull();
      expect(res.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("non apre pagine private con il prefisso", async () => {
    for (const path of ["/it/dashboard", "/it/account", "/it/admin/carts", "/it/agents/x/settings"]) {
      const res = await visit(path);
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    }
  });

  it("scarta la lingua inviata a mano nell'header interno", async () => {
    const res = await visit("/plans", { "x-vercel-ip-country": "US", "x-agentcloud-url-locale": "it" });
    expect(res.headers.get(URL_LOCALE)).toBeNull();
    expect(res.headers.get("x-middleware-override-headers")).not.toContain("x-agentcloud-url-locale");
  });

  it("manda alla dashboard chi ha già fatto l'accesso e apre /it", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    expect((await visit("/it")).headers.get("location")).toBe("https://app.test/dashboard");
  });
});
