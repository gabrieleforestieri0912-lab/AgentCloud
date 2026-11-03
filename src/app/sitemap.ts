import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { AGENTS } from "@/lib/agents";
import { SKILL_PLUGINS, allCatalogSkills } from "@/lib/skills/catalog";
import { FEATURE_PATHS, FEATURE_SLUGS } from "@/lib/i18n/featureDetails";
import { SOLUTION_PATHS, SOLUTION_SLUGS } from "@/lib/i18n/solutions";
import { hasLaunched } from "@/lib/waitlist-constants";
import { DOC_PAGES } from "@/content/docs";

const BASE_URL = getSiteUrl();

// Sitemap.xml generato a runtime: elenca le rotte statiche principali più una
// voce per ogni agente pubblicato, così ogni pagina prodotto è indicizzabile.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/agents`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/chat`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // La waitlist va indicizzata solo prima del lancio: dopo, /waitlist
    // reindirizza alla home e non deve più comparire nel sitemap.
    ...(!hasLaunched()
      ? [
          {
            url: `${BASE_URL}/waitlist`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.6,
          },
        ]
      : []),
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      // Pagina sicurezza: contenuto di fiducia linkato dalla navbar.
      url: `${BASE_URL}/security`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/integrations`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/skills`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      // Catalogo pacchetti: sezione autonoma rispetto alle singole skill.
      url: `${BASE_URL}/plugins`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/docs`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/changelog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      // Guida "Crea la tua competenza": arriva dal catalogo, quindi è
      // indicizzabile insieme a `/skills`.
      url: `${BASE_URL}/docs/skills`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/mobile`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      // Indice "App ed estensioni": pubblica e linkata da home e footer.
      url: `${BASE_URL}/apps`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/login`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/signup`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE_URL}/refunds`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
  ];

  // Pagine dinamiche della documentazione
  const docsRoutes: MetadataRoute.Sitemap = DOC_PAGES.map((page) => ({
    url: `${BASE_URL}/docs/${page.slug.join("/")}`,
    lastModified: page.updatedAt ? new Date(page.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Ogni client dell'ecosistema ha la propria pagina di dettaglio, aperta
  // dalle card di /apps: vanno indicizzate come /apps.
  const clientRoutes: MetadataRoute.Sitemap = ["/cli", "/extension", "/desktop"].map(
    (path) => ({
      url: `${BASE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  // Le pagine di dettaglio delle funzionalità (link "Vedi dettagli" in home).
  const featureRoutes: MetadataRoute.Sitemap = FEATURE_SLUGS.map((slug) => ({
    url: `${BASE_URL}${FEATURE_PATHS[slug]}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Le pagine dedicate delle soluzioni (dropdown navbar) sono URL canoniche.
  const solutionRoutes: MetadataRoute.Sitemap = SOLUTION_SLUGS.map((slug) => ({
    url: `${BASE_URL}${SOLUTION_PATHS[slug]}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Ogni agente pubblicato ha la propria URL canonica indicizzabile.
  const agentRoutes: MetadataRoute.Sitemap = AGENTS.map((agent) => ({
    url: `${BASE_URL}/agents/${agent.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Ogni pagina plugin è una URL autonoma: il catalogo è parte dell'offerta
  // e va indicizzato, non nascosto dietro la griglia.
  const skillPluginRoutes: MetadataRoute.Sitemap = SKILL_PLUGINS.map((plugin) => ({
    url: `${BASE_URL}/plugins/${plugin.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Ogni singola competenza ha la sua pagina di dettaglio indicizzabile.
  const skillRoutes: MetadataRoute.Sitemap = allCatalogSkills().map((skill) => ({
    url: `${BASE_URL}/skills/${skill.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...docsRoutes,
    ...clientRoutes,
    ...featureRoutes,
    ...solutionRoutes,
    ...agentRoutes,
    ...skillPluginRoutes,
    ...skillRoutes,
  ];
}
