import { describe, expect, it } from "vitest";
import { getOnboardingCopy } from "@/lib/i18n/onboarding";
import { normalizeTone } from "./constants";
import { buildPlan, hoursTarget, starterPrompt } from "./plan";
import { recommendAgents } from "./recommendation";
import { normalizePatch } from "./schema";

const copy = getOnboardingCopy("it");

const agents = [
  { slug: "shop", name: "Shop Agent", category: "E-commerce & Finance" },
  { slug: "support", name: "Support Agent", category: "Customer Service" },
  { slug: "growth", name: "Growth Agent", category: "Marketing & Sales" },
];

describe("buildPlan", () => {
  it("assegna a ogni area l'agente della categoria giusta, senza ripetizioni", () => {
    const rows = buildPlan({
      copy,
      answers: { goals: ["customers", "marketing"] },
      agents,
      recommended: ["growth", "support"],
    });
    expect(rows.map((r) => r.agent?.slug)).toEqual(["support", "growth"]);
  });

  it("lascia l'agente vuoto se la categoria non è coperta", () => {
    const rows = buildPlan({ copy, answers: { goals: ["dev"] }, agents, recommended: [] });
    expect(rows[0].agent).toBeNull();
  });

  it("usa i testi su misura per i negozi online", () => {
    const rows = buildPlan({
      copy,
      answers: { goals: ["sales-finance"], businessType: "ecommerce" },
      agents,
      recommended: [],
    });
    expect(rows[0].title).toBe(copy.screen4.byType.ecommerce["sales-finance"].title);
    expect(rows[0].agent?.slug).toBe("shop");
  });
});

describe("starterPrompt", () => {
  it("parte dal lavoro che ruba più tempo", () => {
    expect(starterPrompt(copy, { painPoint: "  rispondere alle email ", goals: ["data"] })).toContain(
      "rispondere alle email",
    );
  });

  it("ha una richiesta dedicata a chi sta avviando l'attività", () => {
    expect(starterPrompt(copy, { businessType: "starting", goals: ["data"] })).toBe(
      copy.screen8.starterStarting,
    );
  });

  it("altrimenti usa la prima area scelta", () => {
    expect(starterPrompt(copy, { goals: ["data", "content"] })).toBe(copy.screen8.starterPrompts.data);
  });
});

describe("hoursTarget", () => {
  it("è null se l'utente non ha risposto", () => {
    expect(hoursTarget({})).toBeNull();
    expect(hoursTarget({ weeklyHours: "gt10" })).toBeGreaterThan(0);
  });
});

describe("normalizePatch", () => {
  it("converte i toni della versione precedente", () => {
    expect(normalizePatch({ tone: "direct" }).tone).toBe("concise");
    expect(normalizeTone("nope")).toBeNull();
  });

  it("salva il ruolo libero e le liste vuote", () => {
    const patch = normalizePatch({ roleOther: "un po' di tutto", tools: [], goals: [] });
    expect(patch.roleOther).toBe("un po' di tutto");
    expect(patch.tools).toEqual([]);
    expect(patch.goals).toEqual([]);
  });

  it("accetta i nuovi campi dell'attività", () => {
    const patch = normalizePatch({
      businessType: "local",
      businessName: "Bar Centrale",
      teamSize: "small",
      weeklyHours: "5to10",
      painPoint: "prenotazioni al telefono",
      bogus: 1,
    });
    expect(patch).toMatchObject({
      businessType: "local",
      businessName: "Bar Centrale",
      teamSize: "small",
      weeklyHours: "5to10",
    });
    expect("bogus" in patch).toBe(false);
  });
});

describe("recommendAgents", () => {
  it("il tipo di attività sposta lo scoring a parità di obiettivi", () => {
    const pool = agents.map((a) => ({ ...a, priceCents: 0, integrations: [] }));
    const result = recommendAgents({
      agents: pool,
      eligibleSlugs: pool.map((a) => a.slug),
      businessType: "ecommerce",
    });
    expect(result[0]?.slug).toBe("shop");
  });
});
