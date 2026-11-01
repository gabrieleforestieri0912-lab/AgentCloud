/**
 * Registro unico dei provider d'integrazione (Phase 2, decisione 3).
 *
 * Perché esiste: prima ogni provider era registrato a mano in 8+ liste
 * indipendenti (union TS, mappa adapter, union del proxy, nomi dei tool, mappe
 * UI, catalogo, guide, SQL). Aggiungerne uno dimenticandone una rompeva in
 * silenzio la card, il badge di stato o il redirect di connessione.
 *
 * Qui c'è la sola fonte di verità: `SupportedProvider`, la mappa degli adapter,
 * l'union del proxy e i metadati per la UI derivano da questo file.
 *
 * Aggiungere un connettore = 1 riga in PROVIDER_CATALOG + 1 adapter in
 * providers/ + 1 voce in registry.ts. `npm run typecheck` segnala se manca
 * qualcosa, perché le union sono derivate da questo array.
 *
 * ATTENZIONE: `supabase/schema-*.sql` duplica la lista dei provider (check
 * constraint). Non può derivarla da qui: va aggiornato insieme. Il vincolo
 * hard-delete le righe dei provider fuori dal set, quindi un provider nuovo
 * senza il relativo SQL verrebbe cancellato alla riesecuzione dello schema.
 */

export type AuthType =
  /** OAuth 2.0 authorization_code, senza PKCE. */
  | "oauth2"
  /** OAuth 2.0 authorization_code + PKCE (S256). Richiede code_verifier persistito. */
  | "oauth2_pkce"
  /**
   * Non è OAuth: l'utente inserisce un dato (URL store) e il provider
   * restituisce una coppia di credenziali. Serve `tenantInput`.
   */
  | "keypair";

export type TenantInputField = {
  readonly key: string;
  readonly label: string;
  readonly placeholder: string;
  /** Se true il valore viene validato come URL pubblico (obbligatorio per host). */
  readonly validateAsUrl?: boolean;
  /** Aiuto mostrato sotto il campo: quasi sempre serve spiegare come trovarlo. */
  readonly hint?: string;
};

export type ProviderCatalogEntry = {
  /** Chiave usata in tenant_integrations.provider e nelle route /api/integrations/<provider>. */
  readonly id: string;
  /** Etichetta leggibile: usata nei messaggi all'utente e in `PROVIDER_LABEL`. */
  readonly label: string;
  /** Brand slug: deve combaciare con src/lib/brands.ts e public/brand-logos/. */
  readonly brand: string;
  /** Categoria per il filtro nella pagina integrazioni (stringa libera, vedi INTEGRATION_CATEGORIES). */
  readonly category: string;
  readonly authType: AuthType;
  /** Scope OAuth dichiarati dal provider. Documentale: il codice li passa dove serve. */
  readonly scopes: readonly string[];
  /**
   * True se il provider è passato dal proxy condiviso in api-proxy.ts.
   * `google_sheets` è false perché ha un modulo dedicato (src/lib/google/sheets.ts)
   * e le sue tool stanno in tools.ts, non in integration-tools.ts.
   */
  readonly hasApiProxy: boolean;
  /**
   * Campi che il provider pretende dall'utente prima di autorizzare. WooCommerce
   * ne ha due (URL dello store + WordPress User ID). La UI li raccoglie con un
   * form GET verso /api/integrations/<provider>/authorize, che li valida server
   * side e li firma dentro lo `state`.
   */
  readonly tenantInput?: {
    readonly fields: readonly TenantInputField[];
  };
};

/**
 * Rifiutiamo l'annotazione esplicita `: readonly ProviderCatalogEntry[]` qui:
 * allargherebbe `hasApiProxy` da `true | false` a `boolean` e in api-proxy.ts
 * `Extract<..., { hasApiProxy: true }>` darebbe `never`. `as const` sotto
 * preserva i literal, che è ciò che rende derivabile GenericProvider.
 *
 * `ProviderCatalogEntry` resta esportata come forma documentale: la usano le
 * firme delle funzioni helper, dove i literal non servono.
 */
