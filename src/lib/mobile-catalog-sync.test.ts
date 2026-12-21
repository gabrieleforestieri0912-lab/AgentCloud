import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AGENTS, agentPriceCents, isAvailable, localizeAgent } from "./agents";
import { BUNDLES } from "./bundles";
import { CONNECTABLE_INTEGRATIONS } from "./integrations";
import { CATALOG as CLI_CATALOG } from "../../cli/src/catalog";

// L'app Flutter (mobile/) e la CLI (cli/) copiano a mano i cataloghi del web:
// questo test fallisce quando le copie divergono, invece di scoprirlo dagli utenti.
const dart = (file: string) =>
  readFileSync(path.join(process.cwd(), "mobile/lib/src/models", file), "utf8");
const str = (block: string, field: string) =>
  block.match(new RegExp(`\\b${field}: '((?:[^'\\\\]|\\\\.)*)'`))?.[1]?.replace(/\\'/g, "'");
const num = (block: string, field: string) =>
  Number(block.match(new RegExp(`\\b${field}: (\\d+)`))?.[1]);
const list = (block: string, field: string) =>
  [...(block.match(new RegExp(`${field}: \\[([\\s\\S]*?)\\]`))?.[1] ?? "").matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(
    (m) => m[1].replace(/\\'/g, "'"),
  );

describe("catalogo app mobile allineato al web", () => {
  it("agenti: ordine, prezzi, stato e testi italiani", () => {
    const app = dart("agent.dart").split(/\n {4}Agent\(/).slice(1).map((b) => ({
      slug: str(b, "slug"),
      name: str(b, "name"),
      shortName: str(b, "shortName"),
      category: str(b, "category"),
      description: str(b, "description"),
      priceCents: num(b, "priceCents"),
      displayPrice: str(b, "displayPrice"),
      active: !/active: false/.test(b),
      setupTime: str(b, "setupTime"),
      tasks: list(b, "capabilities"),
    }));
    // L'app elenca prima i disponibili e poi i "prossimamente".
    const web = [...AGENTS.filter((a) => isAvailable(a.slug)), ...AGENTS.filter((a) => !isAvailable(a.slug))].map(
      (a) => {
        const it = localizeAgent(a, "it");
        return {
          slug: a.slug,
          name: it.name,
          shortName: it.shortName,
          category: it.category,
          description: it.description,
          priceCents: agentPriceCents(a),
          displayPrice: a.price,
          active: isAvailable(a.slug),
          setupTime: it.setupTime,
          tasks: it.tasks,
        };
      },
    );
    expect(app).toEqual(web);
  });

  it("bundle: agenti, prezzi e badge", () => {
    const app = dart("bundle.dart").split(/\n {4}Bundle\(/).slice(1).map((b) => ({
      slug: str(b, "slug"),
      name: str(b, "name"),
      description: str(b, "description"),
      agentSlugs: list(b, "agentSlugs"),
      prices: [num(b, "monthlyCents"), num(b, "quarterlyCents"), num(b, "yearlyCents")],
      badge: str(b, "badge"),
    }));
    expect(app).toEqual(
      BUNDLES.map((b) => ({
        slug: b.slug,
        name: b.name,
        description: b.description,
        agentSlugs: b.agentSlugs,
        prices: [b.pricing.monthly, b.pricing.quarterly, b.pricing.yearly],
        badge: b.badge,
      })),
    );
  });

  it("integrazioni: ordine, nome, categoria, disponibilità e agente", () => {
    const app = [...dart("integration.dart").matchAll(/Integration\((slug: [^\n]*)\),/g)].map(([, b]) => ({
      brand: str(b, "brand"),
      name: str(b, "name"),
      category: str(b, "category"),
      available: /available: true/.test(b),
      agentSlug: str(b, "agentSlug"),
    }));
    expect(app).toEqual(
      CONNECTABLE_INTEGRATIONS.map((i) => ({
        brand: i.brand,
        name: i.name,
        category: i.category,
        available: Boolean(i.available),
        agentSlug: i.agentSlug,
      })),
    );
  });

  it("Estensione: agenti, prezzi e stato", () => {
    // Il catalogo dell'estensione è uno script classico con una costante globale.
    const src = readFileSync(path.join(process.cwd(), "extension/shared/catalog.js"), "utf8");
    const catalog = new Function(`${src}; return AGENT_CATALOG;`)() as Array<Record<string, unknown>>;
    const web = [...AGENTS.filter((a) => isAvailable(a.slug)), ...AGENTS.filter((a) => !isAvailable(a.slug))];
    expect(catalog.map(({ description: _d, ...rest }) => rest)).toEqual(
      web.map((a) => ({
        slug: a.slug,
        name: a.name,
        category: a.category,
        price: a.price,
        comingSoon: !isAvailable(a.slug),
      })),
    );
  });

  it("CLI: agenti, prezzi e stato", () => {
    // La CLI elenca prima i disponibili e poi i "prossimamente", con i nomi canonici.
    const web = [...AGENTS.filter((a) => isAvailable(a.slug)), ...AGENTS.filter((a) => !isAvailable(a.slug))];
    expect(CLI_CATALOG).toEqual(
      web.map((a) => ({
        slug: a.slug,
        name: a.name,
        category: a.category,
        price: a.price,
        comingSoon: !isAvailable(a.slug),
      })),
    );
  });
});
