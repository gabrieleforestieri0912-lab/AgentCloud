/**
 * Slug e indirizzi delle pagine "Soluzioni" (`/solutions/<slug>`).
 *
 * Perché è un file a parte: navbar, menu mobile e footer sono su ogni pagina
 * e hanno bisogno solo di questi indirizzi. I testi completi delle pagine
 * stanno in `solutions.ts` (tutte le lingue, centinaia di KB): importarli da
 * qui li farebbe scaricare a ogni visitatore. Le etichette del menu arrivano
 * invece dal dizionario della lingua attiva (`dict.solutionsNav`).
 */
export const SOLUTION_SLUGS = [
  "ecommerce",
  "lead-capture",
  "product-support",
  "lead-qualification",
] as const;

export type SolutionSlug = (typeof SOLUTION_SLUGS)[number];

export function isSolutionSlug(value: unknown): value is SolutionSlug {
  return (
    typeof value === "string" && (SOLUTION_SLUGS as readonly string[]).includes(value)
  );
}

export const SOLUTION_PATHS: Record<SolutionSlug, string> = {
  ecommerce: "/solutions/ecommerce",
  "lead-capture": "/solutions/lead-capture",
  "product-support": "/solutions/product-support",
  "lead-qualification": "/solutions/lead-qualification",
};

/** Voci del menu "Soluzioni" nell'ordine degli slug, con il loro indirizzo. */
export function solutionNavItems(
  nav: Record<SolutionSlug, { title: string; text: string }>,
): Array<{ slug: SolutionSlug; title: string; text: string; href: string }> {
  return SOLUTION_SLUGS.map((slug) => ({ slug, ...nav[slug], href: SOLUTION_PATHS[slug] }));
}
