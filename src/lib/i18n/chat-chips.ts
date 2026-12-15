/**
 * Chip di suggerimento sotto l'input della hero: etichetta corta nel bottone,
 * frase estesa nell'input al click. Sono richieste da negozio online
 * (Shopify/WooCommerce), il caso d'uso su cui la landing è centrata.
 */
export type ChatChip = { label: string; prompt: string };

const CHAT_CHIPS: Record<string, ChatChip[]> = {
  it: [
    {
      label: "Carrelli abbandonati di oggi",
      prompt:
        "Mostrami i carrelli abbandonati di oggi, con valore e cliente, e prepara un'email di recupero per ciascuno.",
    },
    {
      label: "Dov'è l'ordine #1234?",
      prompt:
        "Dov'è l'ordine #1234? Dimmi stato, corriere e data di consegna prevista.",
    },
    {
      label: "Più venduti della settimana",
      prompt:
        "Quali sono i 5 prodotti più venduti questa settimana nel mio store?",
    },
    {
      label: "Prodotti in esaurimento",
      prompt:
        "Quali prodotti stanno per finire in magazzino? Ordinali per giorni di scorta rimasti.",
    },
    {
      label: "Risposta a un reclamo",
      prompt:
        "Scrivi la risposta a un cliente insoddisfatto per un ritardo di consegna: scusati senza giri di parole, spiega la causa e proponi un rimedio concreto.",
    },
  ],
  en: [
    {
      label: "Today's abandoned carts",
      prompt:
        "Show me today's abandoned carts, with value and customer, and draft a recovery email for each one.",
    },
    {
      label: "Where is order #1234?",
      prompt:
        "Where is order #1234? Tell me the status, carrier and expected delivery date.",
    },
    {
      label: "Best sellers this week",
      prompt:
        "What are the 5 best-selling products in my store this week?",
    },
    {
      label: "Running low on stock",
      prompt:
        "Which products are about to run out of stock? Sort them by days of stock left.",
    },
    {
      label: "Reply to a complaint",
      prompt:
        "Write the reply to a customer unhappy about a delivery delay: apologize plainly, explain the cause and offer a concrete remedy.",
    },
  ],
  es: [
    {
      label: "Carritos abandonados de hoy",
      prompt:
        "Muéstrame los carritos abandonados de hoy, con valor y cliente, y prepara un email de recuperación para cada uno.",
    },
    {
      label: "¿Dónde está el pedido #1234?",
      prompt:
        "¿Dónde está el pedido #1234? Dime el estado, el transportista y la fecha de entrega prevista.",
    },
    {
      label: "Más vendidos de la semana",
      prompt:
        "¿Cuáles son los 5 productos más vendidos esta semana en mi tienda?",
    },
    {
      label: "Productos con poco stock",
      prompt:
        "¿Qué productos están a punto de agotarse? Ordénalos por días de stock restantes.",
    },
    {
      label: "Respuesta a una queja",
      prompt:
        "Escribe la respuesta a un cliente molesto por un retraso en la entrega: discúlpate sin rodeos, explica la causa y propón una solución concreta.",
    },
  ],
  de: [
    {
      label: "Heutige abgebrochene Warenkörbe",
      prompt:
        "Zeig mir die heute abgebrochenen Warenkörbe mit Wert und Kunde und entwirf für jeden eine Rückhol-E-Mail.",
    },
    {
      label: "Wo ist Bestellung #1234?",
      prompt:
        "Wo ist Bestellung #1234? Nenne mir Status, Versanddienst und voraussichtliches Lieferdatum.",
    },
    {
      label: "Bestseller der Woche",
      prompt:
        "Welche 5 Produkte haben sich diese Woche in meinem Shop am besten verkauft?",
    },
    {
      label: "Knapper Lagerbestand",
      prompt:
        "Welche Produkte sind bald ausverkauft? Sortiere sie nach verbleibenden Lagertagen.",
    },
    {
      label: "Antwort auf eine Beschwerde",
      prompt:
        "Schreib die Antwort an einen Kunden, der wegen einer Lieferverzögerung verärgert ist: entschuldige dich klar, erkläre die Ursache und biete eine konkrete Lösung an.",
    },
  ],
  fr: [
    {
      label: "Paniers abandonnés du jour",
      prompt:
        "Montre-moi les paniers abandonnés d'aujourd'hui, avec montant et client, et prépare un email de relance pour chacun.",
    },
    {
      label: "Où en est la commande #1234 ?",
      prompt:
        "Où en est la commande #1234 ? Donne-moi le statut, le transporteur et la date de livraison prévue.",
    },
    {
      label: "Meilleures ventes de la semaine",
      prompt:
        "Quels sont les 5 produits les plus vendus cette semaine dans ma boutique ?",
    },
    {
      label: "Stock bientôt épuisé",
      prompt:
        "Quels produits sont sur le point d'être en rupture ? Classe-les par jours de stock restants.",
    },
    {
      label: "Réponse à une réclamation",
      prompt:
        "Écris la réponse à un client mécontent d'un retard de livraison : excuse-toi franchement, explique la cause et propose une solution concrète.",
    },
  ],
};

export function chatChipsFor(locale: string): ChatChip[] {
  return CHAT_CHIPS[locale] ?? CHAT_CHIPS.en;
}
