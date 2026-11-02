import type { DocPage, DocBlock } from "@/lib/docs";
import { en } from "@/lib/i18n/dictionaries";

const allFaqItems = [...en.faq.items, ...en.faq.extra];

const faqBlocks: DocBlock[] = [
  {
    type: "paragraph",
    text: "Here are the most frequently asked questions regarding AgentCloud, our autonomous agents, tool integrations, safety boundaries, and pricing. This list is kept continuously in sync with our homepage and help desk.",
  },
  {
    type: "callout",
    callout: {
      type: "info",
      title: "Need personalized assistance?",
      content: "If you have specific workflow questions or custom integration requests, reach out directly to our team at info@agentcloud.agency.",
    },
  },
];

allFaqItems.forEach((faq, index) => {
  faqBlocks.push({
    type: "heading",
    level: 2,
    title: faq.q,
    id: `faq-${index + 1}`,
  });
  faqBlocks.push({
    type: "paragraph",
    text: faq.a,
  });
});

export const FAQ_PAGES: DocPage[] = [
  {
    slug: ["faq", "common-questions"],
    title: "Frequently Asked Questions (FAQ)",
    description: `Browse ${allFaqItems.length} common questions and answers about AgentCloud setup, Shopify connectivity, daily messages, and privacy.`,
    sectionId: "faq",
    order: 1,
    headings: allFaqItems.map((faq, index) => ({
      id: `faq-${index + 1}`,
      title: faq.q,
      level: 2,
    })),
    blocks: faqBlocks,
  },
];

