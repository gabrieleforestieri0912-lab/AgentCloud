import { NextResponse } from "next/server";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/supabase/server";
import { saveUserSkill, type SkillAgentTarget } from "@/lib/skills/save";
import { formatIssues, validateSkillMarkdown } from "@/lib/skills/validate";

type CreateSkillBody = {
  slug?: unknown;
  name?: unknown;
  description?: unknown;
  instructions?: unknown;
  risk_level?: unknown;
  locale?: unknown;
  agent_target?: unknown;
  agent_slug?: unknown;
};

function yamlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  let input: CreateSkillBody;
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    input = body as CreateSkillBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { slug, name, description, instructions, risk_level, locale, agent_target, agent_slug } =
    input;
  if (
    typeof slug !== "string" ||
    typeof name !== "string" ||
    typeof description !== "string" ||
    typeof instructions !== "string" ||
    typeof risk_level !== "string" ||
    typeof agent_target !== "string"
  ) {
    return NextResponse.json({ error: "Required skill fields are missing" }, { status: 400 });
  }
  if (
    /[\r\n]/.test(name) ||
    /[\r\n]/.test(description) ||
    (typeof locale === "string" && /[\r\n]/.test(locale))
  ) {
    return NextResponse.json({ error: "Name, description and locale must be single-line values" }, { status: 400 });
  }
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 64 ||
    !name.trim() ||
    name.length > 100 ||
    description.length > 1000 ||
    !["low", "medium", "high"].includes(risk_level)
  ) {
    return NextResponse.json({ error: "Invalid skill metadata" }, { status: 400 });
  }

  let assignment: SkillAgentTarget;
  if (agent_target === "all") {
    if (agent_slug !== undefined && agent_slug !== null && agent_slug !== "") {
      return NextResponse.json({ error: "Global skills cannot specify an agent" }, { status: 400 });
    }
    assignment = { target: "all" };
  } else if (agent_target === "agent" && typeof agent_slug === "string" && agent_slug) {
    if (!AGENT_RUNTIME[agent_slug]) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }
    const owned = await getOwnedAgentSlugs(user.id, user);
    if (!owned.includes(agent_slug)) {
      return NextResponse.json({ error: "Agent not accessible" }, { status: 403 });
    }
    assignment = { target: "agent", agentSlug: agent_slug };
  } else {
    return NextResponse.json({ error: "Invalid agent target" }, { status: 400 });
  }

  const normalizedLocale = typeof locale === "string" && locale ? locale : "en";
  if (!/^[a-z]{2}(-[A-Za-z]{2})?$/.test(normalizedLocale)) {
    return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
  }
  const markdown = [
    "---",
    `name: ${slug}`,
    `description: ${yamlString(description.trim())}`,
    "version: 1.0.0",
    `locale: ${normalizedLocale}`,
    `risk_level: ${risk_level}`,
    "---",
    "",
    `# ${name.trim()}`,
    "",
    instructions.trim(),
    "",
  ].join("\n");
  const validated = validateSkillMarkdown(markdown);
  if (!validated.ok || !validated.skill) {
    return NextResponse.json(
      { error: "Skill non valida", issues: formatIssues(validated.issues) },
      { status: 400 },
    );
  }

  const saved = await saveUserSkill(admin, user.id, validated.skill, assignment);
  if (!saved.ok) {
    if (saved.reason === "schema") {
      console.error("Skills schema not migrated:", saved.error);
      return NextResponse.json(
        {
          error:
            "Il database non è ancora pronto per le competenze: applica supabase/schema-skills-separation.sql e supabase/schema-skills-agent-target.sql.",
        },
        { status: 503 },
      );
    }
    console.error("Error creating skill:", saved.error);
    return NextResponse.json({ error: "Failed to save skill" }, { status: 500 });
  }

  return NextResponse.json(
    {
      skill: {
        ...validated.skill,
        slug: saved.slug,
        risk_level: validated.skill.risk,
        scope: "user",
        agent_target: assignment.target,
        agent_slug: assignment.target === "agent" ? assignment.agentSlug : null,
      },
      files: [],
      warnings: [],
      ...(saved.renamed ? { renamed: true } : {}),
    },
    { status: 201 },
  );
}
