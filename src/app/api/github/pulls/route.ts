import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIntegrationToken } from "@/lib/integrations/api-proxy";
import { pullSummary } from "@/lib/integrations/github-pulls";
import { stopAutofix, touchAutofix, type AutofixTarget } from "@/lib/agents/background/autofix-watch";

/**
 * GET /api/github/pulls?owner=…&repo=…&number=…
 * POST   stessa lettura, con l'auto-correzione accesa: il server ne tiene lo
 *        stato e continua da solo quando la pagina si chiude (autofix-watch.ts)
 * DELETE auto-correzione spenta
 *
 * Stato di una pull request per l'icona della chat e per l'auto-correzione:
 * aperta/unita/chiusa, esito dei test, ultimo commento dei collaboratori.
 * Token e risposte d'errore come in /api/github/branches.
 */
const SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;

function readTarget(raw: { owner?: unknown; repo?: unknown; number?: unknown }): AutofixTarget | null {
  const owner = String(raw.owner ?? "");
  const repo = String(raw.repo ?? "");
  const number = Number(raw.number);
  return SEGMENT.test(owner) && SEGMENT.test(repo) && Number.isInteger(number) && number > 0 && number < 2 ** 31 ? { owner, repo, number } : null;
}

const badTarget = () => NextResponse.json({ error: "owner, repo and number are required" }, { status: 400 });
const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

async function readSummary(userId: string, target: AutofixTarget) {
  const resolved = await resolveIntegrationToken(userId, "github");
  if (!resolved.ok) return NextResponse.json({ error: resolved.error, code: "GITHUB_NOT_CONNECTED" }, { status: 409 });
  const result = await pullSummary(resolved.token.accessToken, target, target.number);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status === 404 ? 404 : 502 });
  return result.pull;
}

export async function GET(req: NextRequest) {
  const target = readTarget(Object.fromEntries(req.nextUrl.searchParams));
  if (!target) return badTarget();
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const pull = await readSummary(user.id, target);
  return pull instanceof NextResponse ? pull : NextResponse.json({ pull }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const target = readTarget(body);
  if (!target) return badTarget();
  const pull = await readSummary(user.id, target);
  if (pull instanceof NextResponse) return pull;

  const { runs, sha, commentAt } = (body.autofix ?? {}) as Record<string, unknown>;
  const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) >= 0 ? (value as number) : 0);
  const watching = (pull.state === "open" || pull.state === "draft") && !pull.fork;
  const watch = watching
    ? await touchAutofix(user.id, target, pull.branch, {
        runs: Math.min(count(runs), 1000),
        ...(typeof sha === "string" && /^[0-9a-f]{40,64}$/.test(sha) ? { sha } : {}),
        commentAt: count(commentAt),
      })
    : null;
  return NextResponse.json({ pull, watch }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const target = readTarget(Object.fromEntries(req.nextUrl.searchParams));
  if (!target) return badTarget();
  await stopAutofix(user.id, target);
  return NextResponse.json({ ok: true });
}
