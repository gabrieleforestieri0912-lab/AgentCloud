// Fonte di verità unica del catalogo agenti (Fase 1 — niche alignment).
// Ogni numero mostrato in UI deve derivare da qui tramite lib/site-stats.ts.

export type AgentVertical = "store" | "resell";
export type AgentStatus = "live" | "beta" | "coming_soon" | "hidden";

export type Agent = {
  slug: string;
  name: string;
  category: string;
  vertical: AgentVertical;
  status: AgentStatus;
  integrations: string[];
  pricePerAgent: number; // EUR / mese a la carte
  tagline: string;
  isCore: boolean; // incluso nei piani
};

export const AGENTS: Agent[] = [
  { slug: "support-agent", name: "Support Agent", category: "Customer care", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce", "Email"], pricePerAgent: 9.99, tagline: "Risponde ai clienti 24/7 su chat ed email.", isCore: true },
  { slug: "order-shipping-manager", name: "Order & Shipping Agent", category: "Orders", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Traccia ordini e spedizioni in tempo reale.", isCore: true },
  { slug: "cart-recovery-agent", name: "Marketing & Cart Recovery Agent", category: "Marketing", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce", "Email"], pricePerAgent: 9.99, tagline: "Recupera carrelli abbandonati.", isCore: true },
  { slug: "inventory-logistics", name: "Inventory & Logistics Agent", category: "Inventory", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Gestisce scorte e alert di riordino.", isCore: true },
  { slug: "email-manager", name: "Email Management Agent", category: "Customer care", vertical: "store", status: "live", integrations: ["Gmail", "Outlook"], pricePerAgent: 9.99, tagline: "Gestisce la casella email del negozio.", isCore: true },
  { slug: "lead-capture", name: "Lead Capture Agent", category: "Marketing", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Cattura lead e contatti.", isCore: false },
  { slug: "reviews-agent", name: "Reviews & Reputation Agent", category: "Marketing", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Gestisce recensioni e reputazione.", isCore: false },
  { slug: "quote-agent", name: "Quotes & Estimates Agent", category: "Sales", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Genera preventivi.", isCore: false },
  { slug: "copywriter", name: "Copywriter Agent", category: "Content", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Scrive copy per prodotti e campagne.", isCore: false },
  { slug: "shopify-agent", name: "Shopify Agent", category: "Commerce", vertical: "store", status: "live", integrations: ["Shopify"], pricePerAgent: 9.99, tagline: "Agente nativo Shopify.", isCore: true },
  { slug: "seo-agent", name: "SEO Content Agent", category: "Marketing", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Ottimizza SEO dei prodotti.", isCore: false },
  { slug: "social-media-agent", name: "Social Media Agent", category: "Marketing", vertical: "store", status: "live", integrations: ["Instagram", "Facebook"], pricePerAgent: 9.99, tagline: "Gestisce social media.", isCore: false },
  { slug: "finance-manager", name: "Finance Agent", category: "Finance", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "Report finanziari.", isCore: false },
  { slug: "business-manager", name: "Business Management Agent", category: "Analytics", vertical: "store", status: "live", integrations: ["Shopify", "WooCommerce"], pricePerAgent: 9.99, tagline: "KPI e business intelligence.", isCore: false },
  { slug: "personal-assistant", name: "Personal Organization Agent", category: "General", vertical: "store", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Assistente personale.", isCore: false },
  { slug: "calendar-booking", name: "Calendar Booking Agent", category: "Operations", vertical: "store", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Prenotazioni calendario.", isCore: false },
  { slug: "hr-recruiter", name: "HR & Recruiting Agent", category: "HR", vertical: "store", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Recruiting e HR.", isCore: false },
  { slug: "network-marketing", name: "Network Marketing Agent", category: "Marketing", vertical: "store", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Network marketing.", isCore: false },
  // Resell — hidden until marketplace integrations launch.
  // No third-party marketplace references (eBay, Amazon, Etsy): these agents
  // will target resale workflows once dedicated integrations are built.
  { slug: "resell-buyer-messages", name: "Buyer Messages", category: "Resell", vertical: "resell", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Manage buyer conversations across your sales channels.", isCore: false },
  { slug: "resell-listing-writer", name: "Listing Writer & Cross-Poster", category: "Resell", vertical: "resell", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Create and cross-post product listings.", isCore: false },
  { slug: "resell-repricing", name: "Repricing", category: "Resell", vertical: "resell", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Adjust prices based on market conditions.", isCore: false },
  { slug: "resell-sourcing", name: "Sourcing & Deal Alerts", category: "Resell", vertical: "resell", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Get alerts on sourcing opportunities.", isCore: false },
  { slug: "resell-profit-tracker", name: "Profit & Margin Tracker", category: "Resell", vertical: "resell", status: "hidden", integrations: [], pricePerAgent: 9.99, tagline: "Track real margins per item.", isCore: false },
];

export const liveAgents = () => AGENTS.filter((a) => a.status === "live");
export const comingSoonAgents = () => AGENTS.filter((a) => a.status === "coming_soon");
export const hiddenAgents = () => AGENTS.filter((a) => a.status === "hidden");
export const byVertical = (v: AgentVertical) => AGENTS.filter((a) => a.vertical === v);