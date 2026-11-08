export const INTEGRATIONS = [
  "shopify",
  "woocommerce",
  "gmail",
  "googlecalendar",
  "slack",
  "googlesheets",
  "hubspot",
];

export type Plan = {
  id: string;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  highlighted?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      "1 agente attivo",
      "150 messaggi al mese",
      "1 integrazione",
      "Dashboard base",
      "Supporto community",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthly: 29,
    priceYearly: 23,
    highlighted: true,
    features: [
      "5 agenti attivi",
      "500 messaggi al mese",
      "Tutte le integrazioni",
      "Link carrello Shopify",
      "Accesso CLI",
      "Supporto prioritario",
    ],
  },
  {
    id: "business",
    name: "Business",
    priceMonthly: 99,
    priceYearly: 79,
    features: [
      "Agenti illimitati",
      "5.000 messaggi al mese",
      "5 posti team",
      "SSO",
      "Supporto dedicato",
    ],
  },
];

export type FeaturedAgent = {
  name: string;
  description: string;
  price: string;
  tools: string[];
  href: string;
};

export const FEATURED_AGENTS: FeaturedAgent[] = [
  {
    name: "Support Agent",
    description: "Risponde ai clienti 24/7 su email e chat, gestisce resi e FAQ.",
    price: "Incluso nei piani",
    tools: ["gmail", "slack", "hubspot"],
    href: "/agents/support",
  },
  {
    name: "Order & Shipping Manager",
    description: "Traccia ordini, aggiorna stati di spedizione, avvisa il team.",
    price: "Incluso nei piani",
    tools: ["shopify", "slack", "googlesheets"],
    href: "/agents/orders",
  },
  {
    name: "Cart Recovery & Marketing",
    description: "Recupera carrelli abbandonati e lancia campagne automatiche.",
    price: "Incluso nei piani",
    tools: ["shopify", "gmail", "googlecalendar"],
    href: "/agents/cart-recovery",
  },
];

export const FAQ = [
  {
    q: "Posso provarlo senza carta?",
    a: "Sì. Il piano Free è gratuito per sempre e non richiede carta di credito.",
  },
  {
    q: "Quanto ci vuole per attivarlo?",
    a: "In meno di 5 minuti: scegli l'agente, collega lo store e inizia a chattare.",
  },
  {
    q: "I dati dei miei clienti sono al sicuro?",
    a: "I dati restano tuoi. Usiamo connessioni cifrate e non addestriamo modelli sui tuoi dati.",
  },
  {
    q: "Posso disdire quando voglio?",
    a: "Sì, disdici in un clic dal pannello. Nessun vincolo o penale.",
  },
  {
    q: "Con quali strumenti funziona?",
    a: "Shopify, WooCommerce, Gmail, Google Calendar, Slack, Google Sheets, HubSpot e altri.",
  },
  {
    q: "Cosa succede se finisco i messaggi?",
    a: "L'agente si ferma fino al mese successivo, oppure puoi passare a un piano superiore.",
  },
];