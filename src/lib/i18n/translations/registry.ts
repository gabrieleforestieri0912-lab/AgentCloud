/**
 * Elenco dei moduli di testo tradotti in `./<lingua>/<nome>.ts`.
 *
 * Perché esiste: ogni modulo (chat, prezzi, pagine del sito…) tiene italiano e
 * inglese (a volte anche es/de/fr) nel proprio file e importa le altre lingue
 * da questa cartella. Il test e lo script `scripts/i18n-check.mts` passano da
 * qui per controllare che ogni lingua abbia le stesse chiavi dell'inglese.
 *
 * `get(lingua)` è la funzione che usa l'interfaccia: se una lingua non è
 * collegata nel modulo, restituisce l'inglese e il test se ne accorge.
 */
import type { Locale } from "../constants";
import { agentOpsCopy } from "../agent-ops";
import { agentSettingsCopy } from "../agent-settings";
import { getClientPage, type DocumentedClientSlug } from "../appClients";
import { artifactCreateFor } from "../artifact-create";
import { assistantSettingsCopy } from "../assistant-settings";
import { billingManageCopy } from "../billing-manage";
import { brainCopy } from "../brain";
import { chatChipsFor } from "../chat-chips";
import { chatToolsCopy } from "../chat-tools";
import { commandCenterCopy } from "../command-center";
import { connectionsCopy } from "../connections";
import { costsCopy } from "../costs";
import { createCopy } from "../create";
import { dashboardOutcomesCopy } from "../dashboard-outcomes";
import { FEATURE_SLUGS, getFeatureDetail } from "../featureDetails";
import { helpCopy } from "../help";
import { expandedHeroChips } from "../hero-chips";
import { integrationStepsCopy } from "../integration-steps";
import { integrationDescriptions } from "../integrations";
import { getMcpAppsCopy } from "../mcpApps";
import { getOnboardingCopy } from "../onboarding";
import { pricingCopy } from "../pricing";
import { getShopifyAppContent } from "../shopifyApp";
import { getSkillsDictionary } from "../skills";
import { SOLUTIONS } from "../solutions";
import { visitorsCopy } from "../visitors";
import { integrationGuides } from "../../integrations/guides";

export type TranslatedModule = {
  /** Nome del file in `./<lingua>/<nome>.ts`. */
  name: string;
  /** Lingue già scritte nel modulo stesso: per loro non c'è un file in questa cartella. */
  inline: readonly Locale[];
  get: (locale: Locale) => unknown;
  /**
   * Il modulo accetta solo le quindici lingue (parametro `Locale`, mappa completa):
   * non ha un ripiego sull'inglese da controllare.
   */
  closed?: true;
};

const FIVE = ["it", "en", "es", "de", "fr"] as const;
const TWO = ["it", "en"] as const;
const CLIENT_SLUGS: DocumentedClientSlug[] = ["cli", "extension", "desktop"];

export const TRANSLATED_MODULES: TranslatedModule[] = [
  // Chat
  { name: "chat-tools", inline: FIVE, get: chatToolsCopy },
  { name: "chat-chips", inline: FIVE, get: chatChipsFor },
  { name: "artifact-create", inline: FIVE, get: artifactCreateFor },
  // Dashboard e prezzi
  { name: "command-center", inline: TWO, get: commandCenterCopy },
  { name: "dashboard-outcomes", inline: FIVE, get: dashboardOutcomesCopy },
  { name: "costs", inline: FIVE, get: costsCopy },
  { name: "billing-manage", inline: FIVE, get: billingManageCopy },
  { name: "pricing", inline: TWO, get: pricingCopy },
  { name: "visitors", inline: TWO, get: visitorsCopy },
  // Agenti, impostazioni, primo avvio
  { name: "agent-ops", inline: FIVE, get: agentOpsCopy },
  { name: "agent-settings", inline: FIVE, get: agentSettingsCopy },
  { name: "assistant-settings", inline: FIVE, get: assistantSettingsCopy },
  { name: "brain", inline: FIVE, get: brainCopy },
  { name: "connections", inline: FIVE, get: connectionsCopy },
  { name: "integration-steps", inline: FIVE, get: integrationStepsCopy },
  { name: "onboarding", inline: TWO, get: getOnboardingCopy },
  { name: "create", inline: TWO, get: createCopy },
  { name: "integrations", inline: TWO, get: integrationDescriptions },
  { name: "guides", inline: TWO, get: integrationGuides },
  { name: "help", inline: TWO, get: helpCopy },
  // Sito pubblico
  { name: "hero-chips", inline: FIVE, get: expandedHeroChips },
  { name: "mcp-apps", inline: FIVE, get: getMcpAppsCopy },
  { name: "shopify-app", inline: FIVE, get: getShopifyAppContent, closed: true },
  {
    name: "app-clients",
    inline: FIVE,
    get: (locale) => Object.fromEntries(CLIENT_SLUGS.map((slug) => [slug, getClientPage(locale, slug)])),
    closed: true,
  },
  {
    name: "feature-details",
    inline: FIVE,
    get: (locale) => Object.fromEntries(FEATURE_SLUGS.map((slug) => [slug, getFeatureDetail(locale, slug)])),
    closed: true,
  },
  { name: "skills", inline: FIVE, get: getSkillsDictionary },
  { name: "solutions", inline: FIVE, get: (locale) => SOLUTIONS[locale], closed: true },
];

/**
 * Sezioni del dizionario principale tradotte per le dieci lingue aggiunte, una
 * parte per file (`./<lingua>/dict-<parte>.ts`). `legal` resta fuori di
 * proposito: i testi legali non si traducono senza una richiesta esplicita.
 */
export const DICTIONARY_PARTS = {
  chat: ["tryAgent", "apiErrors", "chat", "agentChat", "publicChat", "shortcuts", "chatOnboarding"],
  dashboard: [
    "dashboardSection",
    "dashboard",
    "dashboardCharts",
    "dashboardIntegrations",
    "dashboardShell",
    "dashboardExportBar",
    "dashboardOnboarding",
    "onboarding",
    "agentSchedules",
    "agentApprovals",
    "agentRuns",
    "accountPage",
    "agentIntegrations",
    "integrationsGrid",
    "demoLimitModal",
    "paywallModal",
    "apiTokens",
    "apiKeys",
    "subscriptionsPage",
    "integrationsPage",
    "cartPage",
    "notifications",
    "deploy",
    "countdownTimer",
    "planControls",
    "headerTools",
    "businessSwitcher",
    "telegramBot",
    "signupSource",
    "inAppBrowser",
  ],
  site: [
    "navbar",
    "footer",
    "hero",
    "auth",
    "howItWorks",
    "features",
    "problemSolution",
    "useCases",
    "security",
    "integrations",
    "marketplace",
    "cta",
    "faq",
    "waitlist",
    "contact",
    "about",
    "bundleDetail",
    "marketplaceGrid",
    "marketplacePage",
    "bundlePage",
    "mobile",
    "agentsPage",
    "agentDetail",
    "agentCard",
    "securityStrip",
    "coreAgents",
    "marketplaceCustom",
  ],
} as const;

export type DictionaryPart = keyof typeof DICTIONARY_PARTS;

/** Sezioni del dizionario lasciate in inglese nelle lingue aggiunte, e perché. */
export const DICTIONARY_UNTRANSLATED_SECTIONS = ["legal"] as const;
