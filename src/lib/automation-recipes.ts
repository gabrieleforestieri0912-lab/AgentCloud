/**
 * Ricette di automazione per settore, mostrate sotto la chat vuota.
 *
 * Una ricetta non è un compito da fare una volta ("scrivi un'email") ma un
 * lavoro ricorrente con agente, frequenza e istruzioni già decisi: al click la
 * chat apre "Nuova automazione" compilata, e basta confermare. Gli agenti
 * citati sono quelli abilitati di default (feature-flags ACTIVE_18_AGENTS):
 * una ricetta con un agente che l'utente non ha porta alla sua pagina.
 *
 * Testi completi nelle cinque lingue core, le altre ricadono sull'inglese.
 */

import type { SchedulePreset } from "@/lib/agents/schedule-draft";

export type RecipeSector = "ecommerce" | "services" | "marketing";

export const RECIPE_SECTORS: readonly RecipeSector[] = ["ecommerce", "services", "marketing"];

type RecipeText = { label: string; name: string; instructions: string };

export type AutomationRecipe = {
  id: string;
  sector: RecipeSector;
  agentSlug: string;
  preset: Exclude<SchedulePreset, "custom" | "hourly">;
  /** HH:MM nel fuso dell'utente. */
  time: string;
  /** 0 = domenica … 6 = sabato; solo per "weekly". */
  weekday?: number;
};

export type LocalizedRecipe = AutomationRecipe & RecipeText;

export const AUTOMATION_RECIPES: readonly AutomationRecipe[] = [
  { id: "orders-digest", sector: "ecommerce", agentSlug: "shopify-agent", preset: "daily", time: "08:00" },
  { id: "abandoned-carts", sector: "ecommerce", agentSlug: "cart-recovery-agent", preset: "daily", time: "10:00" },
  { id: "low-stock", sector: "ecommerce", agentSlug: "inventory-logistics", preset: "weekly", weekday: 1, time: "08:30" },
  { id: "review-replies", sector: "ecommerce", agentSlug: "reviews-agent", preset: "weekdays", time: "10:00" },
  { id: "inbox-digest", sector: "services", agentSlug: "email-manager", preset: "weekdays", time: "08:00" },
  { id: "quote-followup", sector: "services", agentSlug: "quote-agent", preset: "weekly", weekday: 1, time: "09:00" },
  { id: "overdue-invoices", sector: "services", agentSlug: "finance-manager", preset: "weekly", weekday: 5, time: "16:00" },
  { id: "social-week", sector: "marketing", agentSlug: "social-media-agent", preset: "weekly", weekday: 1, time: "09:00" },
  { id: "blog-ideas", sector: "marketing", agentSlug: "seo-agent", preset: "weekly", weekday: 2, time: "10:00" },
  { id: "weekly-report", sector: "marketing", agentSlug: "business-manager", preset: "weekly", weekday: 5, time: "17:00" },
];

type Copy = {
  sectors: Record<RecipeSector, string>;
  heading: string;
  /** Avviso nel dialog quando l'agente della ricetta non è attivo. */
  needsAgent: string;
  activateAgent: string;
  recipes: Record<string, RecipeText>;
};

