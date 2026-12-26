/**
 * Catalogo agenti (contenuti) + helper di localizzazione.
 *
 * Come è organizzato: qui vivono i dati "canonici" di ogni agente del
 * marketplace in inglese (nome, descrizioni, categoria, prezzo, icona,
 * integrazioni...), usati sia per le card del marketplace sia per le pagine
 * agente. La versione italiana degli stessi campi è un overlay in
 * `src/lib/i18n/agentCatalog.ts`, applicato da `localizeAgent()` quando la
 * lingua attiva è l'italiano. Le stringhe qui sono CONTENUTI mostrati agli
 * utenti (in inglese di default), non commenti: non vanno tradotte nel file.
 */
import { getFeatureFlags } from "./agents/feature-flags";
import {
  getAgentLocalization,
  localizeBadge,
  localizeSetupTime,
} from "./i18n/agentCatalog";

export type AgentCategory =
  | "Business & Operations"
  | "Marketing & Sales"
  | "Customer Service"
  | "Development"
  | "AI & Data"
  | "Design & Content"
  | "E-commerce & Finance";

export type AgentIconKey =
  | "briefcase"
  | "calendar"
  | "message-square"
  | "users"
  | "bar-chart"
  | "search"
  | "megaphone"
  | "mail"
  | "globe"
  | "headphones"
  | "shield"
  | "wrench"
  | "code"
  | "git-branch"
  | "bug"
  | "cpu"
  | "database"
  | "pen-tool"
  | "file-text"
  | "palette"
  | "shopping-cart"
  | "package"
  | "file-text-dollar"
  | "bot";

/** Brand whose official logo is rendered instead of the generic Lucide icon. */
export type AgentBrand = "shopify";

export type Agent = {
  slug: string;
  name: string;
  shortName: string;
  category: AgentCategory;
  industry: string;
  icon: AgentIconKey;
  brand?: AgentBrand;
  price: string;
  priceCents: number;
  stripePriceId: string;
  setupTime: string;
  badge: "Popular" | "New" | "Customizable" | "Fast setup";
  /** Localized display label for `badge`, set by `localizeAgent()`. */
  badgeLabel?: string;
  description: string;
  longDescription: string;
  tasks: string[];
  integrations: string[];
  workflow: string[];
  accent: string;
  comingSoon?: true;
};

export function resolveStripePriceId(slug: string, fallback: string): string {
  const envKey =
    "STRIPE_PRICE_" + slug.replace(/[^a-z0-9]/gi, "_").toUpperCase();
  return process.env[envKey] || fallback;
}

/** Nomi dati dall'utente ai suoi agenti: slug → nome. */
export type AgentNames = Record<string, string>;

type AgentSeed = Omit<Agent, "priceCents" | "stripePriceId"> & {
  priceCents: number;
  stripePriceId: string;
};

