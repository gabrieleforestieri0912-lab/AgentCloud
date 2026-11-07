import type { AgentManifest } from "./manifest";
import { leadCaptureManifest } from "@/agents/lead-capture/manifest";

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

export const AGENT_MANIFESTS: Record<string, AgentManifest> = {
  "lead-capture": leadCaptureManifest,
  "shopify-agent": base("shopify-agent", { oauth: [{ provider: "shopify", scopes: ["read_orders", "read_products"] }], tools: [{ name: "get_orders", permission: "read", timeoutMs: 10000, maxCallsPerRequest: 10 }] }),
  "support-agent": base("support-agent", { tools: [{ name: "reply_ticket", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "calendar-booking": base("calendar-booking", { oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/calendar"] }], tools: [{ name: "create_event", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "quote-agent": base("quote-agent", { tools: [{ name: "generate_quote", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "reviews-agent": base("reviews-agent", { oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/business.manage"] }], tools: [{ name: "reply_review", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "seo-agent": base("seo-agent", { tools: [{ name: "analyze_seo", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 5 }] }),
  "email-manager": base("email-manager", { oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/gmail.modify"] }], tools: [{ name: "send_email", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "copywriter": base("copywriter", { routing: { defaultComplexity: "medium", allowTools: false, allowRag: true } }),
  "business-manager": base("business-manager", { routing: { defaultComplexity: "complex", allowTools: true, allowRag: true } }),
  "finance-manager": base("finance-manager", { tools: [{ name: "record_expense", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "personal-assistant": base("personal-assistant", { routing: { defaultComplexity: "medium", allowTools: true, allowRag: true } }),
  "hr-recruiter": base("hr-recruiter", { tools: [{ name: "screen_cv", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 }] }),
  "social-media-agent": base("social-media-agent", { tools: [{ name: "publish_post", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "inventory-logistics": base("inventory-logistics", { tools: [{ name: "update_stock", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "order-shipping-manager": base("order-shipping-manager", { tools: [{ name: "create_shipment", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "cart-recovery-agent": base("cart-recovery-agent", { tools: [{ name: "send_recovery", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "network-marketing": base("network-marketing", { tools: [{ name: "enroll_referral", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "webdev-agent": base("webdev-agent", { tools: [{ name: "deploy_site", permission: "destructive", requiresConfirmation: true, timeoutMs: 30000, maxCallsPerRequest: 3 }] }),
  "email-agent": base("email-agent", { oauth: [{ provider: "google", scopes: ["https://www.googleapis.com/auth/gmail.modify"] }], tools: [{ name: "send_email", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "whatsapp-agent": base("whatsapp-agent", { tools: [{ name: "send_whatsapp", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "invoice-agent": base("invoice-agent", { tools: [{ name: "issue_invoice", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "analytics-agent": base("analytics-agent", { tools: [{ name: "run_report", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 }] }),
  "crm-agent": base("crm-agent", { tools: [{ name: "update_contact", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 }] }),
  "document-agent": base("document-agent", { routing: { defaultComplexity: "medium", allowTools: false, allowRag: true } }),
  "research-agent": base("research-agent", { tools: [{ name: "web_search", permission: "read", timeoutMs: 15000, maxCallsPerRequest: 10 }], routing: { defaultComplexity: "complex", allowTools: true, allowRag: true } }),
};

export function getAgentManifest(slug: string): AgentManifest | undefined {
  return AGENT_MANIFESTS[slug];
}
