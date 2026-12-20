/**
 * Helper puri per risolvere gli eventi checkout di Stripe.
 *
 * Perché puri: tenuti senza dipendenze framework/SDK così possono essere
 * unit-testati senza Stripe né Supabase. Ricevono i metadati dell'evento e
 * restituiscono i dati tipizzati che il webhook deve applicare.
 */

import {
  getPlan,
} from "@/lib/billing/pricing";
import {
  SERVICES_LAUNCH_CONFIG,
  SHOPIFY_LAUNCH_CONFIG,
} from "@/lib/agents/feature-flags";
import { getBundleBySlug } from "@/lib/bundles";
import { PLANS } from "@/lib/plans";
import { DEFAULT_BASIC_AGENTS, parseBasicAgents } from "@/lib/billing/basic-agents";

export type Vertical = "shopify" | "services";

export type CheckoutMetadata = {
  userId: string | null;
  email: string | null;
  agentId: string | null;
  agentIds: string[] | null;
  cartId: string | null;
  planId: string | null;
  vertical: Vertical | null;
  tokens: number | null; // monthly token allowance
  source: string | null;
};

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Normalizza i metadati della sessione checkout Stripe in un oggetto tipizzato.
 * Accetta i valori da `session.metadata` (i Payment Links iniettano ogni
 * parametro sotto `metadata[...]`, inclusi `client_reference_id` ed `email`).
 */
export function parseCheckoutMetadata(
  metadata: Record<string, unknown>,
  extra?: { client_reference_id?: unknown; email?: unknown },
): CheckoutMetadata {
  // La chiave nuova è `tokens`; ripiega sulla legacy `conversations` così i
  // payment link creati prima della migrazione ai token continuano a funzionare.
  const tokensRaw = asString(metadata.tokens) ?? asString(metadata.conversations);
  const tokens = tokensRaw ? Number(tokensRaw) : null;
  const vertical = asString(metadata.vertical);

  const agentIdsRaw = asString(metadata.agent_ids) ?? asString(metadata.agentIds);
  const agentIds = agentIdsRaw
    ? agentIdsRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : null;
  return {
    userId:
      asString(metadata.client_reference_id) ??
      asString(metadata.user_id) ??
      asString(extra?.client_reference_id),
    email:
      asString(metadata.email) ?? asString(extra?.email),
    agentId: asString(metadata.agent_id),
    agentIds,
    cartId: asString(metadata.cart_id),
    planId: asString(metadata.plan_id),
    vertical: vertical === "shopify" || vertical === "services" ? vertical : null,
    tokens: tokens !== null && Number.isFinite(tokens) ? tokens : null,
    source: asString(metadata.source),
  };
}

export type CheckoutResolution = {
  agentIds: string[];
  planId: string | null;
  vertical: Vertical | null;
};

/**
 * Mappa un checkout normalizzato alla lista di agenti che il cliente deve
 * possedere e all'allowance mensile di token del proprio piano.
 *
 * - Checkout basati su agente: il singolo agente, con l'allowance configurata.
 * - Checkout basati su piano: tutti gli agenti del verticale, con l'allowance
 *   del piano.
 */
function expandBundleIds(ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    if (id.startsWith("bundle:")) {
      const bundleSlug = id.slice(7).split(":")[0];
      const bundle = getBundleBySlug(bundleSlug);
      if (bundle) out.push(...bundle.agentSlugs);
      else out.push(id);
    } else {
      out.push(id);
    }
  }
  // dedup
  return [...new Set(out)];
}

export function resolveCheckoutAgents(info: CheckoutMetadata): CheckoutResolution {
  // Checkout di un piano: viene prima degli agent_ids, che nel Basic sono i
  // 3 agenti scelti (non un carrello) e non devono far perdere il piano.
  const planResolution = resolvePlanCheckout(info);
  if (planResolution) return planResolution;

  if (info.agentIds && info.agentIds.length > 0) {
    return {
      agentIds: expandBundleIds(info.agentIds),
      planId: null,
      vertical: null,
    };
  }
  if (info.agentId) {
    if (info.agentId.startsWith("bundle:")) {
      const bundleSlug = info.agentId.slice(7).split(":")[0];
      const bundle = getBundleBySlug(bundleSlug);
      if (bundle) {
        return {
          agentIds: [...new Set(bundle.agentSlugs)],
          planId: null,
          vertical: null,
        };
      }
    }
    return {
      agentIds: [info.agentId],
      planId: null,
      vertical: null,
    };
  }

  return {
    agentIds: [],
    planId: null,
    vertical: null,
  };
}

/**
 * Checkout di un piano (`plan_id` + verticale di lancio), o null se non lo è.
 *
 * Basic (tier `starter`): solo i 3 agenti scelti sulla pagina prezzi
 * (`agent_ids`), o i tre di default se la scelta manca o non è valida.
 * Pro e Max: tutti gli agenti del verticale.
 */
function resolvePlanCheckout(info: CheckoutMetadata): CheckoutResolution | null {
  if (!info.planId || !info.vertical) return null;
  // plan_id arriva come `${vertical}-${tier}` (es. "shopify-growth");
  // getPlan si aspetta solo il tier.
  const tier = info.planId.startsWith(`${info.vertical}-`)
    ? info.planId.slice(info.vertical.length + 1)
    : info.planId;
  // I piani in vendita sulla pagina prezzi (Basic/Pro/Max = starter/growth/
  // scale, `lib/plans.ts`) e quelli del vecchio catalogo token
  // (`billing/pricing.ts`, solo starter/growth): basta che il tier esista
  // in uno dei due. Il budget arriva dallo snapshot `tokens` dei metadata.
  const plan =
    getPlan(info.vertical, tier as "starter" | "growth") ??
    PLANS.find((p) => p.id === tier) ??
    null;
  if (!plan) return null;

  const launchConfig =
    info.vertical === "shopify" ? SHOPIFY_LAUNCH_CONFIG : SERVICES_LAUNCH_CONFIG;
  const agentIds =
    tier === "starter"
      ? (parseBasicAgents(info.agentIds?.join(",")) ?? DEFAULT_BASIC_AGENTS)
      : launchConfig.enabledAgents;
  return {
    agentIds: [...agentIds],
    // plan_id è già salvato come `${vertical}-${tier}` dalla route del payment link.
    planId: info.planId,
    vertical: info.vertical,
  };
}
