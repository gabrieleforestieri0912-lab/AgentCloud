// Entitlements server-side (Fase 3). La UI e gli agenti usano SOLO questa
// funzione per sapere cosa è permesso. Legge plans.ts + stato abbonamento.

import { PLANS, FREE_TIER, type Plan } from "./plans";

export type Entitlements = {
  plan: Plan | typeof FREE_TIER;
  includedAgents: number | "all-core";
  credits: number;
  channels: string[];
  stores: number | "unlimited";
  support: string;
};

export async function getEntitlements(userId: string): Promise<Entitlements> {
  // Placeholder: senza DB/Stripe wiring, restituisce il piano free.
  // TODO: leggere lo stato abbonamento da DB (subscriptions) e mappare
  //       legacy-starter / legacy-pro per i clienti esistenti (grandfathering).
  void userId;
  return {
    plan: FREE_TIER,
    includedAgents: FREE_TIER.includedAgents,
    credits: FREE_TIER.credits,
    channels: FREE_TIER.channels,
    stores: FREE_TIER.stores,
    support: FREE_TIER.support,
  };
}

export function planById(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}