export const PROVIDER_CATALOG = [
  // --- Già esistenti (non toccare il comportamento) -------------------------
  {
    id: "notion",
    label: "Notion",
    brand: "notion",
    category: "Productivity",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: true,
  },
  {
    id: "slack",
    label: "Slack",
    brand: "slack",
    category: "Messaging",
    authType: "oauth2",
    scopes: ["channels:read", "chat:write"],
    hasApiProxy: true,
  },
  {
    id: "hubspot",
    label: "HubSpot",
    brand: "hubspot",
    category: "CRM",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: true,
  },
  {
    id: "google_sheets",
    label: "Google Sheets",
    brand: "googlesheets",
    category: "Storage",
    authType: "oauth2",
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    hasApiProxy: false,
  },
  {
    id: "github",
    label: "GitHub",
    brand: "github",
    category: "Developer",
    authType: "oauth2",
    scopes: ["repo", "read:user", "user:email"],
    hasApiProxy: true,
  },
  {
    id: "clickup",
    label: "ClickUp",
    brand: "clickup",
    category: "Productivity",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: true,
  },
  {
    id: "asana",
    label: "Asana",
    brand: "asana",
    category: "Productivity",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: true,
  },

  // --- Batch 2 (Fase 3) ----------------------------------------------------
  {
    id: "google_drive",
    label: "Google Drive",
    brand: "googledrive",
    category: "Storage",
    authType: "oauth2",
    // drive.file = solo i file creati dall'app; drive.readonly = lettura dei
    // file dell'utente. Insieme coprono il caso d'uso senza chiedere l'accesso
    // completo al Drive, che è la versione che Google sottopone a verifica
    // manuale per le app "sensitive"/non verificate.
    scopes: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
    hasApiProxy: true,
  },
  {
    id: "airtable",
    label: "Airtable",
    brand: "airtable",
    category: "Database",
    authType: "oauth2_pkce",
    // Sola lettura: i tool esposti sono read-only. `data.records:write` resta
    // fuori finché non esiste il meccanismo di conferma delle scritture fra
    // handler e UI (Open Decision 14) e il tool che lo usa: uno scope di
    // scrittura richiesto e mai usato allarga l'autorizzazione senza motivo.
    scopes: ["data.records:read", "schema.bases:read"],
    hasApiProxy: true,
  },
  {
    id: "trello",
    label: "Trello",
    brand: "trello",
    category: "Project Management",
    authType: "oauth2",
    // Trello non è un authorization_code flow "classico": restituisce il token
    // nell'URL di redirect. `expiration=30days` tiene il token a 30 giorni
    // invece che a 157 (massimo consentito) per non costringere il tenant a
    // riconnettersi ogni 5 mesi.
    scopes: ["read", "write"],
    hasApiProxy: true,
  },
  {
    id: "shopify",
    label: "Shopify",
    brand: "shopify",
    category: "E-commerce",
    authType: "oauth2",
    scopes: ["read_products", "read_orders", "read_customers", "write_products"],
    hasApiProxy: true,
  },
  {
    id: "woocommerce",
    label: "WooCommerce",
    brand: "woocommerce",
    category: "E-commerce",
    authType: "keypair",
    // `read`: le cinque tool Woo sono di sola lettura (c'è un Open Decision
    // aperto sulle conferme per le scritture). Si chiede a WooCommerce solo il
    // permesso che si usa davvero.
    scopes: ["read"],
    hasApiProxy: true,
    tenantInput: {
      fields: [
        {
          key: "store_url",
          label: "URL del tuo store WooCommerce",
          placeholder: "https://tuo-store.com",
          validateAsUrl: true,
          hint: "Il dominio del tuo shop WordPress, senza /wp-admin.",
        },
      ],
    },
  },
  {
    id: "mailchimp",
    label: "Mailchimp",
    brand: "mailchimp",
    category: "Marketing",
    authType: "oauth2",
    // Mailchimp non usa scope OAuth: l'accesso è per-account. I permessi
    // effettivi sono read/write sull'audience; va registrata una sola
    // integrazione "Read-Write" sulla piattaforma Mailchimp.
    scopes: [],
    hasApiProxy: true,
  },
  {
    id: "microsoft",
    label: "Microsoft 365",
    brand: "microsoft",
    category: "Productivity",
    // PKCE obbligatorio e permessi delegati: l'API OneNote non supporta più
    // l'autenticazione app-only, quindi un flusso client_credentials non basterebbe.
    authType: "oauth2_pkce",
    // Una sola connessione abilita Word, Excel, PowerPoint e OneNote. Gli scope
    // sono quelli minimi delegati; Sites.ReadWrite.All (SharePoint) è un opt-in
    // esplicito via MS_SHAREPOINT, non un default silenzioso nel consenso.
    scopes: ["offline_access", "User.Read", "Files.ReadWrite", "Notes.ReadWrite"],
    hasApiProxy: true,
  },
  {
    id: "microsoft_outlook",
    label: "Microsoft Outlook",
    brand: "microsoftoutlook",
    category: "Email Service",
    // Stessa registrazione app Entra del provider `microsoft` (stesso client
    // id), ma connessione separata: il consenso mail/calendario è incrementale
    // e non imposto a chi usa solo Word/Excel. Redirect dedicato:
    // /api/integrations/microsoft_outlook/callback (da registrare in Entra).
    authType: "oauth2_pkce",
    // Scope minimi delegati (verifica docs ottobre 2026: gratuiti, mai metered;
    // Mail.Send incluso perché outlook_send_message esiste e richiede comunque
    // approvazione esplicita — il consenso lo mostra in chiaro).
    scopes: [
      "offline_access",
      "User.Read",
      "Mail.Read",
      "Mail.ReadWrite",
      "Calendars.ReadWrite",
      "Mail.Send",
    ],
    // Modulo dedicato src/lib/integrations/microsoft/outlook.ts + tool in
    // src/lib/agents/outlook-tools.ts (stesso pattern di google_sheets: niente
    // proxy condiviso, niente duplicazione).
    hasApiProxy: false,
  },
  {
    id: "google_docs",
    label: "Google Docs",
    brand: "googledocs",
    category: "Productivity",
    authType: "oauth2",
    // drive.file = NON-SENSITIVE (crea file + opera sui file dell'app/scelti);
    // documents = contenuto dei documenti esistenti (non restricted, niente
    // assessment a pagamento). Niente scope Drive completo (restricted).
    scopes: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/documents",
    ],
    hasApiProxy: true,
  },
  {
    id: "google_forms",
    label: "Google Forms",
    brand: "googleforms",
    category: "Productivity",
    authType: "oauth2",
    // forms.body + forms.responses.readonly = non restricted (niente assessment
    // a pagamento, verifica Google gratuita); drive.file (NON-SENSITIVE) per il
    // file collegato al form. Niente Pub/Sub: polling incrementale on-demand.
    scopes: [
      "https://www.googleapis.com/auth/forms.body",
      "https://www.googleapis.com/auth/forms.responses.readonly",
      "https://www.googleapis.com/auth/drive.file",
    ],
    hasApiProxy: true,
  },
  {
    id: "google_analytics",
    label: "Google Analytics",
    brand: "googleanalytics",
    category: "Analytics",
    authType: "oauth2",
    // Solo lettura: analytics.readonly (non restricted, niente assessment a
    // pagamento). Nessuna scrittura esiste nel connettore.
    scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    hasApiProxy: true,
  },
  {
    id: "google_business_profile",
    label: "Google Business Profile",
    brand: "googlebusinessprofile",
    category: "Social",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "google_youtube",
    label: "YouTube",
    brand: "youtube",
    category: "Video",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    brand: "linkedin",
    category: "Social",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "whatsapp_business",
    label: "WhatsApp Business",
    brand: "whatsapp",
    category: "Messaging",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "zoho_crm",
    label: "Zoho CRM",
    brand: "zohocrm",
    category: "CRM",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "discord",
    label: "Discord",
    brand: "discord",
    category: "Messaging",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "facebook_pages",
    label: "Facebook Pages",
    brand: "facebook",
    category: "Social",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "meta_instagram",
    label: "Instagram",
    brand: "instagram",
    category: "Social",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "telegram",
    label: "Telegram",
    brand: "telegram",
    category: "Messaging",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "prestashop",
    label: "PrestaShop",
    brand: "prestashop",
    category: "E-commerce",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "eventbrite",
    label: "Eventbrite",
    brand: "eventbrite",
    category: "Events",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "resend",
    label: "Resend",
    brand: "resend",
    category: "Marketing",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "brevo",
    label: "Brevo",
    brand: "brevo",
    category: "Marketing",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "mailerlite",
    label: "MailerLite",
    brand: "mailerlite",
    category: "Marketing",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "typeform",
    label: "Typeform",
    brand: "typeform",
    category: "Surveys",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "freshdesk",
    label: "Freshdesk",
    brand: "freshdesk",
    category: "Support",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "crisp",
    label: "Crisp",
    brand: "crisp",
    category: "Support",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
  {
    id: "tidio",
    label: "Tidio",
    brand: "tidio",
    category: "Support",
    authType: "oauth2",
    scopes: [],
    hasApiProxy: false,
  },
] as const;

