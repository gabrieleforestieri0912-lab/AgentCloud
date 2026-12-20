/**
 * Attività dell'utente: i profili della sua attività online (nome, sito e il
 * resto della Memoria aziendale), tra cui sceglie quella attiva dall'header
 * della dashboard. Chat e agenti usano il profilo dell'attività attiva.
 *
 * Ogni attività è una riga di `business_brains` (unique tenant_id +
 * project_id): la prima ha project_id "default" (la Memoria aziendale di
 * sempre), le altre "biz-<id>". I Progetti della chat usano altri id e
 * restano fuori da questo elenco. Una sola attività è inclusa in ogni piano;
 * dalla seconda in poi serve il Pro (o il Max).
 *
 * Client-safe: niente DB qui (vedi businesses-server.ts).
 */

export const DEFAULT_BUSINESS_ID = "default";
export const ACTIVE_BUSINESS_PREF = "agentcloud_active_business" as const;

export type Business = {
  id: string;
  name: string;
  website: string | null;
};

const BUSINESS_ID = /^(default|biz-[a-z0-9]{8,40})$/;

export function isBusinessId(value: unknown): value is string {
  return typeof value === "string" && BUSINESS_ID.test(value);
}

export function newBusinessId(random: () => string = () => crypto.randomUUID()): string {
  return `biz-${random().replace(/-/g, "").slice(0, 24).toLowerCase()}`;
}

/** Iniziali per il segnaposto del logo: "Studio Yoga Luna" → "SY". */
export function businessInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}

/** Plan tier che permettono più di un'attività. */
const MULTI_BUSINESS_TIERS = new Set(["growth", "scale"]);

/**
 * Può aggiungere un'attività? La prima sempre; dalla seconda serve Pro o Max
 * (gli admin non hanno limiti).
 */
export function canAddBusiness(input: { count: number; tier: string | null; isAdmin: boolean }): boolean {
  if (input.count === 0 || input.isAdmin) return true;
  return input.tier !== null && MULTI_BUSINESS_TIERS.has(input.tier);
}

/** Nome valido: 2-80 caratteri visibili. */
export function cleanBusinessName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  return name.length >= 2 && name.length <= 80 ? name : null;
}

/** Sito valido (facoltativo): http(s), con lo schema aggiunto se manca. */
export function cleanWebsite(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const raw = value.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!url.hostname.includes(".")) return null;
    return url.toString().slice(0, 300);
  } catch {
    return null;
  }
}

/**
 * Attività attiva vista dal browser (copia locale della preferenza, aggiornata
 * dal selettore dell'header e dalla chat all'avvio). "default" se non c'è.
 */
export function readActiveBusinessLocal(): string {
  try {
    const value = typeof window !== "undefined" ? window.localStorage.getItem(ACTIVE_BUSINESS_PREF) : null;
    return isBusinessId(value) ? value : DEFAULT_BUSINESS_ID;
  } catch {
    return DEFAULT_BUSINESS_ID;
  }
}

export function writeActiveBusinessLocal(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_BUSINESS_PREF, id);
  } catch {
    // Storage non disponibile: la chat userà il profilo "default".
  }
}

/** Attività attiva: quella scelta se esiste ancora, altrimenti la prima. */
export function resolveActiveBusiness(businesses: Business[], preferred: unknown): string | null {
  if (businesses.length === 0) return null;
  if (isBusinessId(preferred) && businesses.some((b) => b.id === preferred)) return preferred;
  return businesses[0].id;
}