const SEEDS: AgentSeed[] = [
  // ─── 10 AGENTI DISPONIBILI ────────────────────────────────────────────────
  {
    slug: "shopify-agent",
    name: "Shopify Agent",
    shortName: "Shopify Agent",
    category: "E-commerce & Finance",
    industry: "E-commerce stores and D2C brands",
    icon: "shopping-cart",
    brand: "shopify",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_shopify_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Run your whole Shopify store: product search, discount creation, direct cart links and sales tracking.",
    longDescription:
      "The Shopify Agent is the command centre for your e-commerce. It searches your catalog, generates cart links with instant checkout, tracks shipment status for customers and sets up strategic discounts. Natively integrated with the Shopify ecosystem, it turns visitor chats into immediate purchases.",
    tasks: [
      "Product search in the catalog",
      "Direct cart link generation",
      "Order status and tracking",
      "Discount code creation",
    ],
    integrations: ["Shopify"],
    workflow: [
      "Query the catalog",
      "Suggest the right products",
      "Generate a fast checkout",
      "Send confirmation to the customer",
    ],
    accent: "bg-green-500",
  },
  {
    slug: "lead-capture",
    name: "Lead Capture Agent",
    shortName: "Lead Capture Agent",
    category: "Marketing & Sales",
    industry: "Sales teams, consultants and agencies",
    icon: "mail",
    price: "€4.99/mo",
    priceCents: 499,
    stripePriceId: "price_lead_capture",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Capture every lead from your site, enrich profiles with company data and alert the sales team in real time.",
    longDescription:
      "The Lead Capture Agent never lets a qualified visitor slip away. It collects contacts from forms and chats, enriches company data (industry, size, role) and instantly notifies the sales team on Slack or via webhook with the recommended next steps.",
    tasks: [
      "Lead capture from chat and forms",
      "Company profile enrichment",
      "Sales notifications on Slack/Webhook",
      "Automatic contact scoring",
    ],
    integrations: ["Slack", "HubSpot", "Google Sheets", "Google Forms"],
    workflow: [
      "Capture the contact",
      "Enrich company data",
      "Score the lead",
      "Notify the sales team",
    ],
    accent: "bg-orange-500",
  },
  {
    slug: "support-agent",
    name: "Support Agent",
    shortName: "Support Agent",
    category: "Customer Service",
    industry: "Service companies, SaaS and online stores",
    icon: "headphones",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_support_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Answers tickets 24/7 from your company knowledge base and escalates intelligently only when needed.",
    longDescription:
      "The Support Agent resolves customer requests at any hour. Trained on your documents and FAQs through a RAG knowledge base, it gives empathetic and accurate answers. If a problem needs a human, it prepares a detailed briefing and notifies the team.",
    tasks: [
      "24/7 answers from the knowledge base",
      "Ticket and urgency classification",
      "Resolution of recurring issues",
      "Smart escalation to the human team",
    ],
    integrations: ["Gmail", "Outlook", "Shopify", "Slack"],
    workflow: [
      "Analyse the request",
      "Search the knowledge base",
      "Answer with clear steps",
      "Check customer satisfaction",
    ],
    accent: "bg-purple-500",
  },
  {
    slug: "calendar-booking",
    name: "Calendar Booking Agent",
    shortName: "Booking Agent",
    category: "Business & Operations",
    industry: "Professional practices, clinics, consultants and salons",
    icon: "calendar",
    price: "€4.99/mo",
    priceCents: 499,
    stripePriceId: "price_calendar_booking",
    setupTime: "5 minutes",
    badge: "Fast setup",
    description:
      "Checks availability, books appointments on Google Calendar and sends confirmations with a video link.",
    longDescription:
      "The Calendar Booking Agent removes the endless back-and-forth of finding a date. It looks up free slots on Google Calendar, proposes the best options to the customer, books the appointment and sends the invite with all the details.",
    tasks: [
      "Real-time availability checks",
      "Automatic booking on Calendar",
      "Reminders and meeting links",
      "Cancellations and rescheduling",
    ],
    integrations: ["Google Calendar", "Outlook", "Slack"],
    workflow: [
      "Find free time slots",
      "Offer options to the customer",
      "Confirm and book the event",
      "Send the invite with a video link",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "quote-agent",
    name: "Quotes & Estimates Agent",
    shortName: "Quotes Agent",
    category: "E-commerce & Finance",
    industry: "SMBs, tradespeople, workshops and agencies",
    icon: "file-text",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_quote_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Collects requirements in chat, calculates subtotal, VAT and discounts, and sends formal quotes by email.",
    longDescription:
      "The Quotes Agent guides prospects through the services they need, instantly generates a transparent estimate with tax calculation and, on request, sends a formal proposal by email with a summary attached.",
    tasks: [
      "Project requirements gathering",
      "Detailed subtotal and VAT calculation",
      "Custom discount application",
      "Formal quote sent by email",
    ],
    integrations: ["Gmail", "Slack", "Google Docs"],
    workflow: [
      "Collect the line items",
      "Calculate total and taxes",
      "Show a preview to the customer",
      "Send the proposal by email",
    ],
    accent: "bg-emerald-600",
  },
  {
    slug: "reviews-agent",
    name: "Reviews & Reputation Agent",
    shortName: "Reviews Agent",
    category: "Customer Service",
    industry: "Restaurants, hotels, shops and local businesses",
    icon: "message-square",
    price: "€4.99/mo",
    priceCents: 499,
    stripePriceId: "price_reviews_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Reads the reviews you paste or upload, understands the sentiment and drafts personalised, empathetic replies.",
    longDescription:
      "The Reviews Agent protects and builds your business reputation. It analyses the reviews you give it, spots recurring issues and drafts kind, on-point replies for you to publish. A direct connection to Google Business Profile is coming soon.",
    tasks: [
      "Customer review analysis",
      "Customer sentiment analysis",
      "Personalised draft replies",
      "Timely handling of critical feedback",
    ],
    integrations: ["Google Sheets", "Notion", "Slack"],
    workflow: [
      "Read the reviews you share",
      "Analyse tone and rating",
      "Write a professional reply",
      "Hand you the reply to publish",
    ],
    accent: "bg-amber-500",
  },
  {
    slug: "seo-agent",
    name: "SEO Content Agent",
    shortName: "SEO Content Agent",
    category: "Marketing & Sales",
    industry: "Marketing teams and content creators",
    icon: "search",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_seo_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Writes structured, search-optimised articles with competitor analysis and keyword research.",
    longDescription:
      "The SEO Content Agent finds topics with high traffic potential, analyses the top search results and writes complete articles with H1/H2 structure, compelling meta descriptions and internal linking suggestions.",
    tasks: [
      "Keyword research and search intent",
      "Competitor content analysis",
      "Writing SEO-optimised articles",
      "Meta tag and internal link optimisation",
    ],
    integrations: ["Google Analytics", "Google Docs", "Notion"],
    workflow: [
      "Research keywords",
      "Review the top competitors",
      "Write the in-depth article",
      "Optimise the meta description",
    ],
    accent: "bg-orange-500",
  },
  {
    slug: "email-manager",
    name: "Email Management Agent",
    shortName: "Email Management Agent",
    category: "Business & Operations",
    industry: "Executives, professionals and business owners",
    icon: "mail",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_email_manager",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Tidies up your inbox, tracks deadlines and key commitments, and delivers a daily summary.",
    longDescription:
      "The Email Manager reads your inbox, highlights the messages that matter, prepares draft replies for you to confirm and lifts commitments and dates out of threads, turning them into practical reminders.",
    tasks: [
      "Email triage and categorisation",
      "Quick draft replies",
      "Deadline tracking and reminders",
      "Short end-of-day digest",
    ],
    integrations: ["Gmail", "Google Calendar", "Outlook", "Slack"],
    workflow: [
      "Scan the messages",
      "Prioritise the urgent ones",
      "Prepare draft replies",
      "Generate the daily summary",
    ],
    accent: "bg-emerald-500",
  },
  {
    slug: "copywriter",
    name: "Copywriter Agent",
    shortName: "Copywriter Agent",
    category: "Design & Content",
    industry: "Marketing teams, communication agencies and startups",
    icon: "pen-tool",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_copywriter",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Writes high-converting copy for landing pages, ad campaigns and email marketing, with A/B variants.",
    longDescription:
      "The Copywriter Agent produces conversion-focused copy for every channel. It generates multiple A/B variants with different angles (cost saving, time saving, exclusivity) ready to publish.",
    tasks: [
      "Landing page copywriting",
      "Meta and Google ad copy",
      "Email sequences and newsletters",
      "Microcopy for interfaces and buttons",
    ],
    integrations: ["Google Docs", "Mailchimp", "Notion"],
    workflow: [
      "Analyse audience and offer",
      "Develop three persuasive angles",
      "Write complete variants",
      "Save a ready-to-use draft",
    ],
    accent: "bg-pink-500",
  },
  {
    slug: "business-manager",
    name: "Business Management Agent",
    shortName: "Business Agent",
    category: "Business & Operations",
    industry: "Entrepreneurs, SMB owners and startup founders",
    icon: "bar-chart",
    price: "€8.99/mo",
    priceCents: 899,
    stripePriceId: "price_business_manager",
    setupTime: "5 minutes",
    badge: "Customizable",
    description:
      "A virtual COO in chat: operational reports, KPI sync and strategic decision support.",
    longDescription:
      "The Business Manager Agent acts as a strategic assistant for company leadership. It aggregates sales, calendar and performance data, writes clear operational reports and suggests the priorities that move the business forward.",
    tasks: [
      "Executive reports and KPI analysis",
      "Strategic planning and priorities",
      "Support for business decisions",
      "Operational coordination of workflows",
    ],
    integrations: ["Google Calendar", "Gmail", "Google Sheets", "Slack", "Google Docs"],
    workflow: [
      "Sync data and metrics",
      "Spot anomalies and trends",
      "Compile the executive briefing",
      "Propose priority actions",
    ],
    accent: "bg-brand-500",
  },

  // ─── Finance, assistant, HR, social, inventory ──────────────────────────────
  {
    slug: "finance-manager",
    name: "Finance Agent",
    shortName: "Finance Agent",
    category: "E-commerce & Finance",
    industry: "SMBs, freelancers and store managers",
    icon: "file-text-dollar",
    price: "€8.99/mo",
    priceCents: 899,
    stripePriceId: "price_finance_manager",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Monitors cash flow, tax deadlines, payment reconciliation and invoice reminders.",
    longDescription:
      "The Finance Manager Agent keeps your company numbers under control. It reconciles income and expenses, prepares polite reminders for outstanding payments and gives you a clear view of liquidity without sprawling spreadsheets.",
    tasks: [
      "Income and expense reconciliation",
      "Invoice deadline monitoring",
      "Automatic payment reminders",
      "Liquidity and cash flow briefing",
    ],
    integrations: ["Google Drive", "Microsoft Excel", "Slack"],
    workflow: [
      "Track incoming payments",
      "Check open invoices",
      "Prepare payment reminders",
      "Generate the monthly cash report",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "personal-assistant",
    name: "Personal Organization Agent",
    shortName: "Organization Agent",
    category: "Business & Operations",
    industry: "Professionals, consultants and entrepreneurs",
    icon: "calendar",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_personal_assistant",
    setupTime: "5 minutes",
    badge: "Fast setup",
    description:
      "Plans your days, organises your to-do list, summarises meetings and protects time for deep work.",
    longDescription:
      "The Personal Assistant Agent works like a personal executive assistant. It structures your daily agenda, manages your priority list, summarises notes and documents and helps you reclaim precious hours every week.",
    tasks: [
      "Daily agenda planning",
      "Priority and task list management",
      "Notes and meeting minutes summaries",
      "Deep work focus blocks",
    ],
    integrations: ["Google Calendar", "Gmail", "Notion", "Slack"],
    workflow: [
      "Collect commitments and tasks",
      "Prioritise the urgent ones",
      "Optimise the day",
      "Send the morning recap",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "hr-recruiter",
    name: "HR & Recruiting Agent",
    shortName: "HR Agent",
    category: "Business & Operations",
    industry: "Growing SMBs, agencies and HR teams",
    icon: "users",
    price: "€8.99/mo",
    priceCents: 899,
    stripePriceId: "price_hr_recruiter",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Automates hiring: CV screening, candidate pre-qualification and interview scheduling.",
    longDescription:
      "The HR Recruiter Agent speeds up your hiring process. It reviews incoming CVs against the role requirements, asks pre-qualification questions and schedules first interviews on Calendar.",
    tasks: [
      "Automatic CV screening",
      "Skills vs job description matching",
      "Candidate communication and feedback",
      "Interview scheduling",
    ],
    integrations: ["Google Calendar", "Gmail", "Notion", "Google Docs"],
    workflow: [
      "Receive applications",
      "Extract key skills",
      "Score the fit",
      "Schedule the first interview",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "social-media-agent",
    name: "Social Media Agent",
    shortName: "Social Media Agent",
    category: "Design & Content",
    industry: "Brands, shops, agencies and content creators",
    icon: "palette",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_social_media_agent",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Plans your social content calendar, writes engaging captions, suggests hashtags and tracks trends.",
    longDescription:
      "The Social Media Agent is your dedicated copywriter and planner for Instagram, LinkedIn, TikTok and Facebook. It proposes post ideas built on current trends, writes engaging copy with targeted hashtags and lays out your weekly content plan.",
    tasks: [
      "Weekly content plans",
      "Instagram and LinkedIn post copy",
      "Hashtag and industry trend research",
      "Format adaptation per channel",
    ],
    integrations: ["Google Drive", "Notion", "Slack"],
    workflow: [
      "Identify trending topics",
      "Write copy with a call to action",
      "Pick the best hashtags",
      "Schedule on the social calendar",
    ],
    accent: "bg-rose-500",
  },
  {
    slug: "inventory-logistics",
    name: "Inventory & Logistics Agent",
    shortName: "Logistics Agent",
    category: "E-commerce & Finance",
    industry: "E-commerce, retailers and physical warehouses",
    icon: "package",
    price: "€8.99/mo",
    priceCents: 899,
    stripePriceId: "price_inventory_logistics",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Monitors warehouse stock, alerts you on low-stock products and tracks supplier shipments.",
    longDescription:
      "The Inventory & Logistics Agent prevents stock-outs and delivery delays. It checks warehouse levels in real time, calculates the best reorder timing and tracks shipments in transit, flagging problems early.",
    tasks: [
      "Warehouse stock level checks",
      "Automatic low-stock alerts",
      "Reorder volume forecasting",
      "Shipment status tracking",
    ],
    integrations: ["Shopify", "Google Sheets", "Slack", "Gmail"],
    workflow: [
      "Check current stock",
      "Calculate the sales rate",
      "Alert on critical items",
      "Draft the supplier order",
    ],
    accent: "bg-amber-600",
  },
  {
    slug: "order-shipping-manager",
    name: "Order & Shipping Agent",
    shortName: "Order & Shipping Agent",
    category: "E-commerce & Finance",
    industry: "Online stores, e-commerce brands and marketplaces",
    icon: "package",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_order_shipping_manager",
    setupTime: "5 minutes",
    badge: "Popular",
    description:
      "Tracks your store's orders and shipments, flags delays and prepares tracking updates for your customers.",
    longDescription:
      "The Order & Shipping Manager follows every purchase from checkout to delivery. It reads order, fulfillment and tracking data from Shopify or WooCommerce, spots orders that are late or stuck, and prepares clear tracking updates for your customers, sent only after your approval.",
    tasks: [
      "Order and fulfillment status at a glance",
      "Tracking numbers and links from your store",
      "Alerts on late or unfulfilled orders",
      "Customer update emails, sent after your approval",
    ],
    integrations: ["Shopify", "WooCommerce", "Gmail", "Slack"],
    workflow: [
      "Read orders from your store",
      "Check fulfillment and tracking",
      "Flag late or stuck orders",
      "Prepare customer updates for your approval",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "cart-recovery-agent",
    name: "Marketing & Cart Recovery Agent",
    shortName: "Marketing Agent",
    category: "Marketing & Sales",
    industry: "E-commerce brands, DTC stores and online retailers",
    icon: "shopping-cart",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_cart_recovery_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Finds abandoned checkouts in your store, creates personal discount codes and cart links, and sends recovery emails after your approval.",
    longDescription:
      "The Marketing Assistant turns abandoned checkouts into sales. It reads unfinished checkouts from Shopify, creates a personal discount code and cart link for each customer, and prepares recovery emails sent from your Gmail. You approve the whole batch with one click, and the dashboard counts the carts recovered with its codes.",
    tasks: [
      "Abandoned checkouts read from your Shopify store",
      "Personal discount codes and cart links",
      "Recovery emails from your Gmail, approved in one click",
      "Count of carts recovered with its discount codes",
    ],
    integrations: ["Shopify", "Gmail", "Slack"],
    workflow: [
      "Read abandoned checkouts",
      "Create a discount code and cart link per customer",
      "Send recovery emails after your approval",
      "Count recovered carts",
    ],
    accent: "bg-emerald-600",
  },
  {
    slug: "network-marketing",
    name: "Network Marketing Agent",
    shortName: "Network Marketing Agent",
    category: "Marketing & Sales",
    industry: "Direct sellers, network marketers and team leaders",
    icon: "users",
    price: "€14.99/mo",
    priceCents: 1499,
    stripePriceId: "price_network_marketing",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Your assistant for contact lists, follow-ups, presentations and team: more real conversations, zero spam, always compliant.",
    longDescription:
      "The Network Marketing Agent is the coach and operations assistant for independent direct sellers and team leaders. It organizes the contact list with follow-up reminders, drafts personalized outreach and follow-up messages (always on your approval), books presentations, manages customers and reorders, onboards new distributors with 30/60/90 plans, and runs a compliance check on every draft — no income promises, no health claims, no spam.",
    tasks: [
      "Contact list and pipeline with follow-up reminders",
      "Personalized outreach and follow-up drafts (on approval)",
      "Presentation invites and booking",
      "Onboarding and coaching for new distributors",
    ],
    integrations: ["HubSpot", "Google Calendar", "Gmail", "Google Sheets", "Slack", "Notion"],
    workflow: [
      "Build the contact list",
      "Draft compliant outreach",
      "Book the presentation",
      "Follow up and grow the team",
    ],
    accent: "bg-fuchsia-600",
  },

  // ─── Agenti futuri (coming soon) ─────────────────────────────────────────
  // Non sono inclusi nei feature flag: appaiono automaticamente nella sezione
  // "Prossimamente" del marketplace con card e pagina di anteprima complete.
  {
    slug: "webdev-agent",
    name: "Web Development Agent",
    shortName: "WebDev Agent",
    category: "Development",
    industry: "Solo founders, indie makers and small teams without dedicated developers",
    icon: "code",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_webdev_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Explores your code, plans, edits files and delivers changes as a pull request on GitHub.",
    longDescription:
      "The WebDev Code Agent is a coding teammate for your web project. Link a GitHub repository from the chat and it reads the README and the real source files, proposes a short plan, makes small focused edits on a dedicated branch, runs the project's lint, build and tests, and opens a pull request with a clear description. You approve every write before it touches your code — and nothing lands on the default branch without a review. No repository linked? It still reviews code, explains errors and drafts functions, snippets and refactoring plans in chat.",
    tasks: [
      "Codebase exploration and short implementation plans",
      "Focused edits on a dedicated branch",
      "Lint, type-check, build and test runs before delivery",
      "Pull request with what, why, how to test and risks",
    ],
    integrations: ["GitHub"],
    workflow: [
      "Link the repository and describe the change",
      "The agent explores the code and proposes a plan",
      "Edits land on a feature branch, one confirmation at a time",
      "The agent verifies and opens the pull request",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "web-store-architect",
    name: "Web & Store Agent",
    shortName: "Web & Store Agent",
    category: "Design & Content",
    industry: "Brands, shops and service businesses that need a site that sells",
    icon: "globe",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_web_store_architect",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Builds your landing page or store from your brief: modern layout, copy written for your customers, checkout and lead capture wired in.",
    longDescription:
      "The Web & Store Architect turns your project brief and brand kit into a high-converting site. It composes pages from a curated library of sections (hero, benefits, social proof, products, FAQ, lead capture), writes the copy for your target customer and applies your palette and tone of voice. Checkout runs through Shopify, WooCommerce or a payment link, and new leads go straight to the other agents in your project. Ask for changes in chat (\"make it more minimal and add a reviews section\") and export the site whenever you want.",
    tasks: [
      "Landing pages and store fronts built from your brief",
      "Copy for hero, benefits, product pages and FAQ",
      "Checkout and lead capture connected to your project",
      "Changes in chat, with every version kept",
    ],
    integrations: ["Shopify", "WooCommerce", "Stripe", "Gmail"],
    workflow: [
      "Describe the project or pick it from your brief",
      "The agent proposes structure, copy and style",
      "Ask for changes in chat and compare versions",
      "Export the site or publish it",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "email-agent",
    name: "Email Agent",
    shortName: "Email Agent",
    category: "Business & Operations",
    industry: "Any company drowning in email",
    icon: "mail",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_email_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Reads, classifies and manages operational email: AI replies, drafts and escalation of what matters.",
    longDescription:
      "The Email Agent brings your inbox to zero without the busywork. It classifies every incoming message, generates AI replies for routine requests, extracts demands and tasks, drafts ready-to-send responses and escalates only the important mail that needs a human decision. Connected to Gmail and Outlook, it learns your tone and priorities week after week.",
    tasks: [
      "Automatic email classification",
      "AI-generated replies",
      "Request and task extraction",
      "Draft creation and smart escalation",
    ],
    integrations: ["Gmail", "Outlook", "Slack"],
    workflow: [
      "Read incoming mail",
      "Classify by intent",
      "Draft or reply automatically",
      "Escalate what matters",
    ],
    accent: "bg-brand-500",
  },
  {
    slug: "whatsapp-agent",
    name: "WhatsApp Agent",
    shortName: "WhatsApp Agent",
    category: "Customer Service",
    industry: "Local businesses, clinics, retailers and services",
    icon: "message-square",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_whatsapp_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Handles WhatsApp conversations automatically: replies, qualifies leads and books appointments.",
    longDescription:
      "The WhatsApp Agent meets your customers where they already are. It answers common questions instantly, qualifies new leads with natural follow-ups, collects the information your team needs, books appointments on your calendar and hands the conversation to a human operator when it matters — saving every lead straight into your CRM.",
    tasks: [
      "Instant customer replies",
      "Lead qualification in chat",
      "Appointment booking",
      "Handover to human operators",
    ],
    integrations: ["WhatsApp", "HubSpot", "Google Calendar"],
    workflow: [
      "Answer the first message",
      "Qualify the need",
      "Book or collect details",
      "Hand over or save to CRM",
    ],
    accent: "bg-green-600",
  },
  {
    slug: "invoice-agent",
    name: "Invoice Agent",
    shortName: "Invoice Agent",
    category: "E-commerce & Finance",
    industry: "Freelancers, SMBs and agencies",
    icon: "file-text-dollar",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_invoice_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Automates the full invoice cycle: generation, data extraction, sending and overdue reminders.",
    longDescription:
      "The Invoice Agent closes the loop from job done to money in. It generates clean invoices from your documents, checks totals and tax data, sends them to clients, tracks payment status and chases overdue invoices with polite automatic reminders — so nothing slips and cash flow stays healthy.",
    tasks: [
      "Invoice generation",
      "Document data extraction",
      "Client sending and tracking",
      "Overdue payment reminders",
    ],
    integrations: ["Stripe", "PayPal", "QuickBooks", "Xero"],
    workflow: [
      "Extract billing data",
      "Generate the invoice",
      "Send to the client",
      "Track and remind",
    ],
    accent: "bg-teal-500",
  },
  {
    slug: "analytics-agent",
    name: "Analytics Agent",
    shortName: "Analytics Agent",
    category: "AI & Data",
    industry: "E-commerce, marketing teams and founders",
    icon: "bar-chart",
    price: "€8.99/mo",
    priceCents: 899,
    stripePriceId: "price_analytics_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Turns company data into decisions: KPI reports, anomalies and plain-language recommendations.",
    longDescription:
      "The Analytics Agent watches your numbers so you don't have to. Connected to Google Analytics, Sheets, Shopify and your CRM, it produces daily and weekly reports with KPIs, trend changes and anomalies — explained in plain language with concrete next steps. Your Monday briefing writes itself.",
    tasks: [
      "Daily and weekly KPI reports",
      "Anomaly and trend detection",
      "Period-over-period comparison",
      "Plain-language recommendations",
    ],
    integrations: ["Google Analytics", "Google Sheets", "Shopify", "HubSpot"],
    workflow: [
      "Sync data sources",
      "Compute KPIs and deltas",
      "Flag anomalies",
      "Write the briefing",
    ],
    accent: "bg-violet-500",
  },
  {
    slug: "crm-agent",
    name: "CRM Agent",
    shortName: "CRM Agent",
    category: "Marketing & Sales",
    industry: "Sales teams and agencies",
    icon: "users",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_crm_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Keeps your CRM up to date on its own: leads, contacts, deals and follow-up suggestions.",
    longDescription:
      "The CRM Agent ends stale pipelines forever. It creates leads from every channel, updates contacts and deals as things move, scores and routes leads to the right reps, logs every activity and nudges you on dormant leads with suggested follow-ups. Pairs perfectly with the Lead Capture Agent for a fully automated pipeline.",
    tasks: [
      "Lead creation and routing",
      "Contact and deal updates",
      "Activity logging",
      "Dormant-lead follow-up suggestions",
    ],
    integrations: ["HubSpot", "Salesforce", "Pipedrive", "Slack"],
    workflow: [
      "Capture every signal",
      "Update records",
      "Score and assign",
      "Suggest the next move",
    ],
    accent: "bg-red-500",
  },
  {
    slug: "document-agent",
    name: "Document Agent",
    shortName: "Document Agent",
    category: "AI & Data",
    industry: "Agencies, studios, SMBs working with contracts",
    icon: "file-text",
    price: "€7.99/mo",
    priceCents: 799,
    stripePriceId: "price_document_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Understands every document: reads PDFs, extracts data, summarizes and answers questions.",
    longDescription:
      "The Document Agent is your reader for quotes, contracts, invoices and manuals. Upload any PDF and get structured data out, side-by-side comparisons, plain-language summaries and answers grounded in the document — then turn the result into a new ready-to-send document. Upload, analyze, act.",
    tasks: [
      "PDF reading and summarization",
      "Structured data extraction",
      "Document comparison",
      "Q&A grounded in your files",
    ],
    integrations: ["Google Drive", "Notion", "Gmail"],
    workflow: [
      "Upload the document",
      "Extract key data",
      "Summarize and compare",
      "Generate the output",
    ],
    accent: "bg-stone-500",
  },
  {
    slug: "research-agent",
    name: "Research Agent",
    shortName: "Research Agent",
    category: "AI & Data",
    industry: "Founders, marketers and analysts",
    icon: "search",
    price: "€9.99/mo",
    priceCents: 999,
    stripePriceId: "price_research_agent",
    setupTime: "5 minutes",
    badge: "New",
    description:
      "Research anything, automatically: search, compare and verify with sourced reports.",
    longDescription:
      "The Research Agent does the deep work for you. Ask for the top competitors in a market and it searches the web, opens and reads sources, extracts prices, services and reviews, compares everything side by side, verifies claims and delivers a structured report with sources — ready for your next decision.",
    tasks: [
      "Web-wide competitor research",
      "Price and review comparison",
      "Source verification",
      "Structured reports with citations",
    ],
    integrations: ["Google Search", "Notion", "Google Sheets"],
    workflow: [
      "Search the web",
      "Open and read sources",
      "Compare and verify",
      "Deliver the report",
    ],
    accent: "bg-lime-500",
  },
];

export const AGENTS: Agent[] = SEEDS.map((seed) => ({
  ...seed,
  stripePriceId: resolveStripePriceId(seed.slug, seed.stripePriceId),
}));

/**
 * Fasce di prezzo REALI del catalogo, derivate dagli agenti.
 *
 * Perché esiste: "15 agenti" e la fascia "€4,99–€9,99" erano scritti a mano
 * nel dizionario ed erano già superati al primo agente nuovo aggiunto (in
 * catalogo ce ne sono molti di più e i prezzi vanno oltre quel tetto). Ora
 * ogni cifra mostrata nel sito (statistiche della landing, "come funziona",
 * funzionalità) parte da qui e invecchia insieme al catalogo.
 */
export function agentPriceCents(agent: Agent): number {
  const match = agent.price.replace(/\s/g, "").match(/(\d+[.,]\d{2})/);
  return match ? Math.round(parseFloat(match[1].replace(",", ".")) * 100) : 0;
}

export const AGENTS_MIN_PRICE_CENTS = Math.min(...AGENTS.map(agentPriceCents));
export const AGENTS_MAX_PRICE_CENTS = Math.max(...AGENTS.map(agentPriceCents));

/** Prezzo minimo del catalogo come stringa, es. "€4.99". */
export function formatAgentMinPrice(_locale?: import("./i18n/constants").Locale): string {
  return formatAgentPriceCents(AGENTS_MIN_PRICE_CENTS);
}

/** Fasce del catalogo come stringa, es. "€4.99–€14.99". */
export function formatAgentPriceRange(_locale?: import("./i18n/constants").Locale): string {
  return `${formatAgentMinPrice()}–${formatAgentPriceCents(AGENTS_MAX_PRICE_CENTS)}`;
}

/** Formato unificato col punto decimale (€9.99) per tutte le lingue. */
function formatAgentPriceCents(
  cents: number,
  _locale?: import("./i18n/constants").Locale,
): string {
  return `€${(cents / 100).toFixed(2)}`;
}

export function getAgentBySlug(slug: string) {
  return AGENTS.find((agent) => agent.slug === slug);
}

/**
 * Returns a copy of the agent with the user-facing fields overlaid in the
 * given locale. English (the canonical catalog) is returned unchanged;
 * localized overlays come from `./i18n/agentCatalog.{it,es,de,fr}`.
 * The badge stays canonical (it drives the badge colour) and is paired with
 * a localized `badgeLabel` for display. `names` (private to the user) wins
 * over the catalog name: never pass it on public pages.
 */
export function localizeAgent(
  agent: Agent,
  locale: import("./i18n/constants").Locale,
  names?: AgentNames,
): Agent {
  const custom = names?.[agent.slug];
  const localized = getAgentLocalization(agent.slug, locale);
  const base = {
    ...agent,
    badgeLabel: localizeBadge(agent.badge, locale),
    ...(custom && { name: custom, shortName: custom }),
  };
  if (!localized) return base;
  return {
    ...base,
    name: custom ?? localized.name,
    shortName: custom ?? localized.shortName,
    category: localized.category as AgentCategory,
    industry: localized.industry,
    setupTime: localizeSetupTime(agent.setupTime, locale),
    description: localized.description,
    longDescription: localized.longDescription,
    tasks: localized.tasks,
    workflow: localized.workflow,
  };
}

// ─── Marketplace guidato dai flag ─────────────────────────────────────────
// Quali agenti offre il marketplace lo decidono i feature flag runtime (vedi
// ./agents/feature-flags). Gli agenti abilitati dai flag sono "available"; il
// resto del catalogo appare come "coming soon".
//
// NOTA: `AGENTCLOUD_VERTICAL` / `AGENTCLOUD_FEATURE_FLAGS` sono env var solo
// server, quindi i bundle client li valutano con la config di default
// (shopify). I server component (es. /agents) vedono i flag reali; passa il
// risultato ai componenti client via props quando il valore deve essere
// autoritativo.

/** Slug abilitati dai feature flag attivi. */
export function getEnabledAgentSlugs(): string[] {
  return getFeatureFlags().enabledAgents;
}

export function isAvailable(slug: string): boolean {
  return getEnabledAgentSlugs().includes(slug);
}

export const AVAILABLE_AGENTS: Agent[] = AGENTS.filter((a) =>
  isAvailable(a.slug),
);

// ─── Agenti in evidenza nella navbar ──────────────────────────────────────
// Il menu a tendina della navbar mostra volutamente un set fisso di agenti
// di punta per restare compatto — NON deve crescere quando si aggiungono
// agenti al catalogo. Il catalogo completo è a un click con "Sfoglia tutti
// gli agenti".

export const FEATURED_AGENT_SLUGS = [
  "support-agent",
  "lead-capture",
  "email-manager",
  "calendar-booking",
] as const;

/** Sottoinsieme in evidenza di una lista di agenti, nell'ordine curato. */
export function getFeaturedAgents(agents: Agent[]): Agent[] {
  return FEATURED_AGENT_SLUGS.map((slug) =>
    agents.find((a) => a.slug === slug),
  ).filter((a): a is Agent => Boolean(a));
}

export const COMING_SOON_AGENTS: Agent[] = AGENTS.filter((a) =>
  !isAvailable(a.slug),
);
