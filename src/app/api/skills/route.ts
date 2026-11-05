import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { allCatalogSkills } from "@/lib/skills/catalog";
import { listSkillRows } from "@/lib/skills/repository";

/**
 * GET /api/skills
 *
 * Elenco delle competenze accessibili.
 * `?owner=official|community|user` — default: official + community (pubbliche).
 * `?risk_level=low|medium|high`
 * `?plugin=<slug>` — solo le skill di un plugin.
 *
 * Le skill utente sono private per account: senza sessione `?owner=user`
 * restituisce una lista vuota.
 */
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  const { searchParams } = new URL(req.url);
  const owner = searchParams.get("owner");
  const riskLevel = searchParams.get("risk_level");
  const pluginSlug = searchParams.get("plugin");

  const admin = createAdminClient();

  // Percorso DB: le skill utente (caricate via upload) vivono solo lì.
  if (admin) {
    const result = await listSkillRows(admin, {
      owner,
      riskLevel,
      pluginSlug,
      viewerAccountId: user?.id ?? null,
    });
    if (result) {
      if (result.personal) {
        return NextResponse.json(
          { skills: result.rows },
          { status: 200, headers: { "Cache-Control": "private, max-age=60" } },
        );
      }
      return NextResponse.json(
        { skills: result.rows },
        { status: 200, headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
      );
    }
  }

  // Catalogo statico: stessa forma della risposta DB, così il client non deve
  // distinguere le due fonti.
  let skills = allCatalogSkills().map((s) => ({
    id: s.pluginSlug,
    slug: s.slug,
    name: s.name,
    description: s.description,
    version: "1.0.0",
    locale: "it",
    owner: "official" as const,
    scope: "official" as const,
    status: "published" as const,
    risk_level: s.risk,
    permissions: s.permissions,
    downloads: 0,
    created_at: null as string | null,
    plugin_slug: s.pluginSlug,
  }));

  if (owner && owner !== "user") skills = skills.filter((s) => s.owner === owner);
  if (riskLevel) skills = skills.filter((s) => s.risk_level === riskLevel);
  if (pluginSlug) skills = skills.filter((s) => s.plugin_slug === pluginSlug);

  return NextResponse.json(
    { skills },
    {
      status: 200,
      headers: {
        "Cache-Control": owner === "user" ? "private, max-age=60" : "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
