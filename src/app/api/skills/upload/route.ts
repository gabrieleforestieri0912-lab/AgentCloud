import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readSkillZip } from "@/lib/skills/unzip";
import { formatIssues } from "@/lib/skills/validate";
import { saveUserSkill, type SkillAgentTarget } from "@/lib/skills/save";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";
import { AGENT_RUNTIME } from "@/lib/agents/registry";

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
  let assignment: SkillAgentTarget = { target: "installed" };
  let target: FormDataEntryValue | null;
  let agentSlug: FormDataEntryValue | null;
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
    target = form.get("agent_target");
    agentSlug = form.get("agent_slug");
  } catch {
    return NextResponse.json(
      { error: "Richiesta non valida: il body deve essere multipart con un campo `file`." },
      { status: 400 },
    );
  }

  if (target === "all") {
    if (agentSlug && agentSlug !== "") {
      return NextResponse.json({ error: "Global skills cannot specify an agent" }, { status: 400 });
    }
    assignment = { target: "all" };
  } else if (target === "agent" && typeof agentSlug === "string" && agentSlug) {
    if (!AGENT_RUNTIME[agentSlug]) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }
    const owned = await getOwnedAgentSlugs(user.id, user);
    if (!owned.includes(agentSlug)) {
      return NextResponse.json({ error: "Agent not accessible" }, { status: 403 });
    }
    assignment = { target: "agent", agentSlug };
  } else if (target !== null) {
    return NextResponse.json({ error: "Invalid agent target" }, { status: 400 });
  }

  const unzipped = await readSkillZip(buffer);
  if (!unzipped.ok) {
    return NextResponse.json(
      { error: "Skill non valida", issues: formatIssues(unzipped.issues) },
      { status: 400 },
    );
  }

  const { skill, files, issues, pluginSlug } = unzipped.result;

  const saved = await saveUserSkill(admin, user.id, skill, assignment);
  if (!saved.ok) {
    if (saved.reason === "schema") {
      // Il corpo non è persistibile: meglio rifiutare che salvare una skill
      // senza istruzioni (l'agente la caricherebbe a vuoto).
      console.error("Skills schema not migrated:", saved.error);
      return NextResponse.json(
        {
          error:
            "Il database non è ancora pronto per le competenze: applica supabase/schema-skills-separation.sql e supabase/schema-skills-agent-target.sql e riprova.",
        },
        { status: 503 },
      );
    }
    console.error("Error uploading skill:", saved.error);
    return NextResponse.json({ error: "Failed to save skill" }, { status: 500 });
  }

  return NextResponse.json(
    {
      skill: {
        ...skill,
        slug: saved.slug,
        risk_level: skill.risk,
        scope: "user",
        agent_target: assignment.target,
        agent_slug: assignment.target === "agent" ? assignment.agentSlug : null,
      },
      files,
      warnings: formatIssues(issues),
      pluginSlug,
      ...(saved.renamed ? { renamed: true } : {}),
    },
    { status: 201 },
  );
}
