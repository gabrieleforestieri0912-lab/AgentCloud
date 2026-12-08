import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { markShopifyUninstalled } from "@/lib/shopify/connections";
import { verifyShopifyWebhookSignature } from "@/lib/shopify/verify-webhook";
import {
  cartRecoveriesForCustomer,
  deleteShopCartRecoveries,
  redactCartRecoveries,
} from "@/lib/shopify/cart-recovery";

/**
 * Webhook di conformità Shopify (privacy webhooks).
 *
 * ── Cosa l'app conserva davvero, per shop ──────────────────────────────────
 * Tre tabelle:
 *
 *   shopify_connections        shop_domain + access token cifrato + scope.
 *                              Nessun dato di cliente del negozio.
 *   shopify_compliance_events  audit: webhook_id, shop_domain, topic, esito.
 *                              Nessun dato personale.
 *   cart_recoveries            un'email di recupero carrello inviata (approvata
 *                              dal merchant): email del cliente, codice sconto,
 *                              date ed eventuale ordine. È l'unico dato di
 *                              cliente del negozio che conserviamo.
 *
 * I prodotti, gli ordini e i clienti che l'agente legge arrivano dalla Admin
 * API di Shopify **durante il run** e non vengono scritti da nessuna parte:
 *
 *   - `conversation_messages` esiste nello schema ma nessuna riga di codice la
 *     scrive; i messaggi di chat stanno nel `localStorage` del browser
 *     (src/components/ChatInterface.tsx);
 *   - `agent_runs` salva solo contatori (`input_tokens`, `output_tokens`,
 *     `tool_calls`), mai il contenuto;
 *   - i tool Shopify non fanno caching (`src/lib/agents/tools.ts`).
 *
 * Quindi per `customers/data_request` e `customers/redact` l'unica superficie
 * è `cart_recoveries`, cercata per shop + email del cliente.
 *
 * Quello che resta da dichiarare a Shopify non è la conservazione ma la
 * **trasmissione**: il risultato di `shopify_list_customers` (nome, cognome,
 * email) entra nel prompt inviato al provider LLM durante il run. Non viene
 * persistito da noi, ma è divulgato a un subprocessor. È scritto in
 * docs/INTEGRATIONS.md e va dichiarato nell'informativa privacy.
 *
 * ── Perché il lavoro pesante è sincrono ────────────────────────────────────
 * Shopify ritenta sui 5xx, e su Vercel una funzione "fire and forget" viene
 * uccisa quando risponde: cancellare in background significherebbe perdere la
 * garanzia che `shop/redact` sia stato onorato. Sono due query indicizzate,
 * quindi restano sotto il timeout e il 200 arriva subito. Se in futuro i
 * dati crescessero, il giusto spostamento è una coda, non un `void` senza
 * attesa.
 */

/** I tre topic di conformità che Shopify invia. */
export const COMPLIANCE_TOPICS = [
  "customers/data_request",
  "customers/redact",
  "shop/redact",
] as const;

export type ComplianceTopic = (typeof COMPLIANCE_TOPICS)[number];

/** Payload che Shopify manda sui topic di conformità. */
export type ShopifyCompliancePayload = {
  shop_domain?: string;
  customer?: { id?: number | string; email?: string; phone?: string };
  orders_requested?: number[];
};

/**
 * `shop/redact`: cancella tutto ciò che riguarda il negozio.
 *
 * Elimina `shopify_connections` (i token: è l'unico dato che vale davvero la
 * pena di cancellare) e le righe di audit precedenti dello stesso negozio.
 * L'evento in corso resta come ricevuta di conformità: senza una traccia che
 * dimostri di aver onorato la richiesta, un revisore non ha modo di verificare
 * nulla, e quella riga non contiene dati di nessun cliente.
 */
