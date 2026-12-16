/**
 * Dal brief al progetto: sceglie team di agenti, integrazioni e un nome con
 * regole sulle parole chiave (it/en/es/de/fr). Nessuna chiamata AI: gira nel
 * browser mentre il visitatore scrive, senza costi e senza latenza.
 * shortcut: parole chiave, non comprensione del testo; in Fase 2 il piano definitivo lo propone l'AI dopo la registrazione.
 */
export type Integration = "shopify" | "woocommerce" | "gmail" | "whatsapp" | "googlecalendar" | "instagram";

type Rule = { agents: string[]; integrations: Integration[]; words: RegExp };

const RULES: Rule[] = [
  { agents: ["web-store-architect"], integrations: [], words: /\b(sito|site|website|landing|pagina|página|seite|vetrina|store|negozio|shop|tienda|boutique|brand|marca|marke|lanciare|launch|lanzar|lancer|starten|apro|open)\w*/i },
  { agents: ["cart-recovery-agent"], integrations: [], words: /\b(carrell|cart|carrito|panier|warenk|abbandon|abandon|recuper|recover)\w*/i },
  { agents: ["support-agent"], integrations: ["gmail"], words: /\b(support|assistenz|clienti|customer|cliente|client|kunden|reclam|complain|ticket|ospiti|guest|huésped|gäste)\w*/i },
  { agents: ["order-shipping-manager"], integrations: [], words: /\b(ordin|order|pedido|commande|bestell|spedi|ship|envío|livraison|versand)\w*/i },
  { agents: ["social-media-agent"], integrations: ["instagram"], words: /\b(marketing|social|instagram|tiktok|post|campagn|campaign|campaña|campagne|kampagne)\w*/i },
  { agents: ["calendar-booking"], integrations: ["googlecalendar"], words: /\b(prenot|book|reserv|termin|appunt|appoint|cita|rendez|studio|clinic|clínica|praxis|fisio|physio)\w*/i },
  { agents: ["reviews-agent"], integrations: [], words: /\b(recension|review|reseñ|avis|bewert)\w*/i },
  { agents: ["lead-capture"], integrations: ["gmail"], words: /\b(contatt|lead|contact|kontakt|prospect)\w*/i },
  { agents: ["quote-agent"], integrations: ["gmail"], words: /\b(preventiv|quote|presupuest|devis|angebot)\w*/i },
  { agents: ["whatsapp-agent"], integrations: ["whatsapp"], words: /\bwhats\w*/i },
  { agents: [], integrations: ["shopify"], words: /\bshopify\b/i },
  { agents: [], integrations: ["woocommerce"], words: /\bwoo\w*/i },
];

export type Plan = { name: string; agents: string[]; integrations: Integration[] };

const STOP = new Set(
  "di del della dei degli il lo la le un una per con su mio mia miei il voglio vorrei lanciare apro aprire gestisco ho un brand of the a an my i want to launch open run for and on de el la los las mi quiero un une le les mon ma je veux ich will ein eine mein meine und für".split(" "),
);

/** Nome proposto: le prime parole significative dopo "di/of/de" o le prime parole del brief. */
function nameFrom(brief: string): string {
  const after = brief.match(/\b(?:di|of|de|d'|von)\s+([^,.:;]{3,40})/i)?.[1] ?? brief;
  // Il nome finisce dove comincia il "come" (su Shopify, e automatizzare…).
  const head = after.split(/\s+(?:su|on|e|and|y|et|und|in|con|with|per|for|sur|auf|en)\s+/i)[0];
  const words = head
    .replace(/[^\p{L}\p{N}' ]/gu, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w.toLowerCase()))
    .slice(0, 3);
  const name = words.join(" ");
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
}

export function planFromBrief(brief: string): Plan {
  const agents: string[] = [];
  const integrations: Integration[] = [];
  for (const rule of RULES) {
    if (!rule.words.test(brief)) continue;
    for (const a of rule.agents) if (!agents.includes(a)) agents.push(a);
    for (const i of rule.integrations) if (!integrations.includes(i)) integrations.push(i);
  }
  // Uno store senza piattaforma indicata parte da Shopify.
  if (agents.includes("cart-recovery-agent") && !integrations.includes("shopify") && !integrations.includes("woocommerce")) {
    integrations.unshift("shopify");
  }
  return { name: nameFrom(brief.trim()), agents, integrations };
}
