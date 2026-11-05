import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readSkillZip } from "@/lib/skills/unzip";
import { formatIssues } from "@/lib/skills/validate";
import { saveUserSkill } from "@/lib/skills/save";

/**
 * POST /api/skills/upload
 *
 * Carica una competenza personale (.zip) nel proprio account.
 *
 * Multitenant: la skill viene sempre salvata con `owner: "user"` e
 * `account_id` = sessione, MAI con i valori del frontmatter. Una skill
 * caricata non può dichiararsi "official" e finire nel catalogo pubblico.
 *
 * Tutta la validazione è server-side (`lib/skills/validate.ts`): la UI fa
 * anteprima, ma è qui che si decide se la skill entra. La scrittura vera e
 * propria sta in `lib/skills/save.ts`, dove la regola "mai sovrascrivere una
 * riga che non è dell'utente" è verificabile in isolamento.
 */

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let buffer: ArrayBuffer;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Allega il file .zip nel campo `file`." },
        { status: 400 },
      );
    }
    buffer = await file.arrayBuffer();
  } catch {
    return NextResponse.json(
      { error: "Richiesta non valida: il body deve essere multipart con un campo `file`." },
      { status: 400 },
    );
  }

  const unzipped = await readSkillZip(buffer);
  if (!unzipped.ok) {
    return NextResponse.json(
      { error: "Skill non valida", issues: formatIssues(unzipped.issues) },
      { status: 400 },
    );
  }

  const { skill, files, issues, pluginSlug } = unzipped.result;

  const saved = await saveUserSkill(admin, user.id, skill);
  if (!saved.ok) {
    if (saved.reason === "schema") {
      // Il corpo non è persistibile: meglio rifiutare che salvare una skill
      // senza istruzioni (l'agente la caricherebbe a vuoto).
      console.error("Skills schema not migrated:", saved.error);
      return NextResponse.json(
        {
          error:
            "Il database non è ancora pronto per le competenze: applica supabase/schema-skills-separation.sql e riprova.",
        },
        { status: 503 },
      );
    }
    console.error("Error uploading skill:", saved.error);
    return NextResponse.json({ error: "Failed to save skill" }, { status: 500 });
  }

  return NextResponse.json(
    {
      skill: { ...skill, slug: saved.slug, risk_level: skill.risk, scope: "user" },
      files,
      warnings: formatIssues(issues),
      pluginSlug,
      ...(saved.renamed ? { renamed: true } : {}),
    },
    { status: 201 },
  );
}
