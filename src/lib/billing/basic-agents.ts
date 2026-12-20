/**
 * Agenti del piano Basic: 3 a scelta (pagina prezzi, `lib/plans.ts`).
 *
 * La scelta avviene prima del checkout (selettore sulla pagina prezzi), viaggia
 * nei metadata della sessione Stripe (`agent_ids`) e il webhook attiva solo
 * quegli agenti. Pro e Max includono tutti gli agenti del verticale.
 *
 * Client-safe: nessuna dipendenza server, così selettore, route di checkout e
 * webhook validano con le stesse regole.
 */

import { ACTIVE_18_AGENTS } from "@/lib/agents/feature-flags";
import { STARTER } from "@/lib/plans";

/** Quanti agenti sceglie chi compra il Basic. */
export const BASIC_AGENT_LIMIT = typeof STARTER.includedAgents === "number" ? STARTER.includedAgents : 3;

/**
 * Agenti assegnati quando un checkout Basic arriva senza scelta (link diretti
 * o vecchi): gli stessi tre che la landing presenta "per iniziare".
 */
export const DEFAULT_BASIC_AGENTS = ["support-agent", "lead-capture", "cart-recovery-agent"];

/** Agenti tra cui si può scegliere: quelli attivi nel verticale di lancio. */
export const BASIC_AGENT_CHOICES: readonly string[] = [...new Set(ACTIVE_18_AGENTS)];

/**
 * Scelta valida del Basic da una lista separata da virgole, o null se non lo
 * è: esattamente `BASIC_AGENT_LIMIT` agenti diversi, tutti tra quelli sceglibili.
 */
export function parseBasicAgents(raw: string | null | undefined): string[] | null {
  if (!raw) return null;
  const slugs = [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))];
  if (slugs.length !== BASIC_AGENT_LIMIT) return null;
  if (!slugs.every((slug) => BASIC_AGENT_CHOICES.includes(slug))) return null;
  return slugs;
}
