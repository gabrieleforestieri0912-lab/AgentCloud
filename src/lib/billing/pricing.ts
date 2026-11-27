/**
 * Configurazione prezzi di AgentCloud.
 *
 * Perché qui: pagine pubbliche, checkout, limiti token e notifiche devono
 * usare gli stessi piani. Due verticali: Shopify (e-commerce) e Servizi
 * (prenotazioni calendario). Ognuna ha i piani Starter e Growth; Web Search
 * è solo un add-on. I prezzi sono in centesimi per Stripe.
 */

export const DEFAULT_TOKEN_LIMIT = 300_000;
export const OVERAGE_RATE_PER_1000_TOKENS = 30; // €0,30 per 1.000 token (cents)
export const OVERAGE_HARD_CAP_MULTIPLIER = 2;

export type Plan = {
  id: string;
  name: string;
  price: number; // in centesimi
  priceDisplay: string;
  tokens: number; // token max al mese (input+output)
  features: string[];
  addons?: {
    webSearch?: {
      price: number;
      priceDisplay: string;
      description: string;
    };
  };
};

export type VerticalPricing = {
  vertical: "shopify" | "services";
  plans: {
    starter: Plan;
    growth: Plan;
  };
};

/**
 * Prezzi E-commerce Shopify
 * - Shopify Agent + Lead Capture
 */
export const SHOPIFY_PRICING: VerticalPricing = {
  vertical: "shopify",
  plans: {
    starter: {
      id: "shopify-starter",
      name: "Starter",
      price: 999, // €9,99/mese (999 centesimi)
      priceDisplay: "€9.99/mese",
      tokens: 300_000,
      features: [
        "Fino a 300.000 token/mese",
        "Ricerca prodotti Shopify",
        "Link carrello diretti",
        "Stato ordini",
        "Lead capture",
        "Supporto email",
      ],
      addons: {
        webSearch: {
          price: 499, // €4,99/mese
          priceDisplay: "+€4.99/mese",
          description: "Web search via Chrome/Tavily",
        },
      },
    },
    growth: {
      id: "shopify-growth",
      name: "Growth",
      // Stesso prezzo dello Starter, con 3,3× i token: è la scala dei piani
      // (non quella degli agenti), e un piano "superiore" non può costare meno
      // di quello sotto. Quindi 9,99, che è anche il tetto di prezzo deciso.
      price: 999, // €9,99/mese (999 centesimi)
      priceDisplay: "€9.99/mese",
      tokens: 1_000_000,
      features: [
        "Fino a 1.000.000 token/mese",
        "Tutto del piano Starter",
        "Stato ordini avanzato",
        "Priorità supporto",
        "Analytics base",
      ],
      addons: {
        webSearch: {
          price: 499,
          priceDisplay: "+€4.99/mese",
          description: "Web search via Chrome/Tavily",
        },
      },
    },
  },
};

/**
 * Prezzi Servizi (prenotazione calendario + Lead Capture)
 * - Per ristoranti, professionisti, immobiliare
 */
export const SERVICES_PRICING: VerticalPricing = {
  vertical: "services",
  plans: {
    starter: {
      id: "services-starter",
      name: "Starter",
      price: 999, // €9,99/mese (999 centesimi)
      priceDisplay: "€9.99/mese",
      tokens: 300_000,
      features: [
        "Fino a 300.000 token/mese",
        "Prenotazione appuntamenti",
        "Controllo disponibilità",
        "Lead capture",
        "Supporto email",
      ],
      addons: {
        webSearch: {
          price: 499,
          priceDisplay: "+€4.99/mese",
          description: "Web search via Chrome/Tavily",
        },
      },
    },
    growth: {
      id: "services-growth",
      name: "Growth",
      // Stesso criterio del Growth Shopify: sopra lo Starter, dentro il tetto.
      price: 999, // €9,99/mese (999 centesimi)
      priceDisplay: "€9.99/mese",
      tokens: 1_000_000,
      features: [
        "Fino a 1.000.000 token/mese",
        "Tutto del piano Starter",
        "Reminder automatici",
        "Priorità supporto",
        "Analytics base",
      ],
      addons: {
        webSearch: {
          price: 499,
          priceDisplay: "+€4.99/mese",
          description: "Web search via Chrome/Tavily",
        },
      },
    },
  },
};

/**
 * Restituisce i prezzi per un verticale specifico
 */
