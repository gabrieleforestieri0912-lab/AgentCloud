import { NextRequest, NextResponse } from "next/server";
import { checkCsrf } from "@/lib/connectors/csrf";
import { createConnectCode, isValidConnectRequest, resumariCallback } from "@/lib/connect-resumari";
import { getSessionUser } from "@/lib/supabase/server";

/** POST del modulo di consenso di /connect/resumari: rimanda a Resumari con un codice firmato. */
export async function POST(req: NextRequest) {
  // Il consenso deve partire dalla nostra pagina, non da un altro sito.
  if (!checkCsrf(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const state = form?.get("state");
  const challenge = form?.get("code_challenge");
  if (!isValidConnectRequest(state, challenge)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  // 303: dopo il POST del consenso Resumari deve ricevere una GET.
  return NextResponse.redirect(
    resumariCallback(
      form?.get("decision") === "allow"
        ? { state: String(state), code: createConnectCode(user.id, String(challenge)) }
        : { state: String(state), error: "access_denied" },
    ),
    303,
  );
}
