import type { DocPage } from "@/lib/docs";
import { PRICING_TIERS } from "@/lib/billing/pricing";

export const BILLING_PAGES: DocPage[] = [
  {
    slug: ["billing", "plans-and-pricing"],
    title: "Plans & Pricing",
    description: "Compare Starter, Pro, and Trial tiers. Transparent pricing with no hidden commitments.",
    sectionId: "billing",
    order: 1,
    headings: [
      { id: "tier-comparison", title: "Plan Comparison", level: 2 },
      { id: "tokens-and-overage", title: "Tokens & Usage Tiers", level: 2 },
      { id: "switching-plans", title: "Upgrading or Changing Plans", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud offers predictable subscription plans designed to scale with your transaction volume and operational workload.",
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
          headers: ["Plan", "Price", "Agents Included", "Token Quota", "Target Scale"],
          rows: PRICING_TIERS.map((tier) => [
            tier.name,
            tier.priceDisplay,
            tier.agentLimitDisplay,
            tier.tokenDisplay,
            tier.description,
          ]),
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Tokens & Usage Tiers",
        id: "tokens-and-overage",
      },
      {
        type: "paragraph",
        text: "Every plan includes a generous monthly token allotment. Once consumed, automations remain active with standard overage protection, or you can top up credits instantly without interrupting live customer queries.",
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
            title: "Select Desired Tier",
            body: "Open the Pricing section on the home page, or Dashboard > Subscriptions.",
          },
          {
            title: "Prorated Billing",
            body: "Upgrades take effect immediately with Stripe prorating your remaining billing period.",
          },
          {
            title: "Instant Agent Slots",
            body: "New agent slots are unlocked right away in your active marketplace inventory.",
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