const it: Copy = {
  sectors: { ecommerce: "Negozio online", services: "Servizi e studi", marketing: "Marketing" },
  heading: "Lavori che un agente può fare da solo, ogni giorno",
  needsAgent: "Questa ricetta è pensata per {agent}, che non è ancora attivo: puoi usare un tuo agente o attivarlo.",
  activateAgent: "Attiva {agent}",
  recipes: {
    "orders-digest": {
      label: "Ogni mattina riassumi gli ordini di ieri",
      name: "Riepilogo ordini di ieri",
      instructions:
        "Riassumi gli ordini di ieri del negozio: numero di ordini, incasso, prodotti più venduti e ordini con problemi (pagamento in sospeso, spedizione in ritardo, reso richiesto). Chiudi con le 3 cose da fare oggi.",
    },
    "abandoned-carts": {
      label: "Ogni giorno recupera i carrelli abbandonati",
      name: "Recupero carrelli",
      instructions:
        "Trova i carrelli abbandonati nelle ultime 24 ore e prepara per ciascuno l'email di recupero con il link al carrello e un codice sconto del 10%. Non scrivere a chi ha già comprato o ha già ricevuto un'email. Le email partono solo dopo la mia approvazione. Chiudi con quanti carrelli sono stati recuperati finora.",
    },
    "low-stock": {
      label: "Ogni lunedì segnala i prodotti sotto scorta",
      name: "Prodotti sotto scorta",
      instructions:
        "Controlla le giacenze e elenca i prodotti che finiranno entro 14 giorni al ritmo di vendita attuale, con quantità da riordinare. Metti in cima i più venduti.",
    },
    "review-replies": {
      label: "Ogni giorno prepara le risposte alle nuove recensioni",
      name: "Risposte alle recensioni",
      instructions:
        "Leggi le recensioni arrivate dall'ultima esecuzione e prepara una risposta per ciascuna, nel tono del brand. Per le recensioni negative proponi una soluzione concreta. Non pubblicare nulla senza approvazione.",
    },
    "inbox-digest": {
      label: "Ogni mattina riassumi le email importanti",
      name: "Email importanti del giorno",
      instructions:
        "Leggi le email arrivate da ieri mattina e riassumi solo quelle che richiedono una mia azione: chi scrive, cosa chiede, entro quando. Ignora newsletter e notifiche automatiche.",
    },
    "quote-followup": {
      label: "Ogni lunedì elenca i preventivi da sollecitare",
      name: "Preventivi da sollecitare",
      instructions:
        "Elenca i preventivi inviati da più di 7 giorni senza risposta, con cliente, importo e data di invio. Per ciascuno prepara una breve email di sollecito da approvare.",
    },
    "overdue-invoices": {
      label: "Ogni venerdì controlla le fatture scadute",
      name: "Fatture scadute",
      instructions:
        "Elenca le fatture scadute e non pagate, ordinate per importo, con giorni di ritardo. Prepara un promemoria cortese per i clienti in ritardo da più di 15 giorni, da approvare prima dell'invio.",
    },
    "social-week": {
      label: "Ogni lunedì prepara i post della settimana",
      name: "Piano post della settimana",
      instructions:
        "Prepara 3 post per la settimana (testo, idea per l'immagine, orario consigliato) coerenti con il Business Brain. Lasciali come bozze da approvare.",
    },
    "blog-ideas": {
      label: "Ogni martedì proponi 3 articoli per il blog",
      name: "Idee per il blog",
      instructions:
        "Proponi 3 articoli per il blog con titolo, parola chiave principale, intento di ricerca e scaletta in 5 punti. Evita argomenti già proposti nelle settimane precedenti.",
    },
    "weekly-report": {
      label: "Ogni venerdì un report della settimana",
      name: "Report della settimana",
      instructions:
        "Prepara un report della settimana: risultati principali, cosa è andato meglio e peggio rispetto alla settimana precedente, e 3 priorità per la prossima. Massimo una pagina.",
    },
  },
};