export async function deleteShopData(
  shopDomain: string,
  keepWebhookId: string | null,
): Promise<{ connections: number; auditRows: number; cartRecoveries: number }> {
  const admin = createAdminClient();
  if (!admin) throw new Error("Supabase admin client unavailable.");

  const { error: delErr, count: connections } = await admin
    .from("shopify_connections")
    .delete({ count: "exact" })
    .eq("shop_domain", shopDomain);
  if (delErr) {
    throw new Error(`Failed to delete Shopify connections: ${delErr.message}`);
  }

  // Audit del negozio, escluso l'evento corrente. `neq` con NULL non
  // filtrerebbe (NULL <> NULL è NULL in SQL), quindi il caso senza webhook_id
  // va gestito a parte: senza, le righe anonime di quel negozio resterebbero.
  //
  // Best-effort, e NON fatale: la pulizia dell'audit non deve mai bloccare
  // l'erasure. Sono due motivi distinti: la tabella potrebbe non essere stata
  // creata, e — caso verificato il 2026-10-09 — può esistere ed essere corretta
  // mentre PostgREST non la vede, perché la sua schema cache non è stata
  // ricaricata. In entrambi i casi il token deve uscire dal database: se la
  // housekeeping facesse fallire la richiesta, `shop/redact` risponderebbe 500,
  // Shopify ritenterebbe e il negozio resterebbe con i dati.
  let auditRows = 0;
  if (keepWebhookId) {
    const { error: auditErr, count } = await admin
      .from("shopify_compliance_events")
      .delete({ count: "exact" })
      .eq("shop_domain", shopDomain)
      .neq("webhook_id", keepWebhookId);
    if (auditErr) {
      console.warn(
        `Shopify shop/redact: token eliminati, ma pulizia audit saltata (${auditErr.message}).`,
      );
    } else {
      auditRows = count ?? 0;
    }
  }

  // Invii di recupero carrello: dati di clienti del negozio, si cancellano
  // tutti. Errore fatale: un 200 senza questa cancellazione sarebbe falso.
  const cartRecoveries = await deleteShopCartRecoveries(shopDomain);

  return { connections: connections ?? 0, auditRows, cartRecoveries };
}

/**
 * Superfici dove l'app conserva dati di un cliente del negozio. Se se ne
 * aggiunge una, va registrata qui e gestita nei due handler qui sotto.
 */
export const CUSTOMER_DATA_SURFACES: ReadonlyArray<{
  name: string;
  holdsCustomerData: boolean;
}> = [{ name: "cart_recoveries", holdsCustomerData: true }];

/**
 * `customers/data_request`: il merchant chiede i dati del cliente che abbiamo.
 *
 * Gli unici sono gli invii di recupero carrello (email, codice, date, ordine),
 * che il merchant ha anche nella cartella "Inviati" del proprio Gmail, da cui
 * sono partiti. Qui si contano e basta: nei log e nell'audit non finisce mai
 * l'email del cliente.
 */
export async function collectCustomerData(
  shopDomain: string,
  customer: ShopifyCompliancePayload["customer"],
): Promise<{ surfaces: string[]; found: boolean; records: number }> {
  const email = customer?.email?.trim();
  if (!email) return { surfaces: [], found: false, records: 0 };
  const rows = await cartRecoveriesForCustomer(shopDomain, email);
  return {
    surfaces: rows.length ? ["cart_recoveries"] : [],
    found: rows.length > 0,
    records: rows.length,
  };
}

/**
 * `customers/redact`: cancella gli invii di recupero carrello a quel cliente.
 *
 * La chat con i dati del cliente vive nel `localStorage` del browser di chi
 * l'ha scritta e il server non può raggiungerla: è il merchant a doverla
 * rimuovere dai propri utenti (docs/INTEGRATIONS.md).
 */
export async function redactCustomerData(
  shopDomain: string,
  customer: ShopifyCompliancePayload["customer"],
): Promise<{ surfaces: string[]; redacted: number }> {
  const email = customer?.email?.trim();
  if (!email) return { surfaces: [], redacted: 0 };
  const redacted = await redactCartRecoveries(shopDomain, email);
  return { surfaces: ["cart_recoveries"], redacted };
}

export type ComplianceEventOutcome = "new" | "duplicate" | "unavailable";

/**
 * Registra l'evento nella tabella di audit (solo metadati, mai PII).
 * Non lancia mai: un fallimento del logging non deve bloccare la
 * conformità. Ritorna `duplicate` se questo `webhook_id` è già stato visto
 * (retry Shopify) così il chiamante può saltare la riesecuzione.
 */
