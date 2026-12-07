/**
 * Merge profondo: le chiavi presenti in `override` vincono, quelle assenti
 * restano dal dizionario base. Gli array sono sostituiti in blocco (un array
 * parziale mescolato a metà sarebbe peggio di un fallback pulito).
 */
export function mergeDeep<T>(base: T, override: unknown): T {
  if (override === undefined) return base;
  if (
    base === null ||
    typeof base !== "object" ||
    Array.isArray(base) ||
    override === null ||
    typeof override !== "object" ||
    Array.isArray(override)
  ) {
    return override as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    out[key] = mergeDeep((base as Record<string, unknown>)[key], value);
  }
  return out as T;
}