const en: Copy = {
  sectors: { ecommerce: "Online store", services: "Services and firms", marketing: "Marketing" },
  heading: "Jobs an agent can do on its own, every day",
  needsAgent: "This recipe is built for {agent}, which isn't active yet: use one of your agents or activate it.",
  activateAgent: "Activate {agent}",
  recipes: {
    "orders-digest": {
      label: "Every morning, summarize yesterday's orders",
      name: "Yesterday's orders summary",
      instructions:
        "Summarize yesterday's store orders: number of orders, revenue, best sellers and orders with problems (pending payment, late shipping, return requested). End with the 3 things to do today.",
    },
    "abandoned-carts": {
      label: "Every day, win back abandoned carts",
      name: "Cart recovery",
      instructions:
        "Find the carts abandoned in the last 24 hours and prepare a recovery email for each, with the cart link and a 10% discount code. Don't write to anyone who already bought or already got an email. Emails go out only after I approve them. End with how many carts have been recovered so far.",
    },
    "low-stock": {
      label: "Every Monday, flag low-stock products",
      name: "Low-stock products",
      instructions:
        "Check inventory and list the products that will run out within 14 days at the current sales pace, with quantities to reorder. Put best sellers first.",
    },
    "review-replies": {
      label: "Every day, draft replies to new reviews",
      name: "Review replies",
      instructions:
        "Read the reviews received since the last run and draft a reply for each, in the brand voice. For negative reviews, offer a concrete fix. Don't publish anything without approval.",
    },
    "inbox-digest": {
      label: "Every morning, summarize important emails",
      name: "Today's important emails",
      instructions:
        "Read the emails received since yesterday morning and summarize only those that need action from me: who wrote, what they ask, by when. Skip newsletters and automated notifications.",
    },
    "quote-followup": {
      label: "Every Monday, list quotes to follow up",
      name: "Quotes to follow up",
      instructions:
        "List quotes sent more than 7 days ago with no reply, with customer, amount and send date. For each, draft a short follow-up email to approve.",
    },
    "overdue-invoices": {
      label: "Every Friday, check overdue invoices",
      name: "Overdue invoices",
      instructions:
        "List overdue unpaid invoices, sorted by amount, with days overdue. Draft a polite reminder for customers more than 15 days late, to approve before sending.",
    },
    "social-week": {
      label: "Every Monday, prepare the week's posts",
      name: "This week's post plan",
      instructions:
        "Prepare 3 posts for the week (copy, image idea, suggested time) consistent with the Business Brain. Leave them as drafts to approve.",
    },
    "blog-ideas": {
      label: "Every Tuesday, pitch 3 blog articles",
      name: "Blog ideas",
      instructions:
        "Pitch 3 blog articles with title, main keyword, search intent and a 5-point outline. Avoid topics pitched in previous weeks.",
    },
    "weekly-report": {
      label: "Every Friday, a weekly report",
      name: "Weekly report",
      instructions:
        "Prepare a weekly report: key results, what went better and worse than the previous week, and 3 priorities for next week. One page at most.",
    },
  },
};

