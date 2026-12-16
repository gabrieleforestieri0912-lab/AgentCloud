/**
 * Testi della sezione scura "integrazioni a passi" della landing
 * (`IntegrationStepsSection`): un titolo e cinque passi che si attivano
 * scorrendo. Modulo a parte come ./pricing: testi usati da un solo componente.
 */
export type IntegrationStep = { title: string; desc: string };

export type IntegrationStepsCopy = {
  title: string;
  steps: [IntegrationStep, IntegrationStep, IntegrationStep, IntegrationStep, IntegrationStep];
  /** Per i lettori di schermo: "Passo {n} di 5". */
  progress: string;
  /** Nome della tessera SMS nella griglia. */
  sms: string;
};

const it: IntegrationStepsCopy = {
  title: "I tuoi agenti lavorano dentro le app che usi già.",
  steps: [
    { title: "Il tuo negozio", desc: "Ordini, prodotti, magazzino e visite: gli agenti leggono e aggiornano Shopify o WooCommerce." },
    { title: "Email e clienti", desc: "Rispondono ai clienti, recuperano i carrelli abbandonati e tengono aggiornato il CRM, con il tuo OK." },
    { title: "Agenda e moduli", desc: "Fissano appuntamenti e raccolgono le richieste dei moduli, senza doppie prenotazioni." },
    { title: "Documenti e fogli", desc: "Report, listini e preventivi finiscono dove lavori già: Google, Microsoft 365, Notion, Airtable." },
    { title: "Team e avvisi", desc: "Avvisano il team su Slack, aprono attività nei tuoi progetti e ti mandano un SMS quando serve una decisione." },
  ],
  progress: "Passo {n} di 5",
  sms: "SMS",
};

const en: IntegrationStepsCopy = {
  title: "Your agents work inside the apps you already use.",
  steps: [
    { title: "Your store", desc: "Orders, products, stock and traffic: agents read and update Shopify or WooCommerce." },
    { title: "Email and customers", desc: "They answer customers, recover abandoned carts and keep your CRM up to date, with your OK." },
    { title: "Calendar and forms", desc: "They book appointments and collect form requests, with no double bookings." },
    { title: "Docs and sheets", desc: "Reports, price lists and quotes land where you already work: Google, Microsoft 365, Notion, Airtable." },
    { title: "Team and alerts", desc: "They update your team on Slack, open tasks in your projects and text you when a decision is needed." },
  ],
  progress: "Step {n} of 5",
  sms: "SMS",
};

const es: IntegrationStepsCopy = {
  title: "Tus agentes trabajan dentro de las apps que ya usas.",
  steps: [
    { title: "Tu tienda", desc: "Pedidos, productos, stock y visitas: los agentes leen y actualizan Shopify o WooCommerce." },
    { title: "Email y clientes", desc: "Responden a los clientes, recuperan carritos abandonados y mantienen al día el CRM, con tu OK." },
    { title: "Agenda y formularios", desc: "Reservan citas y recogen las solicitudes de los formularios, sin reservas dobles." },
    { title: "Documentos y hojas", desc: "Informes, tarifas y presupuestos llegan donde ya trabajas: Google, Microsoft 365, Notion, Airtable." },
    { title: "Equipo y avisos", desc: "Avisan al equipo en Slack, abren tareas en tus proyectos y te mandan un SMS cuando hace falta una decisión." },
  ],
  progress: "Paso {n} de 5",
  sms: "SMS",
};

const de: IntegrationStepsCopy = {
  title: "Deine Agenten arbeiten in den Apps, die du schon nutzt.",
  steps: [
    { title: "Dein Shop", desc: "Bestellungen, Produkte, Lager und Besuche: Die Agenten lesen und aktualisieren Shopify oder WooCommerce." },
    { title: "E-Mail und Kunden", desc: "Sie antworten Kunden, holen abgebrochene Warenkörbe zurück und halten dein CRM aktuell, mit deinem OK." },
    { title: "Kalender und Formulare", desc: "Sie vereinbaren Termine und sammeln Formularanfragen, ohne Doppelbuchungen." },
    { title: "Dokumente und Tabellen", desc: "Berichte, Preislisten und Angebote landen dort, wo du schon arbeitest: Google, Microsoft 365, Notion, Airtable." },
    { title: "Team und Hinweise", desc: "Sie informieren dein Team in Slack, legen Aufgaben in deinen Projekten an und schicken dir eine SMS, wenn eine Entscheidung nötig ist." },
  ],
  progress: "Schritt {n} von 5",
  sms: "SMS",
};

const fr: IntegrationStepsCopy = {
  title: "Tes agents travaillent dans les apps que tu utilises déjà.",
  steps: [
    { title: "Ta boutique", desc: "Commandes, produits, stock et visites : les agents lisent et mettent à jour Shopify ou WooCommerce." },
    { title: "E-mails et clients", desc: "Ils répondent aux clients, récupèrent les paniers abandonnés et tiennent ton CRM à jour, avec ton accord." },
    { title: "Agenda et formulaires", desc: "Ils fixent des rendez-vous et recueillent les demandes des formulaires, sans double réservation." },
    { title: "Documents et tableurs", desc: "Rapports, tarifs et devis arrivent là où tu travailles déjà : Google, Microsoft 365, Notion, Airtable." },
    { title: "Équipe et alertes", desc: "Ils préviennent l'équipe sur Slack, créent des tâches dans tes projets et t'envoient un SMS quand il faut décider." },
  ],
  progress: "Étape {n} sur 5",
  sms: "SMS",
};

const COPY: Record<string, IntegrationStepsCopy> = { it, en, es, de, fr };

export function integrationStepsCopy(locale: string): IntegrationStepsCopy {
  return COPY[locale] ?? en;
}
