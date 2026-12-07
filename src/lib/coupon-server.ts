/**
 * Store server-side dei coupon (SOLO server — mai importare dai client
 * component).
 *
 * Perché esiste: il conteggio usi del coupon deve essere unico e condiviso
 * tra `/api/coupon/limit`, `/api/checkout` e `/api/cart/checkout`, e tra
 * TUTTE le istanze del server. Il contatore vive su Supabase
 * (`public.coupon_uses`, vedi supabase/schema-coupon-uses.sql) e il consumo è
 * un UPDATE atomico nella funzione `consume_coupon`: due checkout simultanei
 * non possono superare il limite.
 *
 * Senza Supabase configurato: in sviluppo si usa un contatore in memoria; in
 * produzione il coupon risulta esaurito (fail closed), mai illimitato.
 */
import { createAdminClient } from "@/lib/supabase/admin";
import { COUPON_CODE, COUPON_MAX_USES } from "./coupon";

/** Contatore di ripiego per lo sviluppo locale senza database. */
let devUsed = 0;

function allowDevFallback(): boolean {
  return process.env.NODE_ENV !== "production";
}

/** Usi rimanenti del coupon (0 se esaurito o non verificabile in produzione). */
export async function getCouponRemaining(): Promise<number> {
  const db = createAdminClient();
  if (!db) return allowDevFallback() ? Math.max(COUPON_MAX_USES - devUsed, 0) : 0;

  const { data, error } = await db
    .from("coupon_uses")
    .select("used, max_uses")
    .eq("code", COUPON_CODE)
    .maybeSingle();
  if (error) {
    console.error("coupon: lettura contatore fallita", error.message);
    return 0;
  }
  if (!data) return COUPON_MAX_USES;
  return Math.max(Number(data.max_uses) - Number(data.used), 0);
}

export type ConsumeResult =
  | { ok: true; remaining: number }
  | { ok: false; error: "INVALID_CODE" | "INSUFFICIENT_USES" };

/**
 * Valida il codice e consuma un utilizzo in modo atomico.
 * Da chiamare SOLO al momento della creazione del checkout Stripe, mai al
 * claim del banner: gli usi si consumano con l'acquisto, non con l'intenzione.
 * Se la creazione del checkout fallisce dopo il consumo, chiamare
 * `releaseCoupon` per restituire l'uso.
 */
export async function tryConsumeCoupon(code: unknown): Promise<ConsumeResult> {
  if (code !== COUPON_CODE) return { ok: false, error: "INVALID_CODE" };

  const db = createAdminClient();
  if (!db) {
    if (!allowDevFallback() || devUsed >= COUPON_MAX_USES) {
      return { ok: false, error: "INSUFFICIENT_USES" };
    }
    devUsed += 1;
    return { ok: true, remaining: COUPON_MAX_USES - devUsed };
  }

  const { data, error } = await db.rpc("consume_coupon", {
    p_code: COUPON_CODE,
    p_max_uses: COUPON_MAX_USES,
  });
  if (error) {
    console.error("coupon: consumo fallito", error.message);
    return { ok: false, error: "INSUFFICIENT_USES" };
  }
  const remaining = Number(data);
  if (!Number.isFinite(remaining) || remaining < 0) {
    return { ok: false, error: "INSUFFICIENT_USES" };
  }
  return { ok: true, remaining };
}

/** Restituisce un uso consumato da un checkout che poi non è stato creato. */
export async function releaseCoupon(code: string): Promise<void> {
  if (code !== COUPON_CODE) return;
  const db = createAdminClient();
  if (!db) {
    if (allowDevFallback()) devUsed = Math.max(devUsed - 1, 0);
    return;
  }
  const { error } = await db.rpc("release_coupon", { p_code: COUPON_CODE });
  if (error) console.error("coupon: rilascio fallito", error.message);
}
