// Fonte di verità dei piani (Fase 1 — niche alignment). D4, D5, D7, D9, D10.

export type PlanId = "starter" | "growth" | "scale" | "legacy-starter" | "legacy-pro";
export type Interval = "month" | "year";

export type Plan = {
  id: PlanId;
  name: string;
  priceMonthly: number; // EUR, IVA esclusa
  priceYearly: number; // EUR, IVA esclusa (mensile * 12 * 0.8)
  includedAgents: number | "all-core";
  credits: number; // crediti/mese
  channels: string[];
  stores: number | "unlimited";
  support: string;
  features: string[];
  stripePriceId: string; // TODO finché non confermati
  highlight?: boolean;
};

export const STARTER: Plan = {
  id: "starter",
  name: "Starter",
  priceMonthly: 19,
  priceYearly: 19 * 12 * 0.8,
  includedAgents: 3,
  credits: 1000,
  channels: ["Web Chat", "Email"],
  stores: 1,
  support: "Email",
  features: ["3 agenti a scelta del verticale", "1.000 crediti/mese", "1 negozio", "Web Chat + Email"],
  stripePriceId: "TODO",
  highlight: false,
};

export const GROWTH: Plan = {
  id: "growth",
  name: "Growth",
  priceMonthly: 49,
  priceYearly: 49 * 12 * 0.8,
  includedAgents: "all-core",
  credits: 5000,
  channels: ["Web Chat", "Email", "WhatsApp", "Instagram"],
  stores: 1,
  support: "Prioritario",
  features: ["Tutti gli agenti core del verticale", "5.000 crediti/mese", "1 negozio", "WhatsApp + Instagram + Email"],
  stripePriceId: "TODO",
  highlight: true,
};

export const SCALE: Plan = {
  id: "scale",
  name: "Scale",
  priceMonthly: 149,
  priceYearly: 149 * 12 * 0.8,
  includedAgents: "all-core",
  credits: 20000,
  channels: ["Web Chat", "Email", "WhatsApp", "Instagram", "Multi-store"],
  stores: "unlimited",
  support: "SLA dedicato",
  features: ["Entrambi i verticali", "20.000 crediti/mese", "Più negozi/canali", "Agenti autonomi + SLA"],
  stripePriceId: "TODO",
  highlight: false,
};

export const PLANS: Plan[] = [STARTER, GROWTH, SCALE];

export const FREE_TIER = {
  id: "free",
  name: "Free",
  priceMonthly: 0,
  includedAgents: 1,
  credits: 0,
  stores: 1,
  channels: ["Web Chat"],
  support: "Community",
};

export const TRIAL = {
  id: "trial",
  name: "Trial 14 giorni",
  days: 14,
  requiresCard: false,
};

export const EXTRA_AGENT_PRICE = 9.99; // EUR/mese per agente aggiuntivo (solo Starter)
export const CREDIT_PACK = { credits: 1000, price: 5 }; // EUR

// Invarianti (Fase 1) — validati in dev
export function validatePlans() {
  const errors: string[] = [];
  // prezzi crescenti
  if (!(STARTER.priceMonthly < GROWTH.priceMonthly && GROWTH.priceMonthly < SCALE.priceMonthly))
    errors.push("prezzi non crescenti");
  // salto <= 3.5x
  if (GROWTH.priceMonthly / STARTER.priceMonthly > 3.5) errors.push("salto starter->growth > 3.5x");
  if (SCALE.priceMonthly / GROWTH.priceMonthly > 3.5) errors.push("salto growth->scale > 3.5x");
  // piano < somma agenti inclusi a la carte (per piani a numero fisso)
  // (placeholder: verifica solo che EXTRA_AGENT_PRICE * includedAgents > priceMonthly)
  if (typeof STARTER.includedAgents === "number" && EXTRA_AGENT_PRICE * STARTER.includedAgents <= STARTER.priceMonthly)
    errors.push("starter non conveniente vs agenti a la carte");
  if (errors.length) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn("[plans] invarianti violati:", errors);
    }
  }
  return errors;
}

if (process.env.NODE_ENV !== "production") validatePlans();