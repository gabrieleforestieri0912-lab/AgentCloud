import { NextRequest, NextResponse } from "next/server";
import { checkCsrf } from "@/lib/connectors/csrf";
import { connectCallback, createConnectCode, isConnectApp, isValidConnectRequest } from "@/lib/connect-apps";
import { getSessionUser } from "@/lib/supabase/server";

/** POST del modulo di consenso di /connect/<app>: rimanda all'app con un codice firmato. */
export async function POST(req: NextRequest) {
  // Il consenso deve partire dalla nostra pagina, non da un altro sito.
  if (!checkCsrf(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const state = form?.get("state");
  const challenge = form?.get("code_challenge");
  const app = form?.get("app");
  if (!isConnectApp(app) || !isValidConnectRequest(state, challenge)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  // 303: dopo il POST del consenso l'app deve ricevere una GET.
  return NextResponse.redirect(
    connectCallback(
      app,
      form?.get("decision") === "allow"
        ? { state: String(state), code: createConnectCode(app, user.id, String(challenge)) }
        : { state: String(state), error: "access_denied" },
    ),
    303,
  );
}