/**
 * Provider IMPLEMENTATI, in ordine di arrivo. Il catalogo sopra li dichiara
 * tutti in anticipo (ci sono le scope, i brand, le guide), ma un provider non
 * entra qui finché non ha adapter, proxy e tool: le route OAuth rispondono
 * "unsupported provider" e la card resta in "Prossimamente".
 *
 * È una lista separata dal catalogo di proposito: `Record<SupportedProvider,
 * IntegrationProvider>` in registry.ts non tollererebbe provider dichiarati ma
 * non ancora scritti, e la build si romperebbe a ogni connettore mancante.
 * L'unico limite garantito è che un implementato senza adapter fallisce il
 * typecheck, che è il vincolo che conta.
 */
export const IMPLEMENTED_PROVIDERS = [
  "notion",
  "slack",
  "hubspot",
  "google_sheets",
  "github",
  "clickup",
  "asana",
  "google_drive",
  "airtable",
  "trello",
  "woocommerce",
  "mailchimp",
  "microsoft",
  "microsoft_outlook",
  "google_docs",
  "google_forms",
  "google_analytics",
  "google_business_profile",
  "google_youtube",
  "linkedin",
  "whatsapp_business",
  "zoho_crm",
  "discord",
  "facebook_pages",
  "meta_instagram",
  "telegram",
  "prestashop",
  "eventbrite",
  "resend",
  "brevo",
  "mailerlite",
  "typeform",
  "freshdesk",
  "crisp",
  "tidio",
] as const;

