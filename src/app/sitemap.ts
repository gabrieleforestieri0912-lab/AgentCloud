import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { AGENTS } from "@/lib/agents";
import { SKILL_PLUGINS, allCatalogSkills } from "@/lib/skills/catalog";
import { FEATURE_PATHS, FEATURE_SLUGS } from "@/lib/i18n/featureDetails";
import { pathLocales, languageAlternates, absoluteUrl, isLocalizablePath } from "@/lib/i18n/locale-paths";
import { DEFAULT_LOCALE } from "@/lib/i18n/constants";
import { SOLUTION_PATHS, SOLUTION_SLUGS } from "@/lib/i18n/solutions";

import { DOC_PAGES } from "@/content/docs";
import { GUIDES_UPDATED, GUIDE_SLUGS } from "@/content/guides";

const BASE_URL = getSiteUrl();

// Sitemap.xml generato a runtime: elenca le rotte statiche principali più una
// voce per ogni agente pubblicato, così ogni pagina prodotto è indicizzabile.
// `lastModified` c'è solo dove la data è vera: se è sempre "adesso", Google la ignora.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/agents`,
      changeFrequency: "weekly",
      priority: 0.9,
    },

    {
      url: `${BASE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      // Pagina sicurezza: contenuto di fiducia linkato dalla navbar.
      url: `${BASE_URL}/security`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/integrations`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/skills`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      // Catalogo pacchetti: sezione autonoma rispetto alle singole skill.
      url: `${BASE_URL}/plugins`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/bundles`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/docs`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/changelog`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      // Guida "Crea la tua competenza": arriva dal catalogo, quindi è
      // indicizzabile insieme a `/skills`.
      url: `${BASE_URL}/docs/skills`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/mobile`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      // Indice "App ed estensioni": pubblica e linkata da home e footer.
      url: `${BASE_URL}/apps`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      // Prezzi: piani, confronto completo e domande sui piani.
      url: `${BASE_URL}/plans`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      // FAQ pubblica: contenuto informativo linkato dal footer.
      url: `${BASE_URL}/faq`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/help`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE_URL}/refunds`,
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      // Cookie Policy: linkata dal banner e dal footer, pubblica come /privacy.
      url: `${BASE_URL}/cookie-policy`,
      changeFrequency: "yearly",
      priority: 0.1,
    },
  ];

  // Pagine dinamiche della documentazione
  const docsRoutes: MetadataRoute.Sitemap = DOC_PAGES.map((page) => ({
    url: `${BASE_URL}/docs/${page.slug.join("/")}`,
    lastModified: page.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const guideRoutes: MetadataRoute.Sitemap = ["", ...GUIDE_SLUGS.map((slug) => `/${slug}`)].map((path) => ({
    url: `${BASE_URL}/guides${path}`,
    lastModified: GUIDES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Ogni client dell'ecosistema ha la propria pagina di dettaglio, aperta
  // dalle card di /apps: vanno indicizzate come /apps.
  const clientRoutes: MetadataRoute.Sitemap = ["/cli", "/extension", "/desktop"].map(
    (path) => ({
      url: `${BASE_URL}${path}`,
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  // Le pagine di dettaglio delle funzionalità (link "Vedi dettagli" in home).
  const featureRoutes: MetadataRoute.Sitemap = FEATURE_SLUGS.map((slug) => ({
    url: `${BASE_URL}${FEATURE_PATHS[slug]}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Le pagine dedicate delle soluzioni (dropdown navbar) sono URL canoniche.
  const solutionRoutes: MetadataRoute.Sitemap = SOLUTION_SLUGS.map((slug) => ({
    url: `${BASE_URL}${SOLUTION_PATHS[slug]}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Ogni agente pubblicato ha la propria URL canonica indicizzabile.
  const agentRoutes: MetadataRoute.Sitemap = AGENTS.map((agent) => ({
    url: `${BASE_URL}/agents/${agent.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Ogni pagina plugin è una URL autonoma: il catalogo è parte dell'offerta
  // e va indicizzato, non nascosto dietro la griglia.
  const skillPluginRoutes: MetadataRoute.Sitemap = SKILL_PLUGINS.map((plugin) => ({
    url: `${BASE_URL}/plugins/${plugin.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Ogni singola competenza ha la sua pagina di dettaglio indicizzabile.
  const skillRoutes: MetadataRoute.Sitemap = allCatalogSkills().map((skill) => ({
    url: `${BASE_URL}/skills/${skill.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Le pagine tradotte compaiono una volta per lingua, ognuna con le altre versioni.
  return [
    ...staticRoutes,
    ...docsRoutes,
    ...guideRoutes,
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
    return [DEFAULT_LOCALE, ...pathLocales(path)].map((locale) => ({
      ...entry,
      url: absoluteUrl(BASE_URL, path, locale),
      alternates,
    }));
  });
}
