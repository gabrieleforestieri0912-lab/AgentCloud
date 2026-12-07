/**
 * Setup guidato (onboarding) — opzioni e tipi condivisi client/server.
 *
 * Modulo PURO: nessun import runtime (i file che lo usano passano da qui sia
 * nel browser sia nelle API). Le ETICHETTE visibili all'utente non stanno qui
 * ma in `src/lib/i18n/onboarding.ts` (it + en): gli id qui sotto sono le chiavi
 * di quelle traduzioni e i valori salvati su DB. Se cambi un id qui, cambia in
 * i18n e in eventuali righe già salvate.
 *
 * Il campo `defaultAgentSlug` NON è qui: l'agente predefinito vive nella
 * preferenza `agentcloud_chat_default_agent` (user_preferences), che la chat
 * già legge; il JSONB `profiles.onboarding` ne tiene una copia per l'export.
 */

/** Cookie di sessione del "rimando": l'utente esce dall'onboarding senza
 *  decidere e il proxy non lo forza più finché il browser resta aperto. Alla
 *  chiusura sparisce e l'onboarding viene riproposto al prossimo accesso. */
export const ONBOARDING_DEFER_COOKIE = "onboarding_deferred";

/** Occupazione (schermata 2, scelta singola). */
export const OCCUPATIONS = [
  "employee",
  "business",
  "student",
  "exploring",
  "other",
] as const;
export type Occupation = (typeof OCCUPATIONS)[number];

/** Ruoli (schermata 3, lavoro/attività). "other" apre un campo libero. */
export const ROLES = [
  "product-manager",
  "developer",
  "marketer",
  "sales-rep",
  "solo-founder",
  "designer",
  "data-analyst",
  "customer-success",
  "community-lead",
  "finance-ops",
  "operations",
  "course-creator",
] as const;
export type Role = (typeof ROLES)[number];

/** Niveau di studio (schermata 3, risposta "student"). */
export const STUDY_LEVELS = [
  "highschool",
  "university",
  "postgrad",
  "self-taught",
] as const;
export type StudyLevel = (typeof STUDY_LEVELS)[number];

/**
 * Cosa vorrebbe delegare (schermata 4, multi fino a 3). Ogni obiettivo è
 * mappato su una categoria VERA del catalogo agenti (vedi `src/lib/agents.ts`):
 * è quella che alimenta lo scoring della raccomandazione.
 */
export const GOALS = [
  "sales-finance",
  "marketing",
  "customers",
  "admin",
  "content",
  "data",
  "dev",
] as const;
export type GoalId = (typeof GOALS)[number];
export const GOAL_CATEGORY: Record<GoalId, string> = {
  "sales-finance": "E-commerce & Finance",
  marketing: "Marketing & Sales",
  customers: "Customer Service",
  admin: "Business & Operations",
  content: "Design & Content",
  data: "AI & Data",
  dev: "Development",
};

/** Massimo obiettivi selezionabili (la domanda chiede "al massimo 3"). */
export const GOALS_MAX = 3;

/**
 * Tool dichiarati (schermata 5, multi). `label` è il nome usato in
 * `agent.integrations` del catalogo (inglese canonico): lo scoring li incrocia
 * così senza traduzioni. `brand` è lo slug di `src/lib/brands.ts` /
 * `public/brand-logos` per il logo.
 */
export const TOOLS = [
  { id: "gmail", label: "Gmail", brand: "gmail" },
  { id: "google-calendar", label: "Google Calendar", brand: "googlecalendar" },
  { id: "google-drive", label: "Google Drive", brand: "googledrive" },
  { id: "google-sheets", label: "Google Sheets", brand: "googlesheets" },
  { id: "google-docs", label: "Google Docs", brand: "googledocs" },
  { id: "outlook", label: "Outlook", brand: "microsoftoutlook" },
  { id: "notion", label: "Notion", brand: "notion" },
  { id: "slack", label: "Slack", brand: "slack" },
  { id: "whatsapp", label: "WhatsApp", brand: "whatsapp" },
  { id: "instagram", label: "Instagram", brand: "instagram" },
  { id: "shopify", label: "Shopify", brand: "shopify" },
  { id: "hubspot", label: "HubSpot", brand: "hubspot" },
  { id: "stripe", label: "Stripe", brand: "stripe" },
  { id: "github", label: "GitHub", brand: "github" },
  { id: "mailchimp", label: "Mailchimp", brand: "mailchimp" },
  { id: "google-analytics", label: "Google Analytics", brand: "googleanalytics" },
] as const;
export type ToolId = (typeof TOOLS)[number]["id"];
export const TOOL_IDS = TOOLS.map((t) => t.id) as readonly ToolId[];

