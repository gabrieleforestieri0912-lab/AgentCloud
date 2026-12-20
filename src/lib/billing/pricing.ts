/**
 * Costanti di consumo della fatturazione (token e overage).
 *
 * I piani in vendita (Free, Basic, Pro, Max: prezzi, crediti, agenti inclusi)
 * stanno in un solo posto, `lib/plans.ts`, e il cambio di piano in
 * `lib/billing/plan-change.ts`. Qui resta solo ciò che non è un piano: il
 * budget di ripiego e le regole dell'overage a consumo.
 */

/** Budget di token di un abbonamento senza piano né snapshot venduto. */
export const DEFAULT_TOKEN_LIMIT = 300_000;
/** Overage: €0,30 ogni 1.000 token oltre il budget (in centesimi). */
export const OVERAGE_RATE_PER_1000_TOKENS = 30;
/** Oltre questo multiplo del budget l'overage si ferma. */
export const OVERAGE_HARD_CAP_MULTIPLIER = 2;
