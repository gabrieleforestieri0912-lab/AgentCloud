/**
 * Connettori: lo stato delle integrazioni di un account e cosa manca a una skill.
 *
 * Perché un modulo separato dalle skill: un "connettore" è un'app collegata
 * (Shopify, Gmail, Notion…), non una competenza. Una skill dichiara di quale
 * connettore ha bisogno; il runtime decide se può funzionare davvero. Tenere la
 * mappa qui evita che ogni pagina reinventi la corrispondenza
 * brand ↔ provider (Microsoft è il caso che sbaglia chi la reinventa: quattro
 * brand, una sola connessione OAuth).
 *
 * Regola che questo modulo rende esplicita: **una skill non concede permessi**.
 * Se il connettore non è collegato, la skill resta nel prompt ma viene marcata
 * `degraded` e il modello deve dire cosa non può fare.
 */

import { BRAND_TO_PROVIDER } from "@/lib/integrations";
import {
  getCatalogPlugin,
  getCatalogSkill,
  resolvePluginIntegrations,
  type SkillPlugin,
} from "@/lib/skills/catalog";

/**
 * Brand UI collegati per questo account, a partire dai provider OAuth.
 *
 * `extraBrands` serve ai canali che non passano da `tenant_integrations`
 * (Shopify e Google hanno tabelle dedicate): chi legge lo stato li aggiunge
 * esplicitamente, invece di far finta che esistano righe generiche.
 */
export function connectedBrandsFrom(
  providers: Iterable<string>,
  extraBrands: Iterable<string> = [],
): Set<string> {
  const brands = new Set<string>(extraBrands);
  for (const provider of providers) {
    let mapped = false;
    for (const [brand, providerId] of Object.entries(BRAND_TO_PROVIDER)) {
      if (providerId === provider) {
        brands.add(brand);
        mapped = true;
      }
    }
    // Provider già in forma brand (`gmail`, `shopify` legacy) o provider senza
    // corrispondenza: lo stato è comunque una connessione attiva.
    if (!mapped) brands.add(provider);
  }
  return brands;
}

/**
 * Connettori obbligatori di un plugin che l'account NON ha collegato.
 *
 * Solo le integrazioni `required` e già disponibili: un'integrazione "in
 * arrivo" non blocca mai l'installazione (regola di prodotto), quindi non deve
 * nemmeno marcare la skill come degradata.
 */
export function missingConnectors(
  plugin: SkillPlugin,
  connectedBrands: ReadonlySet<string>,
): string[] {
  return resolvePluginIntegrations(plugin)
    .filter((i) => i.status === "required" && i.available && !connectedBrands.has(i.brand))
    .map((i) => i.name);
}

/**
 * Connettori mancanti per una skill del catalogo. Una skill utente non
 * appartiene a un plugin: non ha connettori dichiarati.
 */
export function missingConnectorsForCatalogSkill(
  skillSlug: string,
  connectedBrands: ReadonlySet<string>,
): string[] {
  const entry = getCatalogSkill(skillSlug);
  const plugin = entry ? getCatalogPlugin(entry.pluginSlug) : undefined;
  return plugin ? missingConnectors(plugin, connectedBrands) : [];
}