const es: Copy = {
  sectors: { ecommerce: "Tienda online", services: "Servicios y despachos", marketing: "Marketing" },
  heading: "Trabajos que un agente puede hacer solo, cada día",
  needsAgent: "Esta receta está pensada para {agent}, que aún no está activo: usa uno de tus agentes o actívalo.",
  activateAgent: "Activar {agent}",
  recipes: {
    "orders-digest": {
      label: "Cada mañana resume los pedidos de ayer",
      name: "Resumen de pedidos de ayer",
      instructions:
        "Resume los pedidos de ayer de la tienda: número de pedidos, ingresos, productos más vendidos y pedidos con problemas (pago pendiente, envío retrasado, devolución solicitada). Termina con las 3 cosas que hacer hoy.",
    },
    "abandoned-carts": {
      label: "Cada día, recupera los carritos abandonados",
      name: "Recuperación de carritos",
      instructions:
        "Encuentra los carritos abandonados en las últimas 24 horas y prepara para cada uno un email de recuperación con el enlace al carrito y un código de descuento del 10 %. No escribas a quien ya compró o ya recibió un email. Los emails salen solo cuando los apruebo. Termina con cuántos carritos se han recuperado hasta ahora.",
    },
    "low-stock": {
      label: "Cada lunes avisa de los productos con poco stock",
      name: "Productos con poco stock",
      instructions:
        "Revisa el inventario y enumera los productos que se agotarán en 14 días al ritmo de venta actual, con cantidades a reponer. Pon primero los más vendidos.",
    },
    "review-replies": {
      label: "Cada día prepara respuestas a las nuevas reseñas",
      name: "Respuestas a reseñas",
      instructions:
        "Lee las reseñas recibidas desde la última ejecución y prepara una respuesta para cada una, con el tono de la marca. Para las negativas, propone una solución concreta. No publiques nada sin aprobación.",
    },
    "inbox-digest": {
      label: "Cada mañana resume los emails importantes",
      name: "Emails importantes del día",
      instructions:
        "Lee los emails recibidos desde ayer por la mañana y resume solo los que requieren una acción mía: quién escribe, qué pide y para cuándo. Ignora newsletters y notificaciones automáticas.",
    },
    "quote-followup": {
      label: "Cada lunes enumera los presupuestos por reclamar",
      name: "Presupuestos por reclamar",
      instructions:
        "Enumera los presupuestos enviados hace más de 7 días sin respuesta, con cliente, importe y fecha de envío. Para cada uno prepara un breve email de seguimiento para aprobar.",
    },
    "overdue-invoices": {
      label: "Cada viernes revisa las facturas vencidas",
      name: "Facturas vencidas",
      instructions:
        "Enumera las facturas vencidas y no pagadas, ordenadas por importe, con días de retraso. Prepara un recordatorio cortés para los clientes con más de 15 días de retraso, para aprobar antes de enviarlo.",
    },
    "social-week": {
      label: "Cada lunes prepara las publicaciones de la semana",
      name: "Plan de publicaciones semanal",
      instructions:
        "Prepara 3 publicaciones para la semana (texto, idea de imagen, hora sugerida) coherentes con el Business Brain. Déjalas como borradores para aprobar.",
    },
    "blog-ideas": {
      label: "Cada martes propone 3 artículos para el blog",
      name: "Ideas para el blog",
      instructions:
        "Propone 3 artículos para el blog con título, palabra clave principal, intención de búsqueda y un guion de 5 puntos. Evita temas ya propuestos en semanas anteriores.",
    },
    "weekly-report": {
      label: "Cada viernes un informe de la semana",
      name: "Informe semanal",
      instructions:
        "Prepara un informe de la semana: resultados principales, qué fue mejor y peor que la semana anterior y 3 prioridades para la próxima. Una página como máximo.",
    },
  },
};

