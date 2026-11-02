/**
 * Tipi e helper per la Documentazione di AgentCloud.
 * Nessuna dipendenza esterna: supporta rendering tipizzato e ricerca rapida.
 */

export type DocCalloutType = "info" | "warning" | "tip";

export interface DocCallout {
  type: DocCalloutType;
  title?: string;
  content: string;
}

export interface DocHeading {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface DocStepItem {
  title: string;
  body: string;
  code?: string;
}

export interface DocTable {
  headers: string[];
  rows: string[][];
}

export interface DocIntegrationRef {
  name: string;
  slug: string;
  status: "available" | "coming_soon";
  description: string;
}

export type DocBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; title: string; id: string }
  | { type: "callout"; callout: DocCallout }
  | { type: "steps"; steps: DocStepItem[] }
  | { type: "code"; code: string; language?: string; filename?: string }
  | { type: "table"; table: DocTable }
  | { type: "badge"; label: string; variant?: "default" | "coming_soon" }
  | { type: "integrations"; items: DocIntegrationRef[] }
  | { type: "list"; items: string[] };

export interface DocPage {
  slug: string[]; // es. ["getting-started", "what-is-agentcloud"]
  title: string;
  description: string;
  sectionId: string;
  order: number;
  headings: DocHeading[];
  blocks: DocBlock[];
  updatedAt?: string;
}

export interface DocSection {
  id: string;
  title: string;
  description: string;
  iconName?: string;
  order: number;
}