/** Etichetta canonica (English di catalogo) per un id di tool. */
export function toolLabel(id: string): string {
  return TOOLS.find((t) => t.id === id)?.label ?? "";
}

/**
 * Tipo di attività (schermata 2). È la prima informazione di business: adatta
 * esempi, obiettivi e prima richiesta in chat, e finisce nel Business Brain.
 * "starting" = chi sta avviando un'attività (prima "studente/esploro").
 */
export const BUSINESS_TYPES = [
  "ecommerce",
  "services",
  "agency",
  "local",
  "creator",
  "starting",
  "other",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** Categorie del catalogo tipiche di ogni attività: +1 nello scoring. */
export const BUSINESS_TYPE_CATEGORIES: Record<BusinessType, readonly string[]> = {
  ecommerce: ["E-commerce & Finance", "Customer Service"],
  services: ["Business & Operations", "Customer Service"],
  agency: ["Marketing & Sales", "Design & Content"],
  local: ["Customer Service", "Marketing & Sales"],
  creator: ["Design & Content", "Marketing & Sales"],
  starting: ["Business & Operations"],
  other: [],
};

/** Quante persone lavorano nell'attività (schermata 3). */
export const TEAM_SIZES = ["solo", "small", "medium", "large"] as const;
export type TeamSize = (typeof TEAM_SIZES)[number];

/** Ore a settimana sulle attività da delegare (schermata 4). */
export const WEEKLY_HOURS = ["lt2", "2to5", "5to10", "gt10"] as const;
export type WeeklyHours = (typeof WEEKLY_HOURS)[number];

/**
 * Primo obiettivo di ore da riprendersi a settimana: circa metà del tempo
 * dichiarato, arrotondato per difetto. È un obiettivo, non una promessa, e
 * l'interfaccia lo presenta così.
 */
export const HOURS_TARGET: Record<WeeklyHours, number> = {
  lt2: 1,
  "2to5": 2,
  "5to10": 4,
  gt10: 6,
};

/** Tono delle risposte (schermata 6): gli stessi valori delle impostazioni
 *  dell'assistente (`agentcloud_assistant_tone`), così la scelta fatta qui
 *  cambia davvero come rispondono gli agenti. */
export const TONES = ["professional", "friendly", "concise", "formal"] as const;
export type Tone = (typeof TONES)[number];

/** Valori del tono salvati prima dell'allineamento con le impostazioni. */
export const LEGACY_TONES: Record<string, Tone> = {
  direct: "concise",
  stepbystep: "friendly",
  technical: "professional",
};

/** Tono valido a partire da un valore salvato (anche nel vecchio formato). */
export function normalizeTone(value: unknown): Tone | null {
  if (typeof value !== "string") return null;
  if ((TONES as readonly string[]).includes(value)) return value as Tone;
  return LEGACY_TONES[value] ?? null;
}

import { LOCALES, type Locale } from "@/lib/i18n/constants";

/** Lingua preferita per le risposte: le stesse lingue della piattaforma. */
export const LANGUAGES = LOCALES;
export type Language = Locale;

/** Massimo caratteri per i campi liberi (occupazione "other", ruolo "other",
 *  area di studio, nome). Server e client validano lo stesso tetto. */
export const FREE_TEXT_MAX = 200;
export const NAME_MAX = 80;

/**
 * Ruoli tipici di ogni agente (config "suggestedRoles"): +1 allo scoring se
 * il ruolo dell'utente è qui. Le chiavi sono gli slug del catalogo
 * (`src/lib/agents.ts`), i valori id di ROLES. Aggiungere un agente senza
 * riga qui è ok: semplicemente non prende il bonus ruolo.
 */
export const AGENT_ROLE_FIT: Record<string, readonly Role[]> = {
  "shopify-agent": ["solo-founder", "operations", "finance-ops"],
  "lead-capture": ["sales-rep", "marketer", "data-analyst"],
  "support-agent": ["customer-success", "community-lead", "operations"],
  "order-shipping-manager": ["operations", "customer-success", "solo-founder"],
  "cart-recovery-agent": ["marketer", "sales-rep", "solo-founder"],
  "calendar-booking": ["solo-founder", "operations", "sales-rep", "product-manager"],
  "quote-agent": ["solo-founder", "sales-rep", "finance-ops"],
  "reviews-agent": ["customer-success", "community-lead", "solo-founder"],
  "seo-agent": ["marketer", "course-creator"],
  "email-manager": ["product-manager", "operations", "sales-rep", "solo-founder"],
  "copywriter": ["marketer", "community-lead", "course-creator", "designer"],
  "business-manager": ["solo-founder", "product-manager", "operations", "finance-ops"],
  "finance-manager": ["finance-ops", "solo-founder"],
  "personal-assistant": ["product-manager", "operations", "solo-founder", "data-analyst"],
  "hr-recruiter": ["operations", "customer-success"],
  "social-media-agent": ["marketer", "designer", "community-lead", "course-creator"],
  "inventory-logistics": ["operations", "finance-ops"],
  "network-marketing": ["sales-rep", "solo-founder", "community-lead"],
  "webdev-agent": ["developer", "designer"],
  "email-agent": ["product-manager", "operations"],
  "whatsapp-agent": ["customer-success", "sales-rep", "community-lead"],
  "invoice-agent": ["finance-ops", "solo-founder"],
  "analytics-agent": ["data-analyst", "marketer", "product-manager"],
  "crm-agent": ["sales-rep", "marketer", "data-analyst"],
  "document-agent": ["product-manager", "operations", "data-analyst"],
  "research-agent": ["data-analyst", "product-manager", "marketer"],
};

/**
 * Ordine di preferenza quando lo scoring NON raccoglie punti: agenti
 * versatili/popolari al prime in alto. La variante per chi studia o cerca
 * ancora un compasso rimanda versi la ricerca e i documenti, non alle
 * abbonamenti per ecosystem.
 */
export const POPULAR_PREFERENCE = [
  "support-agent",
  "order-shipping-manager",
  "business-manager",
  "inventory-logistics",
  "cart-recovery-agent",
] as const;

export const STUDENT_PREFERENCE = [
  "research-agent",
  "document-agent",
  "personal-assistant",
  "business-manager",
] as const;

/** Azioni dell'agente predefinito (schermata 7). */
export const DEFAULT_AGENT_NONE = ""; // nessun default: "chiedimi ogni volta"

/** Forma delle risposte salvate in `profiles.onboarding` (JSONB). Tutti i
 *  campi sono opzionali: la riga cresce schermata per schermata. */
export type OnboardingAnswers = {
  displayName?: string;
  occupation?: Occupation;
  /** Campo libero se occupation === "other". */
  occupationOther?: string;
  role?: Role;
  /** Campo libero se role === "other" (non è tra i ROLES fissi). */
  roleOther?: string;
  studyLevel?: StudyLevel;
  studyArea?: string;
  businessType?: BusinessType;
  /** Campo libero se businessType === "other". */
  businessTypeOther?: string;
  /** Nome dell'attività (va anche nel Business Brain). */
  businessName?: string;
  teamSize?: TeamSize;
  weeklyHours?: WeeklyHours;
  /** "Cosa ti ruba più tempo": diventa la prima richiesta in chat. */
  painPoint?: string;
  goals?: GoalId[];
  tools?: ToolId[];
  tone?: Tone;
  language?: Language;
  /** Slug dell'agente predefinito; "" = nessuno ("fammi scegliere ogni volta"). */
  defaultAgentSlug?: string;
};

/** Aggiornamento parziale (le chiavi presenti vengono sovrascritte). */
export type OnboardingPatch = Partial<OnboardingAnswers>;