const de: Copy = {
  sectors: { ecommerce: "Onlineshop", services: "Dienstleister und Kanzleien", marketing: "Marketing" },
  heading: "Aufgaben, die ein Agent jeden Tag selbst erledigt",
  needsAgent: "Dieses Rezept ist für {agent} gedacht, der noch nicht aktiv ist: Nutze einen deiner Agenten oder aktiviere ihn.",
  activateAgent: "{agent} aktivieren",
  recipes: {
    "orders-digest": {
      label: "Jeden Morgen die Bestellungen von gestern zusammenfassen",
      name: "Bestellungen von gestern",
      instructions:
        "Fasse die gestrigen Shop-Bestellungen zusammen: Anzahl, Umsatz, Bestseller und Bestellungen mit Problemen (offene Zahlung, verspäteter Versand, Rücksendung angefragt). Schließe mit den 3 Aufgaben für heute.",
    },
    "abandoned-carts": {
      label: "Jeden Tag abgebrochene Warenkörbe zurückholen",
      name: "Warenkorb-Rückgewinnung",
      instructions:
        "Finde die in den letzten 24 Stunden abgebrochenen Warenkörbe und bereite für jeden eine E-Mail mit Warenkorb-Link und 10-%-Rabattcode vor. Schreib niemandem, der schon gekauft oder schon eine E-Mail bekommen hat. E-Mails gehen erst nach meiner Freigabe raus. Schließ damit ab, wie viele Warenkörbe bisher zurückgewonnen wurden.",
    },
    "low-stock": {
      label: "Jeden Montag Produkte mit niedrigem Bestand melden",
      name: "Produkte mit niedrigem Bestand",
      instructions:
        "Prüfe den Lagerbestand und liste die Produkte, die beim aktuellen Verkaufstempo innerhalb von 14 Tagen ausgehen, mit Nachbestellmengen. Bestseller zuerst.",
    },
    "review-replies": {
      label: "Jeden Tag Antworten auf neue Bewertungen vorbereiten",
      name: "Antworten auf Bewertungen",
      instructions:
        "Lies die seit dem letzten Lauf eingegangenen Bewertungen und entwirf zu jeder eine Antwort in der Markenstimme. Biete bei negativen Bewertungen eine konkrete Lösung an. Nichts ohne Freigabe veröffentlichen.",
    },
    "inbox-digest": {
      label: "Jeden Morgen wichtige E-Mails zusammenfassen",
      name: "Wichtige E-Mails des Tages",
      instructions:
        "Lies die E-Mails seit gestern Morgen und fasse nur die zusammen, bei denen ich handeln muss: wer schreibt, was gefragt wird, bis wann. Newsletter und automatische Benachrichtigungen überspringen.",
    },
    "quote-followup": {
      label: "Jeden Montag offene Angebote zum Nachfassen auflisten",
      name: "Angebote zum Nachfassen",
      instructions:
        "Liste Angebote, die vor mehr als 7 Tagen ohne Antwort verschickt wurden, mit Kunde, Betrag und Versanddatum. Entwirf zu jedem eine kurze Nachfass-E-Mail zur Freigabe.",
    },
    "overdue-invoices": {
      label: "Jeden Freitag überfällige Rechnungen prüfen",
      name: "Überfällige Rechnungen",
      instructions:
        "Liste überfällige, unbezahlte Rechnungen nach Betrag sortiert, mit Verzugstagen. Entwirf eine höfliche Erinnerung für Kunden mit mehr als 15 Tagen Verzug, zur Freigabe vor dem Versand.",
    },
    "social-week": {
      label: "Jeden Montag die Posts der Woche vorbereiten",
      name: "Post-Plan der Woche",
      instructions:
        "Bereite 3 Posts für die Woche vor (Text, Bildidee, empfohlene Uhrzeit), passend zum Business Brain. Als Entwürfe zur Freigabe lassen.",
    },
    "blog-ideas": {
      label: "Jeden Dienstag 3 Blogartikel vorschlagen",
      name: "Blog-Ideen",
      instructions:
        "Schlage 3 Blogartikel vor mit Titel, Hauptkeyword, Suchintention und einer Gliederung in 5 Punkten. Themen aus den Vorwochen vermeiden.",
    },
    "weekly-report": {
      label: "Jeden Freitag ein Wochenbericht",
      name: "Wochenbericht",
      instructions:
        "Erstelle einen Wochenbericht: wichtigste Ergebnisse, was besser und schlechter lief als in der Vorwoche, und 3 Prioritäten für nächste Woche. Höchstens eine Seite.",
    },
  },
};

