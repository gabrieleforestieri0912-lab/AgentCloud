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
