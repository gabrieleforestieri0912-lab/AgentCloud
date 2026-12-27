import { NextRequest, NextResponse } from "next/server";
import { AVAILABLE_AGENTS, localizeAgent } from "@/lib/agents";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/constants";
import { isApiKey, resolveBearerCredential } from "@/lib/supabase/pat";

/**
 * GET /api/v1/agents?locale=it: gli agenti che la API key può usare su /api/v1/run,
 * prima quelli attivi. `owned: false` = si usa con i crediti della prova gratuita.
 */
export async function GET(req: NextRequest) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "").trim();
  const cred = isApiKey(token) ? await resolveBearerCredential(token) : null;
  if (!cred) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const requested = req.nextUrl.searchParams.get("locale");
  const locale = isLocale(requested) ? requested : DEFAULT_LOCALE;
  const owned = new Set(await getOwnedAgentSlugs(cred.user.id, cred.user));
  const agents = AVAILABLE_AGENTS.filter(
    ({ slug }) => AGENT_RUNTIME[slug] && (!cred.scopeAgent || cred.scopeAgent === slug),
  )
    .map((agent) => ({ slug: agent.slug, name: localizeAgent(agent, locale).name, owned: owned.has(agent.slug) }))
    .sort((a, b) => Number(b.owned) - Number(a.owned));
  return NextResponse.json({ ok: true, agents });
}