const fr: Copy = {
  sectors: { ecommerce: "Boutique en ligne", services: "Services et cabinets", marketing: "Marketing" },
  heading: "Des tâches qu'un agent fait seul, chaque jour",
  needsAgent: "Cette recette est conçue pour {agent}, qui n'est pas encore actif : utilise l'un de tes agents ou active-le.",
  activateAgent: "Activer {agent}",
  recipes: {
    "orders-digest": {
      label: "Chaque matin, résumer les commandes d'hier",
      name: "Résumé des commandes d'hier",
      instructions:
        "Résume les commandes d'hier de la boutique : nombre de commandes, chiffre d'affaires, meilleures ventes et commandes à problème (paiement en attente, expédition en retard, retour demandé). Termine par les 3 choses à faire aujourd'hui.",
    },
    "abandoned-carts": {
      label: "Chaque jour, relancez les paniers abandonnés",
      name: "Relance des paniers",
      instructions:
        "Trouve les paniers abandonnés ces dernières 24 heures et prépare pour chacun un e-mail de relance avec le lien du panier et un code de réduction de 10 %. N'écris pas à ceux qui ont déjà acheté ou déjà reçu un e-mail. Les e-mails ne partent qu'après mon accord. Termine par le nombre de paniers récupérés jusqu'ici.",
    },
    "low-stock": {
      label: "Chaque lundi, signaler les produits en rupture proche",
      name: "Produits en stock bas",
      instructions:
        "Vérifie les stocks et liste les produits qui seront épuisés sous 14 jours au rythme de vente actuel, avec les quantités à réapprovisionner. Meilleures ventes en premier.",
    },
    "review-replies": {
      label: "Chaque jour, préparer les réponses aux nouveaux avis",
      name: "Réponses aux avis",
      instructions:
        "Lis les avis reçus depuis la dernière exécution et prépare une réponse pour chacun, dans la voix de la marque. Pour les avis négatifs, propose une solution concrète. Ne publie rien sans approbation.",
    },
    "inbox-digest": {
      label: "Chaque matin, résumer les e-mails importants",
      name: "E-mails importants du jour",
      instructions:
        "Lis les e-mails reçus depuis hier matin et résume seulement ceux qui demandent une action de ma part : qui écrit, ce qui est demandé, pour quand. Ignore newsletters et notifications automatiques.",
    },
    "quote-followup": {
      label: "Chaque lundi, lister les devis à relancer",
      name: "Devis à relancer",
      instructions:
        "Liste les devis envoyés il y a plus de 7 jours sans réponse, avec client, montant et date d'envoi. Pour chacun, prépare un court e-mail de relance à approuver.",
    },
    "overdue-invoices": {
      label: "Chaque vendredi, vérifier les factures échues",
      name: "Factures échues",
      instructions:
        "Liste les factures échues et impayées, triées par montant, avec les jours de retard. Prépare un rappel courtois pour les clients en retard de plus de 15 jours, à approuver avant l'envoi.",
    },
    "social-week": {
      label: "Chaque lundi, préparer les posts de la semaine",
      name: "Plan des posts de la semaine",
      instructions:
        "Prépare 3 posts pour la semaine (texte, idée d'image, heure conseillée) cohérents avec le Business Brain. Laisse-les en brouillon à approuver.",
    },
    "blog-ideas": {
      label: "Chaque mardi, proposer 3 articles de blog",
      name: "Idées pour le blog",
      instructions:
        "Propose 3 articles de blog avec titre, mot-clé principal, intention de recherche et un plan en 5 points. Évite les sujets déjà proposés les semaines précédentes.",
    },
    "weekly-report": {
      label: "Chaque vendredi, un rapport de la semaine",
      name: "Rapport hebdomadaire",
      instructions:
        "Prépare un rapport de la semaine : résultats clés, ce qui a mieux ou moins bien marché que la semaine précédente, et 3 priorités pour la suivante. Une page maximum.",
    },
  },
};

const COPY: Record<string, Copy> = { it, en, es, de, fr };

function copyFor(locale: string): Copy {
  return COPY[locale] ?? en;
}

export function recipeSectorLabels(locale: string): Record<RecipeSector, string> {
  return copyFor(locale).sectors;
}

export function recipesHeading(locale: string): string {
  return copyFor(locale).heading;
}

export function recipeAgentCopy(locale: string): { needsAgent: string; activateAgent: string } {
  const c = copyFor(locale);
  return { needsAgent: c.needsAgent, activateAgent: c.activateAgent };
}

export function localizedRecipes(locale: string, sector?: RecipeSector): LocalizedRecipe[] {
  const copy = copyFor(locale);
  return AUTOMATION_RECIPES.filter((r) => !sector || r.sector === sector).map((r) => ({
    ...r,
    ...(copy.recipes[r.id] ?? en.recipes[r.id]),
  }));
}

/**
 * Settore da mostrare per primo: quello con più agenti già attivi
 * sull'account; a parità (o senza agenti) il negozio online, che è la
 * verticale di lancio.
 */
export function suggestedSector(ownedAgentSlugs: readonly string[]): RecipeSector {
  let best: RecipeSector = "ecommerce";
  let bestScore = 0;
  for (const sector of RECIPE_SECTORS) {
    const score = AUTOMATION_RECIPES.filter(
      (r) => r.sector === sector && ownedAgentSlugs.includes(r.agentSlug),
    ).length;
    if (score > bestScore) {
      best = sector;
      bestScore = score;
    }
  }
  return best;
}
