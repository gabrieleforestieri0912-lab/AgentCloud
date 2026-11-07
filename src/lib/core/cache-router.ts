// Shared cache + router core.

export type Complexity = "simple" | "medium" | "complex";

export interface RouteDecision {
  complexity: Complexity;
  model: string;
  reason: string;
}

export function classifyComplexity(input: { text: string; hasTools: boolean; hasRag: boolean }): Complexity {
  if (input.hasTools || input.hasRag) return "complex";
  if (input.text.length > 500) return "medium";
  return "simple";
}

export interface CacheKeyInput {
  tenantId: string;
  agentId: string;
  model: string;
  prompt: string;
  docVersion: string;
}

export function buildExactCacheKey(input: CacheKeyInput): string {
  const base = `${input.tenantId}|${input.agentId}|${input.model}|${input.prompt.trim().toLowerCase()}|${input.docVersion}`;
  // simple hash
  let h = 0;
  for (let i = 0; i < base.length; i++) h = (h * 31 + base.charCodeAt(i)) >>> 0;
  return `exact:${h.toString(16)}`;
}

export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class ExactCache<T> {
  private store = new Map<string, CacheEntry<T>>();
  constructor(private ttlMs: number) {}
  get(key: string): T | null {
    const e = this.store.get(key);
    if (!e) return null;
    if (Date.now() > e.expiresAt) { this.store.delete(key); return null; }
    return e.value;
  }
  set(key: string, value: T): void {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
  invalidateTenant(tenantId: string): void {
    for (const k of this.store.keys()) if (k.includes(tenantId)) this.store.delete(k);
  }
}

export function shouldUseSemanticCache(params: { hasPersonalData: boolean; usesTools: boolean; timeDependent: boolean }): boolean {
  return !(params.hasPersonalData || params.usesTools || params.timeDependent);
}
