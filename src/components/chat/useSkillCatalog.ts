import { useEffect, useState } from "react";

export type CatalogEntry = { slug: string; name: string };

const load = (url: string, key: "skills" | "plugins") =>
  fetch(url)
    .then((r) => (r.ok ? r.json() : {}))
    .then((data: Partial<Record<typeof key, CatalogEntry[]>>) =>
      (data[key] ?? []).slice(0, 20).map(({ slug, name }) => ({ slug, name })),
    )
    .catch(() => []);

/** Le skill dell'utente e i plugin, chiesti al server solo alla prima apertura del menu. */
export function useSkillCatalog(open: boolean) {
  const [skills, setSkills] = useState<CatalogEntry[] | null>(null);
  const [plugins, setPlugins] = useState<CatalogEntry[] | null>(null);
  useEffect(() => {
    if (!open) return;
    if (skills === null) void load("/api/skills?owner=user", "skills").then(setSkills);
    if (plugins === null) void load("/api/plugins", "plugins").then(setPlugins);
  }, [open, skills, plugins]);
  return { skills, plugins };
}
