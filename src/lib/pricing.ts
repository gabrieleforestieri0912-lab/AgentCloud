import { FREE_TIER, GROWTH, SCALE, STARTER, type Plan as BillingPlan } from "./plans";

export type PlanId = "free" | "basic" | "pro" | "max";
export type PlanBadge = "recommended";
export type ComparisonValue = boolean | number | string;

export type Plan = {
  id: PlanId;
  billingPlanId?: BillingPlan["id"];
  priceMonthly: number | null;
  priceYearly: number;
  annualDiscount: number;
  highlighted?: boolean;
  badge?: PlanBadge;
  /** Piano di cui questo include tutto: la card apre con "Tutto di X, più:". */
  includes?: PlanId;
  ctaKey: "startFree" | "choosePlan";
  ctaHref: string;
  features: string[];
};

const checkoutPlan = (
  id: Exclude<PlanId, "free">,
  plan: BillingPlan,
  features: string[],
  extra: Pick<Plan, "badge" | "includes"> = {},
): Plan => ({
  id,
  billingPlanId: plan.id,
  priceMonthly: plan.priceMonthly,
  priceYearly: plan.priceYearly,
  annualDiscount: Math.round(
    (1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100,
  ),
  highlighted: plan.highlight,
  ...extra,
  ctaKey: "choosePlan",
  ctaHref: `/api/billing/payment-link?planId=${plan.id}&vertical=store`,
  features,
});

export const PLANS: Plan[] = [
  {
    id: "free",
    priceMonthly: FREE_TIER.priceMonthly,
    priceYearly: FREE_TIER.priceMonthly,
    annualDiscount: 0,
    ctaKey: "startFree",
    ctaHref: "/signup",
    features: ["freeAssistant", "freeMessages", "noCardRequired", "communitySupport"],
  },
  // Quattro righe per card, sempre nello stesso ordine; Pro e Max elencano
  // solo quello che aggiungono al piano sotto. Il dettaglio sta nel confronto.
  checkoutPlan("basic", STARTER, ["agents3", "credits1000", "webChatAndEmail", "oneStore"]),
  checkoutPlan(
    "pro",
    GROWTH,
    ["allAgents", "credits5000", "whatsappAndInstagram", "prioritySupport"],
    { badge: "recommended", includes: "basic" },
  ),
  checkoutPlan(
    "max",
    SCALE,
    ["credits20000", "multiStore", "autonomousAgents", "dedicatedSupport"],
    { includes: "pro" },
  ),
];

/** Sezioni della tabella di confronto, nell'ordine in cui appaiono. */
export const COMPARISON_GROUPS = ["usage", "channels", "tools", "billing"] as const;
export type ComparisonGroup = (typeof COMPARISON_GROUPS)[number];

export type ComparisonRow = {
  id: string;
  group: ComparisonGroup;
  labelKey: string;
  descriptionKey: string;
  values: Record<PlanId, ComparisonValue>;
};

function supportKey(support: string): string {
  switch (support) {
    case "Community":
      return "community";
    case "Email":
      return "email";
    case "Prioritario":
      return "priority";
    case "SLA dedicato":
      return "dedicated";
    default:
      return support;
  }
}

const ALL: Record<PlanId, ComparisonValue> = { free: true, basic: true, pro: true, max: true };

export const COMPARISON: ComparisonRow[] = [
  {
    id: "usage",
    group: "usage",
    labelKey: "usage",
    descriptionKey: "usage",
    values: {
      free: "freeDaily",
      basic: STARTER.credits,
      pro: GROWTH.credits,
      max: SCALE.credits,
    },
  },
  {
    id: "agents",
    group: "usage",
    labelKey: "agents",
    descriptionKey: "agents",
    values: {
      free: "assistantOnly",
      basic: STARTER.includedAgents,
      pro: "allCore",
      max: "allCore",
    },
  },
  {
    id: "webChat",
    group: "channels",
    labelKey: "webChat",
    descriptionKey: "webChat",
    values: {
      free: true,
      basic: STARTER.channels.includes("Web Chat"),
      pro: GROWTH.channels.includes("Web Chat"),
      max: SCALE.channels.includes("Web Chat"),
    },
  },
  {
    id: "email",
    group: "channels",
    labelKey: "email",
    descriptionKey: "email",
    values: {
      free: FREE_TIER.channels.includes("Email"),
      basic: STARTER.channels.includes("Email"),
      pro: GROWTH.channels.includes("Email"),
      max: SCALE.channels.includes("Email"),
    },
  },
  {
    id: "whatsapp",
    group: "channels",
    labelKey: "whatsapp",
    descriptionKey: "whatsapp",
    values: {
      free: FREE_TIER.channels.includes("WhatsApp"),
      basic: STARTER.channels.includes("WhatsApp"),
      pro: GROWTH.channels.includes("WhatsApp"),
      max: SCALE.channels.includes("WhatsApp"),
    },
  },
  {
    id: "instagram",
    group: "channels",
    labelKey: "instagram",
    descriptionKey: "instagram",
    values: {
      free: FREE_TIER.channels.includes("Instagram"),
      basic: STARTER.channels.includes("Instagram"),
      pro: GROWTH.channels.includes("Instagram"),
      max: SCALE.channels.includes("Instagram"),
    },
  },
  {
    id: "stores",
    group: "channels",
    labelKey: "stores",
    descriptionKey: "stores",
    values: {
      free: FREE_TIER.stores,
      basic: STARTER.stores,
      pro: GROWTH.stores,
      max: SCALE.stores,
    },
  },
  {
    id: "autonomousAgents",
    group: "tools",
    labelKey: "autonomousAgents",
    descriptionKey: "autonomousAgents",
    values: {
      free: false,
      basic: false,
      pro: false,
      max: SCALE.features.includes("Agenti autonomi + SLA"),
    },
  },
  // Strumenti di lavoro: inclusi in ogni piano (le attività programmate richiedono un agente del piano).
  { id: "brain", group: "tools", labelKey: "brain", descriptionKey: "brain", values: ALL },
  { id: "approvals", group: "tools", labelKey: "approvals", descriptionKey: "approvals", values: ALL },
  { id: "schedules", group: "tools", labelKey: "schedules", descriptionKey: "schedules", values: { ...ALL, free: false } },
  { id: "connections", group: "tools", labelKey: "connections", descriptionKey: "connections", values: ALL },
  { id: "runs", group: "tools", labelKey: "runs", descriptionKey: "runs", values: ALL },
  {
    id: "annual",
    group: "billing",
    labelKey: "annual",
    descriptionKey: "annual",
    values: { free: "notApplicable", basic: "annualDiscount", pro: "annualDiscount", max: "annualDiscount" },
  },
  {
    id: "cancel",
    group: "billing",
    labelKey: "cancel",
    descriptionKey: "cancel",
    values: { free: "nothingToCancel", basic: "oneClick", pro: "oneClick", max: "oneClick" },
  },
  {
    id: "support",
    group: "billing",
    labelKey: "support",
    descriptionKey: "support",
    values: {
      free: supportKey(FREE_TIER.support),
      basic: supportKey(STARTER.support),
      pro: supportKey(GROWTH.support),
      max: supportKey(SCALE.support),
    },
  },
];
