/**
 * Dati dei piani AgentCloud. Unico punto di modifica per prezzi e
 * funzionalità: componenti e pagine leggono da qui.
 *
 * I valori marcati TODO sono proposte coerenti con il prodotto; da confermare.
 */
export type PlanId = "free" | "pro" | "business" | "enterprise";

export type Plan = {
  id: PlanId;
  /** Prezzo mensile in euro. null = "Contattaci". */
  priceMonthly: number | null;
  /** Sconto annuale in percentuale (0 = nessuno). */
  annualDiscount: number;
  /** Evidenziato come piano consigliato. */
  highlighted?: boolean;
  /** Badge testuale opzionale. */
  badge?: "mostChosen" | "forTeams";
  /** CTA: chiave usata dal copy i18n. */
  ctaKey: "startFree" | "tryPro" | "talkToUs";
  /** href della CTA. */
  ctaHref: string;
  /** Lista di feature (chiavi i18n). */
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: "free",
    priceMonthly: 0,
    annualDiscount: 0,
    ctaKey: "startFree",
    ctaHref: "/signup",
    features: [
      "agents1",
      "messages5PerDay",
      "integrations1",
      "basicDashboard",
      "communitySupport",
    ],
  },
  {
    id: "pro",
    priceMonthly: 29,
    annualDiscount: 20,
    highlighted: true,
    badge: "mostChosen",
    ctaKey: "tryPro",
    ctaHref: "/signup?plan=pro",
    features: [
      "agents5",
      "messages500PerMonth",
      "allIntegrations",
      "cartLinks",
      "cliAccess",
      "prioritySupport",
      "oneSeat",
    ],
  },
  {
    id: "business",
    priceMonthly: 99,
    annualDiscount: 20,
    badge: "forTeams",
    ctaKey: "talkToUs",
    ctaHref: "/contact",
    features: [
      "agentsUnlimited",
      "messages5000PerMonth",
      "allIntegrations",
      "cartLinks",
      "cliAccess",
      "teamSeats5",
      "sso",
      "dedicatedSupport",
    ],
  },
  {
    id: "enterprise",
    priceMonthly: null,
    annualDiscount: 0,
    ctaKey: "talkToUs",
    ctaHref: "/contact",
    features: [
      "agentsUnlimited",
      "messagesUnlimited",
      "allIntegrations",
      "customIntegrations",
      "teamSeatsUnlimited",
      "ssoSaml",
      "sla",
      "dedicatedCsm",
    ],
  },
];

/** Righe della tabella comparativa: label i18n + valore per piano. */
export type ComparisonRow = {
  labelKey: string;
  values: Record<PlanId, string | boolean>;
};

export const COMPARISON: ComparisonRow[] = [
  { labelKey: "agentsIncluded", values: { free: "1", pro: "5", business: "∞", enterprise: "∞" } },
  { labelKey: "messagesPerMonth", values: { free: "150", pro: "500", business: "5.000", enterprise: "∞" } },
  { labelKey: "integrations", values: { free: "1", pro: "Tutte", business: "Tutte", enterprise: "Tutte + custom" } },
  { labelKey: "shopifyCartLinks", values: { free: false, pro: true, business: true, enterprise: true } },
  { labelKey: "cliAccess", values: { free: false, pro: true, business: true, enterprise: true } },
  { labelKey: "teamSeats", values: { free: "1", pro: "1", business: "5", enterprise: "∞" } },
  { labelKey: "sso", values: { free: false, pro: false, business: true, enterprise: true } },
  { labelKey: "support", values: { free: "Community", pro: "Prioritario", business: "Dedicato", enterprise: "SLA" } },
];
