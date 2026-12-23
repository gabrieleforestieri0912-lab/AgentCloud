import type { DocPage } from "@/lib/docs";
import { FREE_TIER, PLANS as BILLING_PLANS } from "@/lib/plans";

const pricingRows = [
  [
    FREE_TIER.name,
    `€${FREE_TIER.priceMonthly}/month`,
    String(FREE_TIER.includedAgents),
    "7-day trial with 1,000 credits, then 50 credits a day",
    `${FREE_TIER.stores} store · ${FREE_TIER.channels.join(", ")}`,
  ],
  ...BILLING_PLANS.map((plan) => [
    plan.name,
    `€${plan.priceMonthly}/month`,
    typeof plan.includedAgents === "number" ? String(plan.includedAgents) : "All core",
    `${plan.credits.toLocaleString("en-US")} credits/month`,
    `${plan.stores === "unlimited" ? "Unlimited stores" : `${plan.stores} store`} · ${plan.channels
      .filter((channel) => channel !== "Multi-store")
      .join(", ")}`,
  ]),
];

export const BILLING_PAGES: DocPage[] = [
  {
    slug: ["billing", "plans-and-pricing"],
    title: "Plans & Pricing",
    description: "Compare Free, Basic, Pro, and Max plans with transparent EUR pricing.",
    sectionId: "billing",
    order: 1,
    headings: [
      { id: "tier-comparison", title: "Plan Comparison", level: 2 },
      { id: "credits-and-usage", title: "Credits & Usage", level: 2 },
      { id: "switching-plans", title: "Upgrading or Changing Plans", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud offers Free, Basic, Pro, and Max plans. Paid plans are billed in EUR and scale by monthly credits, included agents, channels, and connected stores.",
      },
      {
        type: "heading",
        level: 2,
        title: "Plan Comparison",
        id: "tier-comparison",
      },
      {
        type: "table",
        table: {
          headers: ["Plan", "Price", "Agents", "Monthly usage", "Stores & channels"],
          rows: pricingRows,
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Credits & Usage",
        id: "credits-and-usage",
      },
      {
        type: "paragraph",
        text: "The Free plan starts with a 7-day trial: every agent and 1,000 credits (1 credit = 1 message to an agent). When the trial ends you keep the Free plan with the assistant only and 50 credits a day (1 credit = 1,000 tokens, as on paid plans), and your chats and settings stay available. To use the other agents you need a paid plan. Basic, Pro, and Max include monthly credits, renewed every month with annual billing too; the available agents, channels, and store limits vary by plan.",
      },
      {
        type: "paragraph",
        text: "Within the monthly credits, paid plans have two rolling limits shared by all your agents: a 5-hour limit (one eighth of the monthly credits, starting with your first message) and a weekly limit (one quarter of the monthly credits). The cloud next to your account in the chat sidebar empties as you use credits: open it to see how many you have left and when they refill.",
      },
      {
        type: "heading",
        level: 2,
        title: "Upgrading or Changing Plans",
        id: "switching-plans",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Select a Plan",
            body: "Open the Pricing section on the home page, or Dashboard > Subscriptions.",
          },
          {
            title: "Secure Checkout",
            body: "Complete checkout for a paid plan through Stripe. Choose monthly or annual billing; annual subscriptions receive a 20% discount.",
          },
          {
            title: "Plan Limits",
            body: "Your selected plan determines the included agents, monthly credits, channels, and connected-store limit.",
          },
        ],
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Review supported payment options and invoice delivery.",
      },
    ],
  },
  {
    slug: ["billing", "payment-methods"],
    title: "Payment Methods & Invoicing",
    description: "Accepted payment cards, PayPal integration, automatic VAT calculation, and tax receipts.",
    sectionId: "billing",
    order: 2,
    headings: [
      { id: "accepted-methods", title: "Accepted Payment Options", level: 2 },
      { id: "invoices-and-vat", title: "Invoicing & VAT Compliance", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Transactions on AgentCloud are processed via industry-standard payment gateways ensuring top-tier security and international compliance.",
      },
      {
        type: "heading",
        level: 2,
        title: "Accepted Payment Options",
        id: "accepted-methods",
      },
      {
        type: "list",
        items: [
          "Credit & Debit Cards: Visa, Mastercard, American Express, and Discover processed securely by Stripe.",
          "Apple Pay & Google Pay: 1-click checkout supported on compatible mobile and desktop browsers.",
          "PayPal: Available for flexible recurring subscriptions.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Invoicing & VAT Compliance",
        id: "invoices-and-vat",
      },
      {
        type: "paragraph",
        text: "For European businesses, entering your valid VIES VAT number at checkout automatically applies reverse charge rules. Monthly PDF invoices including your company legal name, tax code, and line-item details are delivered by email and stored in your account history.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Read our Cancellation & Refund Policy.",
      },
    ],
  },
  {
    slug: ["billing", "cancellation-and-refunds"],
    title: "Cancellation & Refund Policy",
    description: "How to cancel your subscription at any time, prorated renewals, and our refund terms.",
    sectionId: "billing",
    order: 3,
    headings: [
      { id: "cancellation", title: "How to Cancel", level: 2 },
      { id: "refund-terms", title: "Refund Policy Terms", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "You can cancel your subscription at any time without penalty or mandatory lock-in periods.",
      },
      {
        type: "heading",
        level: 2,
        title: "How to Cancel",
        id: "cancellation",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Dashboard Subscriptions",
            body: "Go to Dashboard > Subscriptions and click 'Manage Billing'.",
          },
          {
            title: "Select Cancel Subscription",
            body: "Confirm the cancellation inside the Stripe customer portal.",
          },
          {
            title: "Retain Access Until Period End",
            body: "Your agents remain active through the end of the paid billing cycle, after which no further renewals occur.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Refund Policy Terms",
        id: "refund-terms",
      },
      {
        type: "paragraph",
        text: "We stand by our service with transparent refund terms. If you experience technical faults or were charged unexpectedly, contact support within 14 days for a review.",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Dedicated Refund Terms",
          content: "Review our complete refund guidelines on our dedicated policy page at /refunds.",
        },
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Explore our Security & Privacy architecture.",
      },
    ],
  },
];

