import { FREE_TIER, GROWTH, SCALE, STARTER, type Plan as BillingPlan } from "./plans";

export type PlanId = "free" | "basic" | "pro" | "max";
export type ComparisonValue = boolean | number | string;

export type Plan = {
  id: PlanId;
  billingPlanId?: BillingPlan["id"];
  priceMonthly: number | null;
  priceYearly: number;
  annualDiscount: number;
  highlighted?: boolean;
  badge?: "mostChosen";
  ctaKey: "startFree" | "choosePlan";
  ctaHref: string;
  features: string[];
};

const checkoutPlan = (
  id: Exclude<PlanId, "free">,
  plan: BillingPlan,
  features: string[],
): Plan => ({
  id,
  billingPlanId: plan.id,
  priceMonthly: plan.priceMonthly,
  priceYearly: plan.priceYearly,
  annualDiscount: Math.round(
    (1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100,
  ),
  highlighted: plan.highlight,
  badge: plan.highlight ? "mostChosen" : undefined,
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
    features: ["freeMessages", "agents1", "webChat", "communitySupport"],
  },
  checkoutPlan("basic", STARTER, [
    "agents3",
    "credits1000",
    "webChatEmail",
    "oneStore",
    "emailSupport",
  ]),
  checkoutPlan("pro", GROWTH, [
    "allCoreAgents",
    "credits5000",
    "whatsappInstagram",
    "oneStore",
    "prioritySupport",
  ]),
  checkoutPlan("max", SCALE, [
    "bothVerticals",
    "credits20000",
    "multiStore",
    "allChannels",
    "dedicatedSla",
  ]),
];

export type ComparisonRow = {
  id: string;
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

export const COMPARISON: ComparisonRow[] = [
  {
    id: "usage",
    labelKey: "usage",
    descriptionKey: "usage",
    values: {
      free: 5,
      basic: STARTER.credits,
      pro: GROWTH.credits,
      max: SCALE.credits,
    },
  },
  {
    id: "agents",
    labelKey: "agents",
    descriptionKey: "agents",
    values: {
      free: FREE_TIER.includedAgents,
      basic: STARTER.includedAgents,
      pro: "allCore",
      max: "allCore",
    },
  },
  {
    id: "webChat",
    labelKey: "webChat",
    descriptionKey: "webChat",
    values: {
      free: FREE_TIER.channels.includes("Web Chat"),
      basic: STARTER.channels.includes("Web Chat"),
      pro: GROWTH.channels.includes("Web Chat"),
      max: SCALE.channels.includes("Web Chat"),
    },
  },
  {
    id: "email",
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
    id: "bothVerticals",
    labelKey: "bothVerticals",
    descriptionKey: "bothVerticals",
    values: {
      free: false,
      basic: false,
      pro: false,
      max: SCALE.features.includes("Entrambi i verticali"),
    },
  },
  {
    id: "autonomousAgents",
    labelKey: "autonomousAgents",
    descriptionKey: "autonomousAgents",
    values: {
      free: false,
      basic: false,
      pro: false,
      max: SCALE.features.includes("Agenti autonomi + SLA"),
    },
  },
  {
    id: "support",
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
