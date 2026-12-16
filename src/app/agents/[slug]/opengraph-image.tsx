import { ogImage, OG_SIZE } from "@/lib/og-image";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";

export const alt = "Agente AI di AgentCloud";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agent = getAgentBySlug(slug);
  if (!agent) return ogImage("Agenti AI per il tuo business", "AgentCloud");
  const a = localizeAgent(agent, "it");
  return ogImage(a.name, a.description);
}
