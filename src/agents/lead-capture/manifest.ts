import type { AgentManifest } from "@/lib/core/manifest";

export const leadCaptureManifest: AgentManifest = {
  slug: "lead-capture",
  oauth: [
    {
      provider: "google",
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    },
  ],
  tools: [
    { name: "capture_lead", permission: "write", requiresConfirmation: true, timeoutMs: 10000, maxCallsPerRequest: 5 },
    { name: "list_leads", permission: "read", timeoutMs: 10000, maxCallsPerRequest: 10 },
  ],
  documents: { scope: "agent" },
  guardrailPolicy: {
    maxInputLength: 4000,
    rateLimitPerTenant: 60,
    rateLimitPerUser: 20,
    forbiddenTopics: ["politics", "medical advice"],
    tone: "professional, concise",
    disclaimer: "I can only help with lead capture and qualification.",
  },
  routing: {
    defaultComplexity: "simple",
    allowTools: true,
    allowRag: true,
  },
  cache: {
    exactTtlSeconds: 300,
    semanticThreshold: 0.92,
    semanticEnabled: false,
  },
};
