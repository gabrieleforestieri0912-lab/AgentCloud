/**
 * Recupero dei carrelli abbandonati (Assistente Marketing).
 *
 * Il flusso, dall'agente al numero in dashboard:
 *   1. `fetchAbandonedCheckouts` legge da Shopify i checkout aperti, non
 *      completati, abbandonati da almeno un'ora negli ultimi giorni;
 *   2. `sendRecoveryBatch` (dopo UNA approvazione per tutto il gruppo) crea
 *      per ogni cliente un codice sconto monouso, compone il link che riapre
 *      il carrello con lo sconto già applicato e invia l'email dal Gmail del
 *      merchant; ogni invio resta in `cart_recoveries`;
 *   3. `syncRecoveredCarts` cerca gli ordini pagati con quei codici (o, senza
 *      sconto, dallo stesso cliente dopo l'invio) e li segna come recuperati:
 *      è il numero "Carrelli recuperati" della dashboard.
 *
 * GDPR: si scrive solo a chi ha accettato il marketing nel checkout
 * (`buyer_accepts_marketing`). Gli altri compaiono nell'elenco ma non
 * ricevono nulla. Ogni checkout riceve al massimo un'email.
 *
 * Perché REST per i checkout: è l'endpoint verificato sulla libreria
 * ufficiale `@shopify/shopify-api` (risorsa `AbandonedCheckout`, versione
 * 2026-07, `GET checkouts.json`). Resta tutto in questo modulo, così il
 * passaggio a GraphQL tocca un punto solo.
 */

import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { SHOPIFY_API_VERSION, shopifyAdminGraphqlUrl } from "./version";

export const RECOVERY_DEFAULTS = {
  discountPercent: 10,
  expiresDays: 7,
  /** Un checkout è "abbandonato" dopo almeno un'ora senza completamento. */
  minAgeHours: 1,
  lookbackDays: 7,
  /** Tetto per batch: limita invii Gmail e codici creati in una volta. */
  maxBatch: 25,
} as const;

export type ShopifyCreds = { shopDomain: string; accessToken: string };

export type AbandonedCheckout = {
  id: string;
  email: string | null;
  firstName: string | null;
  createdAt: string;
  url: string | null;
  total: string;
  currency: string;
  acceptsMarketing: boolean;
  items: Array<{ title: string; quantity: number }>;
};

type RawCheckout = {
  id?: number | string | null;
  email?: string | null;
  created_at?: string | null;
  completed_at?: string | null;
  closed_at?: string | null;
  abandoned_checkout_url?: string | null;
  total_price?: string | null;
  currency?: string | null;
  presentment_currency?: string | null;
  buyer_accepts_marketing?: boolean | null;
  customer?: { first_name?: string | null; email?: string | null } | null;
  line_items?: Array<{ title?: string | null; quantity?: number | null }> | null;
};

/** Normalizza la risposta di `checkouts.json`, scartando i completati. */
export function parseAbandonedCheckouts(json: unknown): AbandonedCheckout[] {
  const list = (json as { checkouts?: RawCheckout[] } | null)?.checkouts;
  if (!Array.isArray(list)) return [];
  return list
    .filter((c) => c && c.id != null && !c.completed_at && !c.closed_at)
    .map((c) => ({
      id: String(c.id),
      email: (c.email || c.customer?.email || null)?.trim().toLowerCase() || null,
      firstName: c.customer?.first_name?.trim() || null,
      createdAt: c.created_at ?? "",
      url: c.abandoned_checkout_url ?? null,
      total: c.total_price ?? "0",
      currency: c.presentment_currency || c.currency || "EUR",
      acceptsMarketing: c.buyer_accepts_marketing === true,
      items: (c.line_items ?? []).map((li) => ({
        title: li.title?.trim() || "?",
        quantity: Number(li.quantity) || 1,
      })),
    }));
}

/** Checkout a cui si può scrivere: email, link e consenso al marketing. */
export function isContactable(c: AbandonedCheckout): boolean {
  return Boolean(c.email && c.url && c.acceptsMarketing);
}

