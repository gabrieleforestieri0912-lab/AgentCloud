// Fonte di verità: `src/lib/agents.ts` — slug, name, category, price e lo stato
// `comingSoon` devono restare identici. Il test web `src/lib/mobile-catalog-sync.test.ts`
// confronta questo file con il catalogo del sito e fallisce se divergono.
//
// Formato prezzo: lo stesso del web ("€9.99/mo"): così CLI, sito e app mobile
// mostrano esattamente lo stesso valore.
export type CatalogAgent = {
  slug: string;
  name: string;
  category: string;
  price: string;
  /** True per gli agenti annunciati ma non ancora acquistabili (non nei feature flag). */
  comingSoon: boolean;
};

type Row = [slug: string, name: string, category: string, price: string];

// I 18 agenti abilitati dai feature flag di default (ACTIVE_18_AGENTS).
const AVAILABLE: Row[] = [
  ["shopify-agent", "Shopify Agent", "E-commerce & Finance", "€9.99/mo"],
  ["lead-capture", "Lead Capture Agent", "Marketing & Sales", "€4.99/mo"],
  ["support-agent", "Support Agent", "Customer Service", "€9.99/mo"],
  ["calendar-booking", "Calendar Booking Agent", "Business & Operations", "€4.99/mo"],
  ["quote-agent", "Quotes & Estimates Agent", "E-commerce & Finance", "€7.99/mo"],
  ["reviews-agent", "Reviews & Reputation Agent", "Customer Service", "€4.99/mo"],
  ["seo-agent", "SEO Content Agent", "Marketing & Sales", "€9.99/mo"],
  ["email-manager", "Email Management Agent", "Business & Operations", "€9.99/mo"],
  ["copywriter", "Copywriter Agent", "Design & Content", "€7.99/mo"],
  ["business-manager", "Business Management Agent", "Business & Operations", "€8.99/mo"],
  ["finance-manager", "Finance Agent", "E-commerce & Finance", "€8.99/mo"],
  ["personal-assistant", "Personal Organization Agent", "Business & Operations", "€7.99/mo"],
  ["hr-recruiter", "HR & Recruiting Agent", "Business & Operations", "€8.99/mo"],
  ["social-media-agent", "Social Media Agent", "Design & Content", "€7.99/mo"],
  ["inventory-logistics", "Inventory & Logistics Agent", "E-commerce & Finance", "€8.99/mo"],
  ["order-shipping-manager", "Order & Shipping Agent", "E-commerce & Finance", "€9.99/mo"],
  ["cart-recovery-agent", "Marketing & Cart Recovery Agent", "Marketing & Sales", "€9.99/mo"],
  ["network-marketing", "Network Marketing Agent", "Marketing & Sales", "€14.99/mo"],
];

// I 9 agenti "Prossimamente": presenti nel catalogo, non acquistabili.
const COMING_SOON: Row[] = [
  ["webdev-agent", "Web Development Agent", "Development", "€9.99/mo"],
  ["web-store-architect", "Web & Store Agent", "Design & Content", "€9.99/mo"],
  ["email-agent", "Email Agent", "Business & Operations", "€9.99/mo"],
  ["whatsapp-agent", "WhatsApp Agent", "Customer Service", "€9.99/mo"],
  ["invoice-agent", "Invoice Agent", "E-commerce & Finance", "€7.99/mo"],
  ["analytics-agent", "Analytics Agent", "AI & Data", "€8.99/mo"],
  ["crm-agent", "CRM Agent", "Marketing & Sales", "€9.99/mo"],
  ["document-agent", "Document Agent", "AI & Data", "€7.99/mo"],
  ["research-agent", "Research Agent", "AI & Data", "€9.99/mo"],
];

export const CATALOG: CatalogAgent[] = [
  ...AVAILABLE.map(([slug, name, category, price]) => ({ slug, name, category, price, comingSoon: false })),
  ...COMING_SOON.map(([slug, name, category, price]) => ({ slug, name, category, price, comingSoon: true })),
];
