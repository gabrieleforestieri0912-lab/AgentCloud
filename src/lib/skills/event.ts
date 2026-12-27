import { localizePlugin } from "@/lib/i18n/skillCatalog";
import type { Locale } from "@/lib/i18n/constants";
import { SKILL_PLUGINS } from "./catalog";

/** Evento `skill` dello stream: la chat mostra la skill usata e il plugin da cui viene. */
export function skillEvent(skill: { slug: string; name?: string; source?: "official" | "user" }, locale: Locale) {
  const plugin =
    skill.source === "user" ? undefined : SKILL_PLUGINS.find((p) => p.skills.some((s) => s.slug === skill.slug));
  if (!plugin) return skill.name ? { type: "skill", slug: skill.slug, name: skill.name } : null;
  const local = localizePlugin(plugin, locale);
  const name = local.skills.find((s) => s.slug === skill.slug)?.name ?? skill.name ?? skill.slug;
  return { type: "skill", slug: skill.slug, name, plugin: local.name, icon: plugin.icon };
}
