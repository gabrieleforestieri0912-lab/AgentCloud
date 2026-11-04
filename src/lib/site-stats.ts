// Statistiche derivate dai dati (Fase 1 — vietato hardcodare questi numeri nel copy).

import { AGENTS } from "./catalog";

export function liveAgentCount(): number {
  return AGENTS.filter((a) => a.status === "live").length;
}

export function categoryCount(): number {
  return new Set(AGENTS.filter((a) => a.status === "live").map((a) => a.category)).size;
}

export function availableIntegrationsCount(): number {
  return new Set(AGENTS.filter((a) => a.status === "live").flatMap((a) => a.integrations)).size;
}

export function comingSoonIntegrationsCount(): number {
  return new Set(AGENTS.filter((a) => a.status === "coming_soon").flatMap((a) => a.integrations)).size;
}

export function priceRange(): { min: number; max: number } {
  const prices = AGENTS.filter((a) => a.status === "live").map((a) => a.pricePerAgent);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function comingSoonAgentCount(): number {
  return AGENTS.filter((a) => a.status === "coming_soon").length;
}