export async function recordComplianceEvent(opts: {
  webhookId: string | null;
  shopDomain: string;
  topic: string;
}): Promise<ComplianceEventOutcome> {
  try {
    const admin = createAdminClient();
    if (!admin) return "unavailable";
    const { error } = await admin.from("shopify_compliance_events").insert({
      webhook_id: opts.webhookId,
      shop_domain: opts.shopDomain,
      topic: opts.topic,
      status: "received",
    });
    if (!error) return "new";
    if ((error as { code?: string }).code === "23505") return "duplicate";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

/** Aggiorna lo stato dell'evento (best-effort, non lancia mai). */
export async function markComplianceEvent(
  webhookId: string | null,
  status: "completed" | "failed",
): Promise<void> {
  if (!webhookId) return;
  try {
    const admin = createAdminClient();
    if (!admin) return;
    await admin
      .from("shopify_compliance_events")
      .update({ status })
      .eq("webhook_id", webhookId);
  } catch {
    // best-effort: lo stato dell'audit non deve mai rompere la risposta
  }
}

/** True se il topic è uno dei tre di conformità. */
export function isComplianceTopic(topic: string): topic is ComplianceTopic {
  return (COMPLIANCE_TOPICS as readonly string[]).includes(topic);
}

/**
 * Handler unico dei webhook Shopify.
 *
 * Un'unica implementazione per tutte le route, così due endpoint non possono
 * divergere sul comportamento di `shop/redact` (prima uno cancellava e l'altro
 * no: lo stesso topic produceva effetti diversi a seconda dell'URL registrato).
 *
 * Ordine delle operazioni, non negoziabile:
 *   1. secret mancante → 500 (configurazione, non richiesta malformata);
 *   2. `await req.text()` sul corpo GREZZO e verifica HMAC sul grezzo →
 *      401 senza elaborare nulla. `req.json()` solo DOPO, per il routing:
 *      ri-serializzare il corpo cambierebbe i byte e invalida la firma;
 *   3. topic ammesso → elaborazione;
 *   4. topic non previsto dalla route → 400.
 *
 * Nei log finiscono solo topic, shop_domain ed esito. Il payload contiene PII
 * del cliente del negozio e non viene mai stampato.
 */
export async function receiveShopifyWebhook(
  req: NextRequest,
  opts: { allowedTopics: readonly string[] },
): Promise<NextResponse> {
  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "webhook misconfigured" }, { status: 500 });
  }

  // Corpo grezzo: mai `req.json()` prima della verifica della firma.
  const rawBody = await req.text();
  const hmac = req.headers.get("x-shopify-hmac-sha256");
  if (!verifyShopifyWebhookSignature(rawBody, hmac, secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  const topic = req.headers.get("x-shopify-topic") || "";
  if (!opts.allowedTopics.includes(topic)) {
    return NextResponse.json({ error: "unknown topic" }, { status: 400 });
  }

  let payload: ShopifyCompliancePayload | null = null;
  try {
    payload = rawBody ? (JSON.parse(rawBody) as ShopifyCompliancePayload) : null;
  } catch {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  // Header autorevole, fallback al payload (l'header non ci su tutti i topic).
  const shopDomain =
    req.headers.get("x-shopify-shop-domain") ||
    (typeof payload?.shop_domain === "string" ? payload.shop_domain : "");
  const webhookId = req.headers.get("x-shopify-webhook-id");

  if (!shopDomain) {
    return NextResponse.json({ error: "missing shop_domain" }, { status: 400 });
  }

  // Audit + idempotenza (best-effort: mai bloccare la conformità).
  const outcome = await recordComplianceEvent({ webhookId, shopDomain, topic });
  if (outcome === "duplicate") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (topic) {
      case "customers/data_request":
        await collectCustomerData(shopDomain, payload?.customer);
        break;
      case "customers/redact":
        await redactCustomerData(shopDomain, payload?.customer);
        break;
      case "shop/redact":
        await deleteShopData(shopDomain, webhookId);
        break;
      case "app/uninstalled":
        await markShopifyUninstalled(shopDomain);
        break;
      default:
        return NextResponse.json({ error: "unknown topic" }, { status: 400 });
    }
  } catch (e) {
    await markComplianceEvent(webhookId, "failed");
    console.error(
      `Shopify webhook ${topic} for shop ${shopDomain}: failed.`,
      e instanceof Error ? e.message : String(e),
    );
    // 500 così Shopify ritenta: un 200 su una cancellazione fallita sarebbe
    // una dichiarazione falsa di conformità.
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }

  await markComplianceEvent(webhookId, "completed");
  console.info(
    `Shopify webhook ${topic} for shop ${shopDomain}: acknowledged.`,
  );
  return NextResponse.json({ received: true });
}