export type ImplementedProvider = (typeof IMPLEMENTED_PROVIDERS)[number];

/** True se il provider è pronto all'uso (adapter + proxy + tool). */
export function isImplementedProvider(id: string): id is ImplementedProvider {
  return (IMPLEMENTED_PROVIDERS as readonly string[]).includes(id);
}

const BY_ID = new Map<string, ProviderCatalogEntry>(
  PROVIDER_CATALOG.map((p) => [p.id, p as ProviderCatalogEntry]),
);

export function getCatalogEntry(id: string): ProviderCatalogEntry | undefined {
  return BY_ID.get(id?.toLowerCase() ?? "");
}

/**
 * Provider che hanno un proxy condiviso in api-proxy.ts. Usato dai test per
 * verificare che ogni provider dichiarato `hasApiProxy` abbia il proxy scritto.
 */
export function apiProxyProviderIds(): string[] {
  return PROVIDER_CATALOG.filter((p) => p.hasApiProxy).map((p) => p.id as string);
}

/** Categorie usate dalla pagina integrazioni, nell'ordine in cui mostrarle. */
export const INTEGRATION_CATEGORIES: readonly string[] = [
  "Storage",
  "Database",
  "Project Management",
  "E-commerce",
  "Marketing",
  "Productivity",
  "CRM",
  "Messaging",
  "Developer",
  "Social",
  "Video",
  "Events",
  "Surveys",
  "Support",
];