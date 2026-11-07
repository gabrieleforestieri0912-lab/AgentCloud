import type { Trace } from "./tracing";

const STORE = new Map<string, Trace[]>();

export function recordTrace(t: Trace) {
  const arr = STORE.get(t.tenantId) ?? [];
  arr.push(t);
  // retention: keep last 200 per tenant
  if (arr.length > 200) arr.shift();
  STORE.set(t.tenantId, arr);
}

export function getTraces(tenantId: string, limit = 50): Trace[] {
  const arr = STORE.get(tenantId) ?? [];
  return arr.slice(-limit).reverse();
}

export function clearTraces(tenantId: string) {
  STORE.delete(tenantId);
}
