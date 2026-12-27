import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { costsCopy } from "@/lib/i18n/costs";
import type { Locale } from "@/lib/i18n/constants";

/** Nome da mostrare per lo slug salvato in una run: quello scelto dall'utente, poi quello del catalogo. */
export function agentDisplayName(slug: string | null, locale: Locale, names: Parameters<typeof localizeAgent>[2]): string {
  if (!slug || slug === "assistant" || slug === "demo") return costsCopy(locale).generalAssistant;
  const agent = getAgentBySlug(slug);
  return agent ? localizeAgent(agent, locale, names).shortName : slug;
}
