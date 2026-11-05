/**
 * Lettura dello stato dei connettori di un account.
 *
 * Perché server-only e separato dal dominio: la mappa brand↔provider è pura
 * (`domain.ts`), qui c'è solo l'I/O verso le tre fonti di verità:
 * `tenant_integrations` (provider OAuth generici), `shopify_connections` e
 * `google_connections` (tabelle dedicate, non righe generiche).
 *
 * Fail-open per necessità: se una tabella non esiste in un ambiente, lo stato
 * è "niente collegato". Non è un permesso concesso per errore (la skill viene
 * solo marcata come degradata), ed evita di rompere il runtime per una
 * migration mancante.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { connectedBrandsFrom } from "./domain";

export async function loadConnectedBrands(accountId: string): Promise<Set<string>> {
  const admin = createAdminClient();
  if (!admin) return new Set();

  try {
    const [integrations, shopify, google] = await Promise.all([
      admin
        .from("tenant_integrations")
        .select("provider, status")
        .eq("tenant_id", accountId),
      admin
        .from("shopify_connections")
        .select("shop_domain")
        .eq("user_id", accountId)
        .is("uninstalled_at", null)
        .limit(1),
      admin
        .from("google_connections")
        .select("user_id")
        .eq("user_id", accountId)
        .maybeSingle(),
    ]);

    const providers = ((integrations.data ?? []) as Array<{
      provider: string;
      status: string | null;
    }>)
      .filter((row) => row.status === "connected")
      .map((row) => row.provider);

    const extraBrands: string[] = [];
    if (Array.isArray(shopify.data) && shopify.data.length > 0) extraBrands.push("shopify");
    if (google.data) extraBrands.push("gmail", "googlecalendar");

    return connectedBrandsFrom(providers, extraBrands);
  } catch {
    return new Set();
  }
}
