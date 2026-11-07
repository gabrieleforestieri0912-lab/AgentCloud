// Core manifest shared by every AgentCloud agent.
// Agents CONFIGURE this; they never reimplement the pillars.

export type OAuthScope = string;

export type ToolPermission = "read" | "write" | "destructive";

export interface AgentToolManifest {
  name: string;
  permission: ToolPermission;
  requiresConfirmation?: boolean;
  timeoutMs?: number;
  maxCallsPerRequest?: number;
}

export interface AgentManifest {
  slug: string;
  oauth: {
    provider: string;
    scopes: OAuthScope[];
  }[];
  tools: AgentToolManifest[];
  documents: {
    scope: "agent" | "tenant";
  };
  guardrailPolicy: {
    maxInputLength: number;
    rateLimitPerTenant: number;
    rateLimitPerUser: number;
    forbiddenTopics: string[];
    tone: string;
    disclaimer?: string;
  };
  routing: {
    defaultComplexity: "simple" | "medium" | "complex";
    allowTools: boolean;
    allowRag: boolean;
  };
  cache: {
    exactTtlSeconds: number;
    semanticThreshold: number;
    semanticEnabled: boolean;
  };
}
