import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIntegrationToken } from "@/lib/integrations/api-proxy";
import { pullSummary } from "@/lib/integrations/github-pulls";

/**
 * GET /api/github/pulls?owner=…&repo=…&number=…
 *
 * Stato di una pull request per l'icona della chat e per l'auto-correzione:
 * aperta/unita/chiusa, esito dei test, ultimo commento dei collaboratori.
 * Token e risposte d'errore come in /api/github/branches.
 */
const SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const owner = params.get("owner") ?? "";
  const repo = params.get("repo") ?? "";
  const number = Number(params.get("number"));
  if (!SEGMENT.test(owner) || !SEGMENT.test(repo) || !Number.isInteger(number) || number < 1) {
    return NextResponse.json({ error: "owner, repo and number are required" }, { status: 400 });
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolved = await resolveIntegrationToken(user.id, "github");
  if (!resolved.ok) return NextResponse.json({ error: resolved.error, code: "GITHUB_NOT_CONNECTED" }, { status: 409 });

  const result = await pullSummary(resolved.token.accessToken, { owner, repo }, number);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status === 404 ? 404 : 502 });
  return NextResponse.json({ pull: result.pull }, { headers: { "Cache-Control": "no-store" } });
}