export function getPricing(vertical: "shopify" | "services"): VerticalPricing {
  switch (vertical) {
    case "services":
      return SERVICES_PRICING;
    case "shopify":
    default:
      return SHOPIFY_PRICING;
  }
}

/**
 * Restituisce un piano specifico
 */
export function getPlan(
  vertical: "shopify" | "services",
  planId: "starter" | "growth",
): Plan | null {
  const pricing = getPricing(vertical);
  return pricing.plans[planId] || null;
}

/**
 * Piani E-commerce unificati di AgentCloud:
 * - Trial 14 giorni (5 agenti inclusi, €0)
 * - Starter (3 agenti, €9,99/mese)
 * - Pro (5 agenti, €99/mese)
 *
 * Questo è l'unico punto di configurazione per i prezzi e i limiti dei piani.
 */
export type PricingTier = {
  id: "trial" | "starter" | "pro";
  name: string;
  badge?: string;
  price: number; // in centesimi per Stripe (0 per trial)
  priceDisplay: string;
  billingPeriod: string;
  agentCount: number;
  agentLimitDisplay: string;
  description: string;
  tokens: number;
  tokenDisplay: string;
  features: string[];
  cta: string;
  ctaHref: string;
  popular?: boolean;
  highlight?: boolean;
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "trial",
    name: "Trial 14 Giorni",
    badge: "14 giorni gratis",
    price: 0,
    priceDisplay: "€0",
    billingPeriod: "per 14 giorni",
    agentCount: 5,
    agentLimitDisplay: "Tutti i 5 agenti inclusi",
    description:
      "Metti alla prova l'intera squadra di agenti e-commerce sul tuo negozio, senza alcun vincolo o carta di credito.",
    tokens: 50_000,
    tokenDisplay: "50.000 token inclusi",
    features: [
      "14 giorni di prova gratuita completa",
      "Tutti i 5 agenti e-commerce operativi",
      "Integrazione rapida con Shopify e WooCommerce",
      "Customer care e tracking spedizioni attivi",
      "Nessuna carta di credito richiesta",
      "Cancellazione automatica senza costi",
    ],
    cta: "Inizia la prova gratuita",
    ctaHref: "/onboarding",
    popular: false,
    highlight: false,
  },
  {
    id: "starter",
    name: "Starter",
    badge: "Più popolare",
    price: 999, // €9,99 in centesimi
    priceDisplay: "€9.99",
    billingPeriod: "/mese",
    agentCount: 3,
    agentLimitDisplay: "Fino a 3 agenti attivi",
    description:
      "Perfetto per store in crescita che vogliono delegare customer care, tracking ordini e prime analisi.",
    tokens: 300_000,
    tokenDisplay: "300.000 token/mese inclusi",
    features: [
      "3 agenti e-commerce a tua scelta",
      "Assistente Clienti h24 su email e chat",
      "Controllo Ordini e Spedizioni in tempo reale",
      "Report e Insight di base su vendite e margini",
      "Integrazioni Shopify, WooCommerce, Gmail",
      "300.000 token/mese inclusi",
      "Supporto prioritario via email",
    ],
    cta: "Attiva Starter",
    ctaHref: "/api/billing/payment-link?planId=starter&vertical=shopify",
    popular: true,
    highlight: true,
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Automazione totale",
    price: 9900, // €99 in centesimi (€99-129/mese)
    priceDisplay: "€99",
    billingPeriod: "/mese",
    agentCount: 5,
    agentLimitDisplay: "Tutti i 5 agenti attivi",
    description:
      "Per store e brand e-commerce che desiderano automazione end-to-end, da magazzino a recupero carrelli.",
    tokens: 1_500_000,
    tokenDisplay: "1.500.000 token/mese inclusi",
    features: [
      "Tutti i 5 agenti e-commerce operativi",
      "Marketing Assistant (recupero carrelli abbandonati)",
      "Gestione Magazzino con alert scorte e riordino",
      "Report e Insight avanzati con previsioni",
      "Canali multipli: WhatsApp, Instagram, Email",
      "1.500.000 token/mese inclusi",
      "Supporto dedicato 7/7 con SLA prioritario",
    ],
    cta: "Passa a Pro",
    ctaHref: "/api/billing/payment-link?planId=growth&vertical=shopify",
    popular: false,
    highlight: false,
  },
];

