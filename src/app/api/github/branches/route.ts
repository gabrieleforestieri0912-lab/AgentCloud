import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIntegrationToken } from "@/lib/integrations/api-proxy";
import { listBranchNames } from "@/lib/integrations/github-repo";

/**
 * GET /api/github/branches?owner=…&repo=…
 *
 * Branch di un repository GitHub, per il selettore "main o un altro branch"
 * quando si collega un repository dalla chat (web, desktop e app mobile).
 *
 * Il token è quello dell'integrazione GitHub del tenant: il client non lo
 * vede mai. La sessione può essere il cookie del web o il Bearer dell'app
 * mobile (`getSessionUser` accetta entrambi).
 *
 * Risposte:
 * - 200 `{ defaultBranch, branches }` (il branch predefinito è il primo);
 * - 400 owner/repo mancanti o non validi;
 * - 401 senza sessione;
 * - 409 `{ code: "GITHUB_NOT_CONNECTED" }` se GitHub non è collegato;
 * - 404/502 l'errore di GitHub, riportato così com'è.
 */

const SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;

export async function GET(req: NextRequest) {
  const owner = (req.nextUrl.searchParams.get("owner") ?? "").trim();
  const repo = (req.nextUrl.searchParams.get("repo") ?? "").trim().replace(/\.git$/i, "");
  if (!SEGMENT.test(owner) || !SEGMENT.test(repo)) {
    return NextResponse.json({ error: "owner and repo are required" }, { status: 400 });
  }

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolved = await resolveIntegrationToken(user.id, "github");
  if (!resolved.ok) {
    return NextResponse.json(
      { error: resolved.error, code: "GITHUB_NOT_CONNECTED" },
      { status: 409 },
    );
  }

  const result = await listBranchNames(resolved.token.accessToken, { owner, repo });
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status === 404 ? 404 : 502 },
    );
  }

  return NextResponse.json(
    { defaultBranch: result.defaultBranch, branches: result.branches },
    { headers: { "Cache-Control": "no-store" } },
  );
}