export async function fetchAbandonedCheckouts(
  creds: ShopifyCreds,
  opts: { lookbackDays?: number; minAgeHours?: number; now?: number } = {},
): Promise<{ ok: true; checkouts: AbandonedCheckout[] } | { ok: false; status?: number; error: string }> {
  const now = opts.now ?? Date.now();
  const lookback = Math.min(Math.max(opts.lookbackDays ?? RECOVERY_DEFAULTS.lookbackDays, 1), 30);
  const minAge = Math.max(opts.minAgeHours ?? RECOVERY_DEFAULTS.minAgeHours, 0);
  const params = new URLSearchParams({
    status: "open",
    limit: "250",
    created_at_min: new Date(now - lookback * 86400000).toISOString(),
    created_at_max: new Date(now - minAge * 3600000).toISOString(),
  });
  const url = `https://${creds.shopDomain}/admin/api/${SHOPIFY_API_VERSION}/checkouts.json?${params}`;
  try {
    const res = await fetch(url, { headers: { "X-Shopify-Access-Token": creds.accessToken } });
    if (!res.ok) return { ok: false, status: res.status, error: `${res.status} ${res.statusText}` };
    return { ok: true, checkouts: parseAbandonedCheckouts(await res.json()) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Codice monouso leggibile: BACK + 6 caratteri senza ambiguità (0/O, 1/I). */
export function generateRecoveryCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let out = "";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `BACK-${out}`;
}

/**
 * Link che riapre il carrello. Con un codice passa da `/discount/<codice>`,
 * che applica lo sconto e poi reindirizza al checkout recuperato.
 */
export function recoveryLink(shopDomain: string, checkoutUrl: string, code?: string | null): string {
  if (!code) return checkoutUrl;
  let redirect = checkoutUrl;
  try {
    const u = new URL(checkoutUrl);
    redirect = `${u.pathname}${u.search}`;
  } catch {
    // URL non assoluto: lo si passa così com'è.
  }
  return `https://${shopDomain}/discount/${encodeURIComponent(code)}?redirect=${encodeURIComponent(redirect)}`;
}

/** Sostituisce {chiave} con i valori; le chiavi sconosciute restano visibili. */
export function renderTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}

/** Header MIME con caratteri non ASCII (accenti, emoji) in RFC 2047. */
export function encodeMimeHeader(value: string): string {
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

export function buildRawEmail(to: string, subject: string, body: string): string {
  const raw = [
    `To: ${to}`,
    `Subject: ${encodeMimeHeader(subject.replace(/[\r\n]+/g, " "))}`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    `MIME-Version: 1.0`,
    "",
    Buffer.from(body, "utf8").toString("base64"),
  ].join("\r\n");
  return Buffer.from(raw).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function shopifyGraphQL(creds: ShopifyCreds, query: string, variables: Record<string, unknown>) {
  const res = await fetch(shopifyAdminGraphqlUrl(creds.shopDomain), {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": creds.accessToken },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) return { ok: false as const, status: res.status, error: `${res.status} ${res.statusText}` };
  const json = (await res.json()) as { data?: unknown; errors?: unknown };
  if (json.errors) return { ok: false as const, error: JSON.stringify(json.errors).slice(0, 300) };
  return { ok: true as const, data: json.data };
}

/** Sconto percentuale monouso, valido fino a `endsAt`. */
export async function createRecoveryDiscount(
  creds: ShopifyCreds,
  code: string,
  percent: number,
  endsAt: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const mutation = `
    mutation discountCodeBasicCreate($basicCodeDiscountInput: DiscountCodeBasicInput!) {
      discountCodeBasicCreate(basicCodeDiscountInput: $basicCodeDiscountInput) {
        codeDiscountNode { id }
        userErrors { field message }
      }
    }
  `;
  const result = await shopifyGraphQL(creds, mutation, {
    basicCodeDiscountInput: {
      title: `Recupero carrello ${code}`,
      code,
      startsAt: new Date().toISOString(),
      endsAt,
      usageLimit: 1,
      appliesOncePerCustomer: true,
      customerGets: { value: { percentage: percent / 100 }, items: { all: true } },
      customerSelection: { all: true },
    },
  });
  if (!result.ok) return { ok: false, error: result.error };
  const errors = (result.data as {
    discountCodeBasicCreate?: { userErrors?: Array<{ message?: string }> };
  })?.discountCodeBasicCreate?.userErrors;
  if (errors?.length) return { ok: false, error: errors.map((e) => e.message).join(", ") };
  return { ok: true };
}

async function sendGmail(accessToken: string, to: string, subject: string, body: string) {
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: buildRawEmail(to, subject, body) }),
  });
  if (!res.ok) return { ok: false as const, error: `${res.status} ${res.statusText}` };
  return { ok: true as const };
}

/** Checkout già contattati (un'email per checkout, mai due). */
export async function contactedCheckoutIds(tenantId: string, shopDomain: string): Promise<Set<string>> {
  const db = createAdminClient();
  if (!db) return new Set();
  const { data } = await db
    .from("cart_recoveries")
    .select("checkout_id")
    .eq("tenant_id", tenantId)
    .eq("shop_domain", shopDomain)
    .limit(5000);
  return new Set((data ?? []).map((r: { checkout_id: string }) => r.checkout_id));
}

export type RecoveryBatchInput = {
  checkoutIds: string[];
  discountPercent: number;
  expiresDays: number;
  subject: string;
  message: string;
};

export type RecoveryBatchResult = {
  sent: Array<{ email: string; code: string | null }>;
  skipped: Array<{ id: string; reason: string }>;
  failed: Array<{ id: string; error: string }>;
};

function itemsLine(items: AbandonedCheckout["items"]): string {
  return items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.title}` : i.title)).join(", ");
}

/**
 * Invia il gruppo approvato. Rilegge i checkout da Shopify subito prima
 * dell'invio: chi nel frattempo ha completato l'acquisto, ha tolto il
 * consenso o è già stato contattato viene saltato.
 */
export async function sendRecoveryBatch(opts: {
  tenantId: string;
  creds: ShopifyCreds;
  gmailAccessToken: string;
  input: RecoveryBatchInput;
  now?: number;
}): Promise<RecoveryBatchResult | { error: string }> {
  const { tenantId, creds, gmailAccessToken, input } = opts;
  const now = opts.now ?? Date.now();
  const db = createAdminClient();
  if (!db) return { error: "Database non disponibile: invio annullato." };

  const fresh = await fetchAbandonedCheckouts(creds, { lookbackDays: 30, minAgeHours: 0, now });
  if (!fresh.ok) return { error: `Lettura dei checkout Shopify fallita: ${fresh.error}` };
  const byId = new Map(fresh.checkouts.map((c) => [c.id, c]));
  const already = await contactedCheckoutIds(tenantId, creds.shopDomain);

  const result: RecoveryBatchResult = { sent: [], skipped: [], failed: [] };
  const percent = Math.min(Math.max(Math.round(input.discountPercent), 0), 50);
  const days = Math.min(Math.max(Math.round(input.expiresDays), 1), 30);
  const endsAt = new Date(now + days * 86400000);
  const expires = endsAt.toISOString().slice(0, 10);

  for (const id of input.checkoutIds.slice(0, RECOVERY_DEFAULTS.maxBatch)) {
    const c = byId.get(id);
    if (!c) {
      result.skipped.push({ id, reason: "completato o non più aperto" });
      continue;
    }
    if (already.has(id)) {
      result.skipped.push({ id, reason: "già contattato" });
      continue;
    }
    if (!isContactable(c)) {
      result.skipped.push({ id, reason: c.acceptsMarketing ? "senza email o link" : "nessun consenso al marketing" });
      continue;
    }

    let code: string | null = null;
    if (percent > 0) {
      code = generateRecoveryCode();
      const discount = await createRecoveryDiscount(creds, code, percent, endsAt.toISOString());
      if (!discount.ok) {
        result.failed.push({ id, error: `codice sconto: ${discount.error}` });
        continue;
      }
    }

    const vars = {
      first_name: c.firstName ?? "",
      link: recoveryLink(creds.shopDomain, c.url as string, code),
      code: code ?? "",
      discount: percent > 0 ? `${percent}%` : "",
      expires: percent > 0 ? expires : "",
      items: itemsLine(c.items),
    };
    const subject = renderTemplate(input.subject, vars).trim();
    let body = renderTemplate(input.message, vars).trim();
    // Il link è l'unico elemento indispensabile: se il testo non lo cita,
    // lo si aggiunge in fondo invece di mandare un'email inutile.
    if (!body.includes(vars.link)) body += `\n\n${vars.link}`;

    const mail = await sendGmail(gmailAccessToken, c.email as string, subject, body);
    if (!mail.ok) {
      result.failed.push({ id, error: `Gmail: ${mail.error}` });
      continue;
    }
    const { error } = await db.from("cart_recoveries").insert({
      tenant_id: tenantId,
      shop_domain: creds.shopDomain,
      checkout_id: id,
      customer_email: c.email,
      discount_code: code,
      discount_percent: percent,
      cart_total: Number.parseFloat(c.total) || null,
      currency: c.currency,
      sent_at: new Date(now).toISOString(),
    });
    if (error) console.error("cart_recoveries insert:", error.message);
    result.sent.push({ email: c.email as string, code });
  }
  return result;
}

type PendingRecovery = {
  id: string;
  shop_domain: string;
  customer_email: string;
  discount_code: string | null;
  sent_at: string;
};

/**
 * Segna come recuperati i carrelli che hanno portato a un ordine: con il
 * codice sconto inviato o, senza sconto, un ordine dello stesso cliente dopo
 * l'email. Controlla solo gli invii degli ultimi 30 giorni, al più ogni 15
 * minuti per riga.
 */
export async function syncRecoveredCarts(
  tenantId: string,
  creds: ShopifyCreds,
  now: number = Date.now(),
): Promise<number> {
  const db = createAdminClient();
  if (!db) return 0;
  const { data } = await db
    .from("cart_recoveries")
    .select("id, shop_domain, customer_email, discount_code, sent_at")
    .eq("tenant_id", tenantId)
    .eq("shop_domain", creds.shopDomain)
    .is("recovered_at", null)
    .gte("sent_at", new Date(now - 30 * 86400000).toISOString())
    .or(`checked_at.is.null,checked_at.lt.${new Date(now - 15 * 60000).toISOString()}`)
    .order("sent_at", { ascending: false })
    .limit(30);
  const rows = (data ?? []) as PendingRecovery[];
  let recovered = 0;
  const query = `
    query recoveredOrders($query: String!) {
      orders(first: 5, query: $query, sortKey: CREATED_AT) {
        edges { node { name createdAt discountCodes totalPriceSet { shopMoney { amount currencyCode } } } }
      }
    }
  `;
  for (const row of rows) {
    const filter = row.discount_code
      ? `discount_code:${row.discount_code}`
      : `email:${row.customer_email} AND created_at:>=${row.sent_at}`;
    const res = await shopifyGraphQL(creds, query, { query: filter });
    const checkedAt = new Date(now).toISOString();
    if (!res.ok) {
      await db.from("cart_recoveries").update({ checked_at: checkedAt }).eq("id", row.id);
      continue;
    }
    type Node = { name?: string; createdAt?: string; discountCodes?: string[]; totalPriceSet?: { shopMoney?: { amount?: string; currencyCode?: string } } };
    const orders = ((res.data as { orders?: { edges?: Array<{ node?: Node }> } })?.orders?.edges ?? [])
      .map((e) => e.node)
      .filter((n): n is Node => Boolean(n))
      .filter((n) => !n.createdAt || n.createdAt >= row.sent_at)
      .filter((n) => !row.discount_code || (n.discountCodes ?? []).some((d) => d.toUpperCase() === row.discount_code));
    const order = orders[0];
    if (!order) {
      await db.from("cart_recoveries").update({ checked_at: checkedAt }).eq("id", row.id);
      continue;
    }
    await db
      .from("cart_recoveries")
      .update({
        checked_at: checkedAt,
        recovered_at: order.createdAt ?? checkedAt,
        order_name: order.name ?? null,
        order_total: Number.parseFloat(order.totalPriceSet?.shopMoney?.amount ?? "") || null,
        currency: order.totalPriceSet?.shopMoney?.currencyCode ?? null,
      })
      .eq("id", row.id);
    recovered++;
  }
  return recovered;
}

export type RecoveryStats = { sent: number; recovered: number; revenue: number; currency: string | null };

/** Contatori del mese per la dashboard. */
export async function recoveryStats(tenantId: string, sinceIso: string): Promise<RecoveryStats> {
  const empty = { sent: 0, recovered: 0, revenue: 0, currency: null };
  const db = createAdminClient();
  if (!db) return empty;
  const { data, error } = await db
    .from("cart_recoveries")
    .select("recovered_at, order_total, currency")
    .eq("tenant_id", tenantId)
    .gte("sent_at", sinceIso)
    .limit(5000);
  if (error || !data) return empty;
  const rows = data as Array<{ recovered_at: string | null; order_total: number | null; currency: string | null }>;
  const won = rows.filter((r) => r.recovered_at);
  return {
    sent: rows.length,
    recovered: won.length,
    revenue: won.reduce((sum, r) => sum + (Number(r.order_total) || 0), 0),
    currency: won.find((r) => r.currency)?.currency ?? null,
  };
}

/** GDPR `customers/redact`: cancella gli invii a quel cliente nel negozio. */
export async function redactCartRecoveries(shopDomain: string, email: string): Promise<number> {
  const db = createAdminClient();
  if (!db) throw new Error("Supabase admin client unavailable.");
  const { error, count } = await db
    .from("cart_recoveries")
    .delete({ count: "exact" })
    .eq("shop_domain", shopDomain)
    .eq("customer_email", email.trim().toLowerCase());
  if (error) throw new Error(`cart_recoveries redact: ${error.message}`);
  return count ?? 0;
}

/** GDPR `customers/data_request`: gli invii registrati per quel cliente. */
export async function cartRecoveriesForCustomer(shopDomain: string, email: string) {
  const db = createAdminClient();
  if (!db) return [];
  const { data } = await db
    .from("cart_recoveries")
    .select("checkout_id, discount_code, sent_at, recovered_at, order_name")
    .eq("shop_domain", shopDomain)
    .eq("customer_email", email.trim().toLowerCase());
  return data ?? [];
}

/** GDPR `shop/redact`: cancella tutti gli invii del negozio. */
export async function deleteShopCartRecoveries(shopDomain: string): Promise<number> {
  const db = createAdminClient();
  if (!db) throw new Error("Supabase admin client unavailable.");
  const { error, count } = await db
    .from("cart_recoveries")
    .delete({ count: "exact" })
    .eq("shop_domain", shopDomain);
  if (error) throw new Error(`cart_recoveries shop redact: ${error.message}`);
  return count ?? 0;
}
