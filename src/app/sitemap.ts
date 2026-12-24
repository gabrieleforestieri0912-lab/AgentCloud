import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { AGENTS } from "@/lib/agents";
import { SKILL_PLUGINS, allCatalogSkills } from "@/lib/skills/catalog";
import { FEATURE_PATHS, FEATURE_SLUGS } from "@/lib/i18n/featureDetails";
import { URL_LOCALES, languageAlternates, absoluteUrl, isLocalizablePath } from "@/lib/i18n/locale-paths";
import { DEFAULT_LOCALE } from "@/lib/i18n/constants";
import { SOLUTION_PATHS, SOLUTION_SLUGS } from "@/lib/i18n/solutions";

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
      // Prezzi: piani, confronto completo e domande sui piani.
      url: `${BASE_URL}/plans`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      // FAQ pubblica: contenuto informativo linkato dal footer.
      url: `${BASE_URL}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/help`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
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
    {
      // Cookie Policy: linkata dal banner e dal footer, pubblica come /privacy.
      url: `${BASE_URL}/cookie-policy`,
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

  // Le pagine tradotte compaiono una volta per lingua, ognuna con le altre versioni.
  return [
    ...staticRoutes,
    ...docsRoutes,
    ...clientRoutes,
    ...featureRoutes,
    ...solutionRoutes,
    ...agentRoutes,
    ...skillPluginRoutes,
    ...skillRoutes,
  ].flatMap((entry) => {
    const path = entry.url.slice(BASE_URL.length) || "/";
    if (!isLocalizablePath(path)) return [entry];
    const alternates = { languages: languageAlternates(BASE_URL, path) };
    return [DEFAULT_LOCALE, ...URL_LOCALES].map((locale) => ({
      ...entry,
      url: absoluteUrl(BASE_URL, path, locale),
      alternates,
    }));
  });
}
