import { leadCaptureManifest } from "@/agents/lead-capture/manifest";
import type { AgentManifest } from "./manifest";

const REGISTRY: Record<string, AgentManifest> = {
  "lead-capture": leadCaptureManifest,
};

export function getManifest(agentId: string): AgentManifest | undefined {
  return REGISTRY[agentId];
}

export function registerManifest(m: AgentManifest): void {
  REGISTRY[m.slug] = m;
}
