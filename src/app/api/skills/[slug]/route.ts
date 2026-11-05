import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSkill } from "@/lib/skills/data";
import { findSkillRow } from "@/lib/skills/repository";

/**
 * GET /api/skills/[slug]
 *
 * Dettaglio di una competenza con il plugin di appartenenza. Una skill
 * `owner: "user"` è privata: se non è dell'account che chiede, rispondiamo
 * 404 (non 403, per non confermare l'esistenza di una skill altrui).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const user = await getSessionUser();
  const admin = createAdminClient();

  if (admin) {
    const row = await findSkillRow(admin, slug, user?.id ?? null);
    if (row) {
      return NextResponse.json(
        { skill: row },
        { status: 200, headers: { "Cache-Control": "private, max-age=60" } },
      );
    }
  }

  const skill = await getSkill(slug);
  if (!skill) return NextResponse.json({ error: "Skill not found" }, { status: 404 });

  return NextResponse.json(
    { skill },
    { status: 200, headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
