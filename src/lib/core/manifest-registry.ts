import { AGENT_MANIFESTS } from "./agent-manifests";
import type { AgentManifest } from "./manifest";

const REGISTRY: Record<string, AgentManifest> = { ...AGENT_MANIFESTS };

export function getManifest(agentId: string): AgentManifest | undefined {
  return REGISTRY[agentId];
}

export function registerManifest(m: AgentManifest): void {
  REGISTRY[m.slug] = m;
}

export function allManifests(): AgentManifest[] {
  return Object.values(REGISTRY);
}
