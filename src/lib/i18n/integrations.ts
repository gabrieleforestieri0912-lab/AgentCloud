/**
 * Descrizione di un'integrazione nella lingua attiva.
 *
 * `src/lib/integrations.ts` resta la fonte di verità per nome, brand, stato e
 * agente, con la descrizione in italiano. Le traduzioni stanno nel dizionario
 * (`dict.integrationDescriptions`), indicizzate dalla descrizione italiana:
 * così nel browser arriva solo la lingua attiva. Qui non si importa nessuna
 * traduzione di proposito: questo file finisce nella navbar di ogni pagina.
 *
 * Le chiavi sono le descrizioni italiane originali: sono uniche per voce,
 * anche quando il brand si ripete (es. WhatsApp compare due volte con
 * descrizioni diverse). Una descrizione senza traduzione resta in italiano.
 */
export function getIntegrationDescription(
  italianDescription: string,
  descriptions: Readonly<Record<string, string>>,
): string {
  return descriptions[italianDescription] ?? italianDescription;
}
