import type { AgentManifest } from "./manifest";
import { leadCaptureManifest } from "@/agents/lead-capture/manifest";

/**
 * Manifest dei 26 agenti del marketplace.
 *
 * Principio: least privilege reale. Gli scope OAuth sono solo quelli che i
 * tool dichiarati usano davvero (es. `gmail.send` per un agente che spedisce
 * email, non `gmail.modify`); ogni tool di scrittura chiede conferma; ogni
 * agente ha la sua policy guardrail (topic vietati, limiti, disclaimer).
 */
const base = (slug: string, overrides: Partial<AgentManifest> = {}): AgentManifest => ({
  slug,
  oauth: [],
  tools: [],
  documents: { scope: "agent" },
  guardrailPolicy: {
    maxInputLength: 4000,
    rateLimitPerTenant: 60,
    rateLimitPerUser: 20,
    forbiddenTopics: [],
    tone: "professional, concise",
  },
  routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  cache: { exactTtlSeconds: 300, semanticThreshold: 0.92, semanticEnabled: false },
  ...overrides,
});

const noTools = (slug: string, overrides: Partial<AgentManifest> = {}) =>
  base(slug, {
    routing: { defaultComplexity: "medium", allowTools: false, allowRag: true },
    ...overrides,
  });

export const AGENT_MANIFESTS: Record<string, AgentManifest> = {
  "lead-capture": leadCaptureManifest,

  "shopify-agent": base("shopify-agent", {
    oauth: [{ provider: "shopify", scopes: ["read_orders", "read_products"] }],
    tools: [
      { name: "get_orders", permission: "read", timeoutMs: 10000, maxCallsPerRequest: 10 },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["carding", "refund fraud", "counterfeit"],
      tone: "helpful, transactional",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "support-agent": base("support-agent", {
    tools: [
      {
        name: "reply_ticket",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 90,
      rateLimitPerUser: 30,
      forbiddenTopics: ["legal advice", "medical diagnosis", "account takeover"],
      tone: "empathetic, precise",
      disclaimer: "I can help with support requests, not legal or medical advice.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "calendar-booking": base("calendar-booking", {
    // Solo eventi: niente accesso completo al calendario.
    oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/calendar.events"] }],
    tools: [
      {
        name: "create_event",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["double booking", "calendar scraping"],
      tone: "clear, punctual",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: false },
  }),

  "quote-agent": base("quote-agent", {
    tools: [
      {
        name: "generate_quote",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 15000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["price fixing", "discriminatory pricing"],
      tone: "commercial, transparent",
      disclaimer: "Quotes are proposals, not binding contracts.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "reviews-agent": base("reviews-agent", {
    // Scope Business Profile: è l'unico che consente di rispondere alle recensioni.
    oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/business.manage"] }],
    tools: [
      {
        name: "reply_review",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["fake reviews", "defamation", "incentivized reviews"],
      tone: "courteous, factual",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "seo-agent": base("seo-agent", {
    tools: [
      { name: "analyze_seo", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 5 },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["black hat seo", "cloaking", "link schemes"],
      tone: "analytical, practical",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "email-manager": base("email-manager", {
    // Invia soltanto: nessun permesso di lettura o modifica della casella.
    oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/gmail.send"] }],
    tools: [
      {
        name: "send_email",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["phishing", "spam", "credential harvesting"],
      tone: "professional, concise",
      disclaimer: "Outgoing email is sent only after your confirmation.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  copywriter: noTools("copywriter", {
    guardrailPolicy: {
      maxInputLength: 8000,
      rateLimitPerTenant: 90,
      rateLimitPerUser: 30,
      forbiddenTopics: ["plagiarism", "hate speech"],
      tone: "brand-consistent, original",
    },
  }),

  "business-manager": base("business-manager", {
    tools: [
      { name: "run_report", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 },
    ],
    guardrailPolicy: {
      maxInputLength: 8000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["insider trading", "tax evasion"],
      tone: "strategic, evidence-based",
    },
    routing: { defaultComplexity: "complex", allowTools: true, allowRag: true },
  }),

  "finance-manager": base("finance-manager", {
    tools: [
      {
        name: "record_expense",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["tax evasion", "money laundering", "investment advice"],
      tone: "precise, conservative",
      disclaimer: "Not financial or tax advice.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "personal-assistant": noTools("personal-assistant", {
    guardrailPolicy: {
      maxInputLength: 8000,
      rateLimitPerTenant: 120,
      rateLimitPerUser: 40,
      forbiddenTopics: ["credential sharing", "stalking"],
      tone: "warm, efficient",
    },
    routing: { defaultComplexity: "medium", allowTools: false, allowRag: true },
  }),

  "hr-recruiter": base("hr-recruiter", {
    tools: [
      { name: "screen_cv", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: [
        "discriminatory hiring",
        "medical diagnosis",
        "criminal record scoring",
      ],
      tone: "fair, job-related",
      disclaimer: "Screening must stay job-related and bias-aware.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "social-media-agent": base("social-media-agent", {
    oauth: [
      {
        provider: "meta",
        scopes: ["pages_manage_posts", "instagram_content_publish"],
      },
    ],
    tools: [
      {
        name: "publish_post",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 15000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["hate speech", "political campaigning", "medical misinformation"],
      tone: "on-brand, conversational",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "inventory-logistics": base("inventory-logistics", {
    tools: [
      {
        name: "update_stock",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["inventory fraud", "counterfeit goods"],
      tone: "operational, exact",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "order-shipping-manager": base("order-shipping-manager", {
    tools: [
      {
        name: "create_shipment",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 15000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["customs fraud", "smuggling"],
      tone: "logistics-precise",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "cart-recovery-agent": base("cart-recovery-agent", {
    tools: [
      {
        name: "send_recovery",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["dark patterns", "fake scarcity", "spam"],
      tone: "helpful, non-pushy",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "network-marketing": base("network-marketing", {
    tools: [
      {
        name: "enroll_referral",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["pyramid scheme", "income guarantees", "health claims"],
      tone: "compliant, transparent",
      disclaimer: "No income or health claims are allowed.",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "webdev-agent": base("webdev-agent", {
    tools: [
      {
        name: "deploy_site",
        permission: "destructive",
        requiresConfirmation: true,
        timeoutMs: 30000,
        maxCallsPerRequest: 3,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 8000,
      rateLimitPerTenant: 30,
      rateLimitPerUser: 10,
      forbiddenTopics: ["malware", "credential theft", "phishing infrastructure"],
      tone: "technical, cautious",
    },
    routing: { defaultComplexity: "complex", allowTools: true, allowRag: true },
  }),

  "email-agent": base("email-agent", {
    oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/gmail.send"] }],
    tools: [
      {
        name: "send_email",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["phishing", "spam", "credential harvesting"],
      tone: "professional",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "whatsapp-agent": base("whatsapp-agent", {
    oauth: [{ provider: "meta", scopes: ["whatsapp_business_messaging"] }],
    tools: [
      {
        name: "send_whatsapp",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 4000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["spam", "unsolicited messaging", "health claims"],
      tone: "short, respectful",
    },
    routing: { defaultComplexity: "simple", allowTools: true, allowRag: true },
  }),

  "invoice-agent": base("invoice-agent", {
    tools: [
      {
        name: "issue_invoice",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 15000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["invoice fraud", "tax evasion"],
      tone: "formal, accurate",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "analytics-agent": base("analytics-agent", {
    oauth: [
      { provider: "google", scopes: ["https://www.googleapis.com/auth/analytics.readonly"] },
    ],
    tools: [
      { name: "run_report", permission: "read", timeoutMs: 20000, maxCallsPerRequest: 10 },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["personal data scraping", "deanonymization"],
      tone: "data-driven",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "crm-agent": base("crm-agent", {
    oauth: [
      {
        provider: "hubspot",
        scopes: ["crm.objects.contacts.read", "crm.objects.contacts.write"],
      },
    ],
    tools: [
      {
        name: "update_contact",
        permission: "write",
        requiresConfirmation: true,
        timeoutMs: 10000,
        maxCallsPerRequest: 5,
      },
    ],
    guardrailPolicy: {
      maxInputLength: 6000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["contact scraping", "spam"],
      tone: "crm-precise",
    },
    routing: { defaultComplexity: "medium", allowTools: true, allowRag: true },
  }),

  "document-agent": noTools("document-agent", {
    guardrailPolicy: {
      maxInputLength: 10000,
      rateLimitPerTenant: 90,
      rateLimitPerUser: 30,
      forbiddenTopics: ["forged documents", "identity fraud"],
      tone: "document-precise",
    },
  }),

  "research-agent": base("research-agent", {
    tools: [
      { name: "web_search", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 },
    ],
    guardrailPolicy: {
      maxInputLength: 8000,
      rateLimitPerTenant: 60,
      rateLimitPerUser: 20,
      forbiddenTopics: ["doxxing", "illegal surveillance"],
      tone: "analytical, sourced",
    },
    routing: { defaultComplexity: "complex", allowTools: true, allowRag: true },
    cache: { exactTtlSeconds: 60, semanticThreshold: 0.92, semanticEnabled: false },
  }),
};

export function getAgentManifest(slug: string): AgentManifest | undefined {
  return AGENT_MANIFESTS[slug];
}
