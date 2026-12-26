/**
 * Definizioni e gestori (handler) dei tool a disposizione degli agenti.
 *
 * Come funziona il file:
 * - `TOOL_DEFINITIONS` espone a ogni modello LLM lo schema JSON dei tool
 *   (nome, descrizione, parametri): è ciò che permette al modello di decidere
 *   "quale tool chiamare e con quali argomenti". Le descrizioni qui sono dati
 *   per il modello e restano in inglese di proposito.
 * - gli handler eseguono davvero il tool quando il modello lo chiama:
 *   web search (Tavily), file caricati/creati, Shopify, Google Calendar/Gmail,
 *   preventivi, recensioni, finanza, HR, social...
 *
 * Ogni esecuzione passa per un audit log e restituisce al modello un risultato
 * testuale (o JSON strutturato per le azioni con effetti, come la creazione
 * di file/prodotti che generano notifiche).
 */
import { toUrgency } from "@/lib/agents/urgency";
import { PLAN_TOOL_NAME, PLAN_TOOL_RESULT } from "@/lib/agents/plan-tool";
import { randomUUID } from "node:crypto";
import type { LLMTool } from "@/lib/llm";
import { logAudit } from "@/lib/audit";
import { getTenantCredentials } from "@/lib/tenants";
import {
  getShopifyConnection,
  revokeShopifyConnection,
} from "@/lib/shopify/connections";
import {
  shopifyAdminGraphqlUrl,
  shopifyPartnerGraphqlUrl,
} from "@/lib/shopify/version";
import { googleApiProxy } from "@/lib/google/api-proxy";
import {
  INTEGRATION_TOOL_DEFINITIONS,
  isIntegrationTool,
  executeIntegrationTool,
} from "./integration-tools";
import { getValidGoogleAccessToken } from "@/lib/google/token";
import { googleSheetsRequest } from "@/lib/google/sheets";
import { executeWebSearch, formatWebSearchResults } from "@/lib/tools/tavily";
import { fetchPage, formatPageForModel } from "@/lib/tools/web-fetch";
import { buildQuizHtml, buildFlashcardsHtml } from "@/lib/study-cards";
import {
  ARTIFACT_MAX_BYTES,
  applyStrEdits,
  byteLength,
  defaultFileName,
  isValidArtifactType,
  normalizeArtifactId,
  type ArtifactType,
  type StrEdit,
} from "@/lib/artifact-edits";
import {
  calculateQuote,
  formatQuoteMarkdown,
  sendQuoteByEmail,
  type QuoteItem,
} from "@/lib/tools/quote";
import {
  listBusinessReviews,
  replyToBusinessReview,
  formatReviewsMarkdown,
} from "@/lib/tools/reviews";
import {
  getFinanceCashFlow,
  formatCashFlowMarkdown,
  createInvoice,
  invoiceDownloadPayload,
  sendPaymentReminder,
} from "@/lib/tools/finance";
import {
  parseCv,
  formatParsedCvMarkdown,
  scoreCandidate,
  formatCandidateScoreMarkdown,
} from "@/lib/tools/hr";
import {
  generateEditorialCalendar,
  formatEditorialCalendarMarkdown,
  schedulePost,
} from "@/lib/tools/social";
import { buildPresentationHtml, PALETTES } from "@/lib/presentation";
import {
  instagramRecentComments,
  instagramReplyComment,
  metaMessagingEnabled,
  normalizeWhatsAppNumber,
  whatsappSendText,
} from "@/lib/integrations/meta";
import { resolveIntegrationToken } from "@/lib/integrations/api-proxy";
import {
  RECOVERY_DEFAULTS,
  contactedCheckoutIds,
  fetchAbandonedCheckouts,
  isContactable,
  sendRecoveryBatch,
} from "@/lib/shopify/cart-recovery";

export const TOOL_DEFINITIONS: Record<string, LLMTool> = {
  web_search: {
    name: "web_search",
    description:
      "Search the web in real-time for up-to-date information, news, market data, and documentation. Returns titles, URLs and snippets: cite the used results at the end of your answer in a Fonti section with the exact [title](url) links.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "The search query" },
        max_results: {
          type: "integer",
          description: "Max number of search results to return (1-20, default 5)",
        },
        search_depth: {
          type: "string",
          enum: ["basic", "advanced"],
          description: "Search depth: 'basic' for fast lookup, 'advanced' for deeper research",
        },
      },
      required: ["query"],
    },
  },

  scrape_page: {
    name: "scrape_page",
    description:
      "Read the full text content of a web page. Use it whenever the user gives you a URL (a link to analyze, summarize, compare, translate or rewrite) and you need to read what is really on that page, and when you need the content of a specific page found through web_search. Cite the page at the end of your answer in the Fonti section with its exact [title](url) link.",
    input_schema: {
      type: "object",
      properties: {
        url: { type: "string", description: "The URL of the page to read" },
      },
      required: ["url"],
    },
  },

  read_file: {
    name: "read_file",
    description: "Read content from a file the user has uploaded",
    input_schema: {
      type: "object",
      properties: {
        filename: { type: "string", description: "The filename to read" },
      },
      required: ["filename"],
    },
  },

  write_file: {
    name: "write_file",
    description:
      "Create or save a file with the specified content. The user will be able to download it.",
    input_schema: {
      type: "object",
      properties: {
        filename: {
          type: "string",
          description: "The desired filename including extension",
        },
        content: {
          type: "string",
          description: "The full content of the file",
        },
      },
      required: ["filename", "content"],
    },
  },

  run_python: {
    name: "run_python",
    description:
      "Execute Python code (safe sandbox). Use for data analysis, calculations, charts, etc.",
    input_schema: {
      type: "object",
      properties: {
        code: { type: "string", description: "The Python code to execute" },
      },
      required: ["code"],
    },
  },

  shopify_search_products: {
    name: "shopify_search_products",
    description:
      "Search Shopify products by free text and return title, url, price, availability, and cart link.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "The product search query" },
        limit: {
          type: "integer",
          description: "Max number of products to return",
        },
      },
      required: ["query"],
    },
  },

  shopify_get_order_status: {
    name: "shopify_get_order_status",
    description:
      "Check a Shopify order's current status using order number and customer email.",
    input_schema: {
      type: "object",
      properties: {
        order_number: {
          type: "string",
          description: "The Shopify order number",
        },
        email: {
          type: "string",
          description: "The customer email associated with the order",
        },
      },
      required: ["order_number", "email"],
    },
  },

  shopify_list_orders: {
    name: "shopify_list_orders",
    description:
      "List recent Shopify orders with payment, fulfillment and tracking status. Use it to find orders that are unfulfilled or late (e.g. status 'unfulfilled' and older_than_days 3).",
    input_schema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          description: 'Fulfillment filter: "unfulfilled" (default), "fulfilled" or "any".',
        },
        older_than_days: {
          type: "integer",
          description: "Only orders created at least this many days ago (e.g. 3 to find late shipments).",
        },
        limit: { type: "integer", description: "Max orders to return (default 20, max 50)." },
      },
    },
  },

  shopify_list_abandoned_checkouts: {
    name: "shopify_list_abandoned_checkouts",
    description:
      "List abandoned Shopify checkouts (not completed for at least 1 hour, last 7 days by default). For each one shows the checkout id, customer, cart value, items, whether the customer accepted marketing emails and whether they were already contacted. Only customers with marketing consent who were not contacted yet can receive a recovery email.",
    input_schema: {
      type: "object",
      properties: {
        lookback_days: { type: "integer", description: "How many days back to look (default 7, max 30)." },
        min_age_hours: { type: "integer", description: "Minimum hours since the checkout was abandoned (default 1)." },
      },
    },
  },

  cart_recovery_send: {
    name: "cart_recovery_send",
    description:
      "Send recovery emails from the merchant's Gmail to a batch of abandoned checkouts, with ONE approval for the whole batch. For each checkout it creates a unique single-use discount code, builds a link that reopens the cart with the discount applied and sends the email. Checkouts without marketing consent, already contacted or already completed are skipped automatically. Max 25 per batch. Placeholders available in subject and message: {first_name}, {items}, {link}, {code}, {discount}, {expires}.",
    input_schema: {
      type: "object",
      properties: {
        checkout_ids: {
          type: "array",
          items: { type: "string" },
          description: "Checkout ids from shopify_list_abandoned_checkouts.",
        },
        discount_percent: {
          type: "integer",
          description: "Percentage discount for each code (default 10, 0 for no discount, max 50).",
        },
        expires_days: { type: "integer", description: "Days the code stays valid (default 7, max 30)." },
        subject: { type: "string", description: "Email subject. Can use placeholders." },
        message: {
          type: "string",
          description: "Plain-text email body, in the shop's language. Must include {link}; can use the other placeholders.",
        },
      },
      required: ["checkout_ids", "subject", "message"],
    },
  },

  whatsapp_send_message: {
    name: "whatsapp_send_message",
    description:
      "Reply on WhatsApp from the merchant's WhatsApp Business number. Only to a customer who wrote to the business in the last 24 hours (Meta rule). Every message waits for the merchant's approval.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Customer phone number with country code, e.g. +39 333 1234567." },
        text: { type: "string", description: "Plain-text reply (max 4096 characters)." },
      },
      required: ["to", "text"],
    },
  },

  instagram_list_comments: {
    name: "instagram_list_comments",
    description: "Read the latest comments on the merchant's recent Instagram posts (comment id, author, text, date).",
    input_schema: {
      type: "object",
      properties: {
        posts: { type: "integer", description: "How many recent posts to read (default 5, max 20)." },
      },
    },
  },

  instagram_reply_comment: {
    name: "instagram_reply_comment",
    description:
      "Publicly reply to an Instagram comment on the merchant's account. Use the comment id from instagram_list_comments. Every reply waits for the merchant's approval.",
    input_schema: {
      type: "object",
      properties: {
        comment_id: { type: "string", description: "Comment id from instagram_list_comments." },
        message: { type: "string", description: "Reply text." },
      },
      required: ["comment_id", "message"],
    },
  },

  shopify_build_cart_url: {
    name: "shopify_build_cart_url",
    description:
      "Generate a Shopify cart link for a product variant ID and quantity.",
    input_schema: {
      type: "object",
      properties: {
        variant_id: { type: "string", description: "The Shopify variant GID" },
        quantity: { type: "integer", description: "Quantity to add to cart" },
      },
      required: ["variant_id"],
    },
  },

  shopify_setup_store: {
    name: "shopify_setup_store",
    description:
      "Connect a Shopify store by saving the shop domain and admin access token. Use this when the user does NOT yet have a store connected or wants to change their store. (Legacy OAuth panel is preferred — see chat UI)",
    input_schema: {
      type: "object",
      properties: {
        shop_domain: {
          type: "string",
          description:
            "The Shopify shop domain (e.g. my-store.myshopify.com)",
        },
        access_token: {
          type: "string",
          description:
            "The Shopify Admin API access token (starts with shpat_)",
        },
      },
      required: ["shop_domain", "access_token"],
    },
  },

  shopify_create_store: {
    name: "shopify_create_store",
    description:
      "Create a new Shopify store for the user and guide them to connect it. Use when the user says they have no store, want to start from scratch, or asks to create/open a new e-commerce store. This acts directly on Shopify: generates the store URL, provides the signup link, and prepares the OAuth connection.",
    input_schema: {
      type: "object",
      properties: {
        shop_name: {
          type: "string",
          description:
            "Desired store name (e.g. 'Acme Studio'). Used to generate the myshopify.com subdomain.",
        },
        email: {
          type: "string",
          description:
            "Owner email for the new store (optional, pre-fills Shopify signup).",
        },
        country: {
          type: "string",
          description:
            "Country code for the store (e.g. IT, US, DE) — optional, defaults to user's locale.",
        },
        business_type: {
          type: "string",
          description:
            "Type of business/products (e.g. fashion, electronics, food) — optional, helps tailor onboarding.",
        },
      },
      required: ["shop_name"],
    },
  },

  woocommerce_setup_store: {
    name: "woocommerce_setup_store",
    description:
      "Connect a WooCommerce store by saving the store URL and WordPress user ID. Use this when the user does NOT yet have a store connected or wants to change their store. (Secure wc-auth panel in chat UI is preferred — never accept raw Consumer Key/Secret in chat)",
    input_schema: {
      type: "object",
      properties: {
        store_url: {
          type: "string",
          description:
            "The WooCommerce store URL (e.g. https://my-store.com)",
        },
        user_id: {
          type: "string",
          description:
            "The WordPress User ID that will own the API keys (number, e.g. '1')",
        },
      },
      required: ["store_url", "user_id"],
    },
  },

  woocommerce_create_store: {
    name: "woocommerce_create_store",
    description:
      "Create a new WooCommerce store for the user and guide them to connect it. Use when the user says they have no store, want to start from scratch, or asks to create/open a new e-commerce store on WooCommerce. WooCommerce stores live on the user's own WordPress hosting (no API can provision one), so this prepares everything: hosting choice, install steps, and the secure connection afterwards.",
    input_schema: {
      type: "object",
      properties: {
        shop_name: {
          type: "string",
          description:
            "Desired store name (e.g. 'Acme Studio'). Used for hosting suggestions and onboarding.",
        },
        email: {
          type: "string",
          description:
            "Owner email for the new store (optional, used for hosting signup).",
        },
        country: {
          type: "string",
          description:
            "Country code for the store (e.g. IT, US, DE) — optional, defaults to user's locale.",
        },
        business_type: {
          type: "string",
          description:
            "Type of business/products (e.g. fashion, electronics, food) — optional, helps tailor onboarding.",
        },
      },
      required: ["shop_name"],
    },
  },

  shopify_list_customers: {
    name: "shopify_list_customers",
    description:
      "List customers from the connected Shopify store. Returns name, email, total orders, total spent, and creation date.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            'Optional search query (e.g. email, name, or tag). Leave empty for all customers.',
        },
        limit: {
          type: "integer",
          description: 'Max customers to return (default 10, max 50).',
        },
      },
    },
  },

  shopify_get_analytics: {
    name: "shopify_get_analytics",
    description:
      "Get store analytics: total sales, orders count, top products, and recent activity for a given date range.",
    input_schema: {
      type: "object",
      properties: {
        period: {
          type: "string",
          description:
            'Time period: "today", "7d", "30d", or "90d". Default: "30d".',
        },
      },
    },
  },

  shopify_create_product: {
    name: "shopify_create_product",
    description:
      "Create a new product on the connected Shopify store with title, description, price, and optional image URL.",
    input_schema: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Product title",
        },
        description: {
          type: "string",
          description: "Product description (HTML allowed)",
        },
        price: {
          type: "string",
          description: "Price as a decimal string (e.g. '29.99')",
        },
        compare_at_price: {
          type: "string",
          description:
            "Original price before discount (optional, e.g. '49.99')",
        },
        image_url: {
          type: "string",
          description: "Product image URL (optional)",
        },
        tags: {
          type: "string",
          description: "Comma-separated tags (optional)",
        },
      },
      required: ["title", "price"],
    },
  },

  shopify_create_discount: {
    name: "shopify_create_discount",
    description:
      "Create a discount code on the connected Shopify store.",
    input_schema: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Discount code text (e.g. 'SUMMER20')",
        },
        type: {
          type: "string",
          description:
            'Type of discount: "percentage" or "fixed_amount"',
        },
        value: {
          type: "string",
          description:
            'Discount value: percentage (e.g. "20" for 20%) or fixed amount (e.g. "10.00")',
        },
        usage_limit: {
          type: "integer",
          description:
            "Max number of times this code can be used (optional)",
        },
        starts_at: {
          type: "string",
          description: "Start date in ISO format (optional)",
        },
        ends_at: {
          type: "string",
          description: "End date in ISO format (optional)",
        },
      },
      required: ["code", "type", "value"],
    },
  },

  shopify_list_collections: {
    name: "shopify_list_collections",
    description:
      "List all product collections (categories) on the connected Shopify store.",
    input_schema: {
      type: "object",
      properties: {
        limit: {
          type: "integer",
          description: 'Max collections to return (default 20, max 50).',
        },
      },
    },
  },

  shopify_manage_collection: {
    name: "shopify_manage_collection",
    description:
      "Add or remove products from a collection on the connected Shopify store.",
    input_schema: {
      type: "object",
      properties: {
        collection_id: {
          type: "string",
          description: "The collection GID",
        },
        product_ids: {
          type: "string",
          description:
            "Comma-separated product GIDs to add or remove",
        },
        action: {
          type: "string",
          description: '"add" to add products, "remove" to remove products',
        },
      },
      required: ["collection_id", "product_ids", "action"],
    },
  },

  shopify_update_inventory: {
    name: "shopify_update_inventory",
    description:
      "Update inventory quantity for a specific product variant.",
    input_schema: {
      type: "object",
      properties: {
        variant_id: {
          type: "string",
          description: "The variant GID (e.g. gid://shopify/ProductVariant/123)",
        },
        quantity: {
          type: "integer",
          description: "New available quantity",
        },
      },
      required: ["variant_id", "quantity"],
    },
  },

  calendar_search_availability: {
    name: "calendar_search_availability",
    description: "Search calendar availability for a date range and attendees.",
    input_schema: {
      type: "object",
      properties: {
        start_date: {
          type: "string",
          description: "Start date/time in ISO format",
        },
        end_date: {
          type: "string",
          description: "End date/time in ISO format",
        },
        attendees: {
          type: "string",
          description: "Comma-separated attendee emails",
        },
      },
      required: ["start_date", "end_date"],
    },
  },

  list_emails: {
    name: "list_emails",
    description:
      "Read the user's Gmail inbox: optionally filter by query and return the most recent matching emails with sender, subject, date, and preview.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Optional Gmail search query (e.g. 'from:client@example.com is:unread')",
        },
        max_results: {
          type: "integer",
          description: "Max number of emails to return (default 10, max 20)",
        },
      },
    },
  },

  get_calendar_events: {
    name: "get_calendar_events",
    description:
      "Read events from the user's Google Calendar in a date range, with start/end time, location, and calendar link.",
    input_schema: {
      type: "object",
      properties: {
        date_from: {
          type: "string",
          description: "Start of the range in ISO date/time format",
        },
        date_to: {
          type: "string",
          description: "End of the range in ISO date/time format (max 31 days from date_from)",
        },
      },
      required: ["date_from", "date_to"],
    },
  },

  sheets_read_range: {
    name: "sheets_read_range",
    description:
      "Read values from the connected Google Sheets spreadsheet (A1 range, e.g. Sheet1!A1:D20). Accepts the spreadsheet URL or its ID.",
    input_schema: {
      type: "object",
      properties: {
        spreadsheet_id: {
          type: "string",
          description: "Spreadsheet ID or full Google Sheets URL",
        },
        range: {
          type: "string",
          description: "Range in A1 notation to read, e.g. Sheet1!A1:D20",
        },
      },
      required: ["spreadsheet_id", "range"],
    },
  },

  sheets_update_range: {
    name: "sheets_update_range",
    description:
      "Overwrite a range in the connected Google Sheets spreadsheet. values is a JSON array of rows, e.g. [[\"Nome\",\"Email\"],[\"Mario\",\"m@x.it\"]] — the range is written exactly as provided.",
    input_schema: {
      type: "object",
      properties: {
        spreadsheet_id: {
          type: "string",
          description: "Spreadsheet ID or full Google Sheets URL",
        },
        range: {
          type: "string",
          description: "Range in A1 notation to write, e.g. Sheet1!A1:B2",
        },
        values: {
          type: "string",
          description: "JSON array of rows (array of arrays of cell values)",
        },
      },
      required: ["spreadsheet_id", "range", "values"],
    },
  },

  sheets_append_row: {
    name: "sheets_append_row",
    description:
      "Append rows at the end of a table in the connected Google Sheets spreadsheet (e.g. Sheet1!A:C — good for logs, orders, leads). values is a JSON array of rows.",
    input_schema: {
      type: "object",
      properties: {
        spreadsheet_id: {
          type: "string",
          description: "Spreadsheet ID or full Google Sheets URL",
        },
        range: {
          type: "string",
          description: "Table range in A1 notation, e.g. Sheet1!A:C",
        },
        values: {
          type: "string",
          description: "JSON array of rows (array of arrays of cell values)",
        },
      },
      required: ["spreadsheet_id", "range", "values"],
    },
  },

  gmail_send: {
    name: "gmail_send",
    description:
      "Send an email via the connected Gmail account (requires Gmail modify scope). Use after explicit user approval.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Recipient email (comma-separated for multiple)" },
        subject: { type: "string", description: "Email subject" },
        body: { type: "string", description: "Email body (plain text or HTML)" },
        cc: { type: "string", description: "CC recipients, comma-separated (optional)" },
        bcc: { type: "string", description: "BCC recipients, comma-separated (optional)" },
        urgency: {
          type: "string",
          enum: ["high", "medium", "low"],
          description: "Only for replies to customers: how urgent the ticket is (sorts the merchant's approvals)",
        },
      },
      required: ["to", "subject", "body"],
    },
  },

  gmail_create_draft: {
    name: "gmail_create_draft",
    description:
      "Create a Gmail draft (does not send). Use this when you want to prepare a response for user review before sending. The draft appears in the user's Gmail Drafts folder.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Recipient email (comma-separated for multiple)" },
        subject: { type: "string", description: "Email subject" },
        body: { type: "string", description: "Email body (plain text or HTML)" },
        cc: { type: "string", description: "CC recipients, comma-separated (optional)" },
        bcc: { type: "string", description: "BCC recipients, comma-separated (optional)" },
      },
      required: ["to", "subject", "body"],
    },
  },

  gmail_trash: {
    name: "gmail_trash",
    description:
      "Move a Gmail message to trash (delete). Use list_emails first to get the message ID. Requires Gmail modify scope.",
    input_schema: {
      type: "object",
      properties: {
        message_id: { type: "string", description: "Gmail message ID to trash" },
      },
      required: ["message_id"],
    },
  },

  calendar_delete_event: {
    name: "calendar_delete_event",
    description:
      "Delete a Google Calendar event by its ID. Use get_calendar_events first to find the event ID.",
    input_schema: {
      type: "object",
      properties: {
        event_id: { type: "string", description: "Calendar event ID to delete" },
      },
      required: ["event_id"],
    },
  },

  calendar_set_reminder: {
    name: "calendar_set_reminder",
    description:
      "Set or update reminders for a calendar event (popup/email). Use get_calendar_events to find the event ID first.",
    input_schema: {
      type: "object",
      properties: {
        event_id: { type: "string", description: "Calendar event ID" },
        minutes: { type: "integer", description: "Minutes before event to trigger reminder (e.g. 10, 30, 1440)" },
        method: { type: "string", description: 'Reminder method: "popup" or "email" (default popup)' },
      },
      required: ["event_id", "minutes"],
    },
  },

  calendar_book_event: {
    name: "calendar_book_event",
    description:
      "Book an event in the configured calendar (also supports reminders via overrides). Pass add_meet_link:true to auto-generate a real Google Meet link (for riunioni/meetings/calls) — the link is created by Google at booking time and returned in the result.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Event title" },
        start_time: {
          type: "string",
          description: "Event start time in ISO format",
        },
        end_time: {
          type: "string",
          description: "Event end time in ISO format",
        },
        attendees: {
          type: "string",
          description: "Comma-separated attendee emails",
        },
        location: {
          type: "string",
          description: "Event location or meeting link",
        },
        description: {
          type: "string",
          description: "Event description or notes",
        },
        reminder_minutes: {
          type: "integer",
          description: "Optional reminder minutes before event (e.g. 10 for popup 10 min before)",
        },
        add_meet_link: {
          type: "boolean",
          description:
            "Set true to auto-generate a real Google Meet link via conferenceData (for riunioni/meetings/video calls). The Meet URL comes back from Google in the tool result — never invent it.",
        },
      },
      required: ["title", "start_time", "end_time"],
    },
  },

  lead_capture_submit: {
    name: "lead_capture_submit",
    description:
      "Submit a captured lead into the configured lead capture endpoint or Slack.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Lead name" },
        email: { type: "string", description: "Lead email" },
        company: { type: "string", description: "Lead company" },
        phone: { type: "string", description: "Lead phone number" },
        message: {
          type: "string",
          description: "Lead message or interest details",
        },
        source: { type: "string", description: "Source of the lead" },
      },
      required: ["email"],
    },
  },

  lead_capture_enrich: {
    name: "lead_capture_enrich",
    description:
      "Enrich a lead with additional data based on email or company.",
    input_schema: {
      type: "object",
      properties: {
        email: { type: "string", description: "Lead email address" },
        company: { type: "string", description: "Lead company name" },
      },
      required: ["email"],
    },
  },

  escalate_to_human: {
    name: "escalate_to_human",
    description:
      "Hand a customer over to the merchant (the person who owns this account): they get an alert right away. Use it for refunds, complaints, legal issues, missing information, or anything you are not sure about. The customer is not contacted.",
    input_schema: {
      type: "object",
      properties: {
        customer: { type: "string", description: "Customer name or email address" },
        summary: {
          type: "string",
          description: "One or two sentences in the merchant's language: what the customer wants and what decision is needed",
        },
        urgency: { type: "string", enum: ["high", "medium", "low"], description: "How soon a person should look at it" },
      },
      required: ["customer", "summary", "urgency"],
    },
  },

  lead_capture_notify_sales: {
    name: "lead_capture_notify_sales",
    description:
      "Notify the sales team about a captured lead via Slack or webhook.",
    input_schema: {
      type: "object",
      properties: {
        lead_details: {
          type: "string",
          description: "Text summary of the lead",
        },
      },
      required: ["lead_details"],
    },
  },

  quote_generate: {
    name: "quote_generate",
    description:
      "Calculate and generate a formal structured quote with subtotal, tax, and total breakdown.",
    input_schema: {
      type: "object",
      properties: {
        client_name: {
          type: "string",
          description: "Name of the prospective client",
        },
        client_email: {
          type: "string",
          description: "Email address of the client",
        },
        items: {
          type: "string",
          description:
            'JSON array of line items with description, quantity, unitPrice. Example: [{"description":"Consulenza","quantity":1,"unitPrice":500}]',
        },
        currency: { type: "string", description: "Currency code (default EUR)" },
        tax_rate: {
          type: "number",
          description: "Tax rate decimal, e.g. 0.22 for 22% (default 0.22)",
        },
        valid_days: {
          type: "integer",
          description: "Validity days (default 30)",
        },
        notes: { type: "string", description: "Optional terms or notes" },
      },
      required: ["client_email", "items"],
    },
  },

  quote_send_email: {
    name: "quote_send_email",
    description:
      "Send the calculated quote directly to the client via email (via Resend) with a responsive HTML template.",
    input_schema: {
      type: "object",
      properties: {
        client_name: {
          type: "string",
          description: "Name of the prospective client",
        },
        client_email: {
          type: "string",
          description: "Email address of the client",
        },
        items: {
          type: "string",
          description:
            "JSON array of line items with description, quantity, unitPrice",
        },
        currency: { type: "string", description: "Currency code (default EUR)" },
        notes: { type: "string", description: "Optional terms or notes" },
      },
      required: ["client_email", "items"],
    },
  },

  google_reviews_list: {
    name: "google_reviews_list",
    description:
      "Retrieve Google Business Profile reviews for the business location with ratings, comments, and replies.",
    input_schema: {
      type: "object",
      properties: {
        min_rating: {
          type: "integer",
          description: "Filter by minimum star rating (1-5)",
        },
        unanswered_only: {
          type: "boolean",
          description: "Only return reviews without a public reply",
        },
      },
    },
  },

  google_reviews_reply: {
    name: "google_reviews_reply",
    description:
      "Publish a reply to a specific Google Business Profile review.",
    input_schema: {
      type: "object",
      properties: {
        review_id: {
          type: "string",
          description: "ID of the review to reply to",
        },
        reply_text: {
          type: "string",
          description: "Text of the public reply",
        },
      },
      required: ["review_id", "reply_text"],
    },
  },

  finance_get_cashflow: {
    name: "finance_get_cashflow",
    description:
      "Summarize cash flow (income, expenses, net) from an uploaded CSV (date,type,amount,description) or from Stripe balance transactions when STRIPE_SECRET_KEY is configured.",
    input_schema: {
      type: "object",
      properties: {
        filename: {
          type: "string",
          description: "Uploaded CSV/text filename to parse (optional)",
        },
        csv: {
          type: "string",
          description: "Raw CSV text if not reading from a file",
        },
        days: {
          type: "integer",
          description: "Lookback days for Stripe (1-90, default 30)",
        },
      },
    },
  },

  finance_create_invoice: {
    name: "finance_create_invoice",
    description:
      "Generate a professional invoice (HTML download + markdown summary) with line items, tax, and due date.",
    input_schema: {
      type: "object",
      properties: {
        client_name: { type: "string", description: "Client name" },
        client_email: { type: "string", description: "Client email" },
        items: {
          type: "string",
          description:
            'JSON array of { description, quantity, unitPrice }. Example: [{"description":"Consulenza","quantity":1,"unitPrice":500}]',
        },
        currency: { type: "string", description: "Currency code (default EUR)" },
        tax_rate: {
          type: "number",
          description: "Tax rate decimal, e.g. 0.22 (default 0.22)",
        },
        due_days: { type: "integer", description: "Days until due (default 30)" },
        notes: { type: "string", description: "Optional notes" },
      },
      required: ["client_email", "items"],
    },
  },

  finance_send_reminder: {
    name: "finance_send_reminder",
    description:
      "Send a polite payment reminder email via Resend. Requires explicit user approval before calling.",
    input_schema: {
      type: "object",
      properties: {
        client_name: { type: "string", description: "Recipient name" },
        client_email: { type: "string", description: "Recipient email" },
        invoice_id: { type: "string", description: "Invoice reference" },
        amount: { type: "number", description: "Amount due" },
        currency: { type: "string", description: "Currency code (default EUR)" },
        due_date: { type: "string", description: "Due date YYYY-MM-DD" },
      },
      required: ["client_email"],
    },
  },

  hr_parse_cv: {
    name: "hr_parse_cv",
    description:
      "Extract structured fields from a CV (name, email, phone, skills, experience, education).",
    input_schema: {
      type: "object",
      properties: {
        filename: {
          type: "string",
          description: "Uploaded CV filename to read",
        },
        cv_text: {
          type: "string",
          description: "Raw CV text if not reading from a file",
        },
      },
    },
  },

  hr_score_candidate: {
    name: "hr_score_candidate",
    description:
      "Score a candidate 0-100 against a job description using CV text and/or listed skills.",
    input_schema: {
      type: "object",
      properties: {
        filename: { type: "string", description: "Uploaded CV filename" },
        cv_text: { type: "string", description: "Raw CV text" },
        skills: {
          type: "string",
          description: "Comma-separated skills if already extracted",
        },
        job_description: {
          type: "string",
          description: "Job description or role requirements",
        },
      },
      required: ["job_description"],
    },
  },

  social_generate_calendar: {
    name: "social_generate_calendar",
    description:
      "Generate a weekly editorial calendar (5-7 posts) with hook, caption, hashtags, platform, and CTA.",
    input_schema: {
      type: "object",
      properties: {
        topic: { type: "string", description: "Theme or campaign topic" },
        brand: { type: "string", description: "Brand or business name" },
        platforms: {
          type: "string",
          description: "Comma-separated platforms (e.g. Instagram, LinkedIn, TikTok)",
        },
        posts_count: {
          type: "integer",
          description: "Number of posts (5-7, default 7)",
        },
        language: { type: "string", description: "it or en (default it)" },
      },
      required: ["topic"],
    },
  },

  social_schedule_post: {
    name: "social_schedule_post",
    description:
      "Save a scheduled social post as a downloadable markdown file (local fallback when Buffer/Meta is not connected).",
    input_schema: {
      type: "object",
      properties: {
        platform: { type: "string", description: "Target platform" },
        scheduled_at: {
          type: "string",
          description: "ISO datetime or human date for publication",
        },
        caption: { type: "string", description: "Post caption/body" },
        hashtags: {
          type: "string",
          description: "Comma-separated hashtags",
        },
      },
      required: ["caption"],
    },
  },

  request_integration_connect: {
    name: "request_integration_connect",
    description:
      "Request the user to connect an integration directly inside the chat. Call ONLY when the user explicitly asked to connect an app in this turn (e.g. Shopify, Gmail, Calendar, Sheets, Slack, Notion, HubSpot, GitHub, ClickUp, Asana, Whatsapp). This renders an inline card with the app logo and a Connect button (Claude-style). Never call it on your own initiative to push a connection — the agent can still talk without the connection. Provider must be one of: shopify, gmail, calendar, sheets, slack, notion, hubspot, github, clickup, asana, whatsapp.",
    input_schema: {
      type: "object",
      properties: {
        provider: {
          type: "string",
          description: "App to connect: shopify, gmail, calendar, sheets, slack, notion, hubspot, github, clickup, asana, whatsapp",
        },
        reason: {
          type: "string",
          description: "Short reason why the connection is needed (1 sentence, shown in chat)",
        },
      },
      required: ["provider"],
    },
  },

  marketplace_add_to_cart: {
    name: "marketplace_add_to_cart",
    description:
      "Add an AgentCloud marketplace agent to the user's shopping cart. Call ONLY when the user explicitly asks to add/buy/put an agent in the cart in this turn (e.g. 'metti X nel carrello', 'add X to cart', 'voglio acquistare X'). Accepts any marketplace agent by slug or by name (fuzzy match on name/shortName). Never call it on your own initiative to push a sale — only on explicit request. After the call, confirm with name + price and link the user to /cart to complete checkout.",
    input_schema: {
      type: "object",
      properties: {
        agent_slug: {
          type: "string",
          description: "Marketplace agent slug (e.g. shopify-agent) or agent name (e.g. 'Shopify Agent'). Fuzzy-matched when not exact.",
        },
      },
      required: ["agent_slug"],
    },
  },

  integration_disconnect: {
    name: "integration_disconnect",
    description:
      "Disconnect an integration (revoke token and delete the connection) for the current user. Call ONLY when the user explicitly asks to disconnect/remove an integration in this turn (e.g. 'disconnetti Gmail', 'disconnect Slack', 'scollega Shopify'). This is destructive: it stops the agent from accessing that app. Requires user confirmation via the UI approval flow — just call it and explain what will be disconnected. Provider must be one of: shopify, gmail, calendar, sheets, slack, notion, hubspot, github, clickup, asana, drive, airtable, trello, woocommerce, mailchimp, outlook, docs, forms, analytics, whatsapp.",
    input_schema: {
      type: "object",
      properties: {
        provider: {
          type: "string",
          description: "App to disconnect: shopify, gmail, calendar, sheets, slack, notion, hubspot, github, clickup, asana, drive, airtable, trello, woocommerce, mailchimp, outlook, docs, forms, analytics, whatsapp",
        },
      },
      required: ["provider"],
    },
  },

  quiz_create: {
    name: "quiz_create",
    description:
      "Create an interactive multiple-choice quiz (HTML page with selectable answers, check button, score and retry). Call it with the questions, then deliver the result: reproduce the returned HTML EXACTLY inside one <agentcloud_file id=\"quiz-slug\" name=\"quiz-slug.html\" type=\"html\" title=\"...\"> block at the end of your message, with 1-2 intro sentences before it. Never paste the HTML as visible text.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Quiz title" },
        questions: {
          type: "array",
          description: "2-15 questions: [{question, options: [2-6 strings], answer: 0-based index of the correct option, explanation?}]",
          items: { type: "object" },
        },
        lang: { type: "string", description: "UI language: it, en, es, de, fr (default it)" },
      },
      required: ["questions"],
    },
  },

  flashcards_create: {
    name: "flashcards_create",
    description:
      "Create interactive flashcards (HTML page: click to flip, prev/next, shuffle, counter, keyboard arrows). Call it with the cards, then deliver the result: reproduce the returned HTML EXACTLY inside one <agentcloud_file id=\"flashcards-slug\" name=\"flashcards-slug.html\" type=\"html\" title=\"...\"> block at the end of your message, with 1-2 intro sentences before it. Never paste the HTML as visible text.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Deck title" },
        cards: {
          type: "array",
          description: "2-100 cards: [{front, back}]",
          items: { type: "object" },
        },
        lang: { type: "string", description: "UI language: it, en, es, de, fr (default it)" },
      },
      required: ["cards"],
    },
  },

  create_presentation: {
    name: "create_presentation",
    description:
      "Create a premium presentation deck (self-contained HTML, 16:9, keyboard navigation, speaker notes, PDF export). Call it with the design system and the slide content, then deliver the result: reproduce the returned HTML EXACTLY inside one <agentcloud_file id=\"deck-slug\" name=\"deck-slug.html\" type=\"html\" title=\"...\"> block at the end of your message, with 1-2 intro sentences before it. Never paste the HTML as visible text. Act as an art director: one message-title per slide, message-titles not labels, never empty filler slides.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Deck title (used as <title> and cover)" },
        subtitle: { type: "string", description: "Optional deck subtitle / one-line context" },
        author: { type: "string", description: "Optional author or team shown on the cover" },
        palette: {
          type: "string",
          description: `Visual direction. One of: ${Object.keys(PALETTES).join(", ")}. Pick the one that fits the topic and tone — never randomly.`,
        },
        lang: { type: "string", description: "UI language: it, en, es, de, fr (default it)" },
        slides: {
          type: "array",
          description:
            "2-30 slides. Each: {layout, title, subtitle?, body?, items?, columns?, chart?, callout?, value?, action?, attribution?, notes?, tone?}. Layouts and their fields: cover {title, subtitle?, author via deck}; section {title, subtitle?}; big-statement {title, subtitle?, body?}; big-number {value, title, subtitle?}; split {title, subtitle?, body?, items[0]={title,text}}; cards {title, subtitle?, items[2-4]={title,text}}; timeline {title, items[2-6]={title,text}}; comparison {title, columns[2]={heading, points[]}}; chart {title, chart[2-8]={label,value,highlight?}, callout?}; quote {title=quote, attribution?}; closing {title, subtitle?, body?, action={label,url?}}. Every slide except cover/section needs a MESSAGE-title (e.g. \"Sales grew 40%\", never a bare label like \"Results\"). notes = 2-4 speaker sentences, always fill them. tone: dark|light, omit to alternate automatically.",
          items: { type: "object" },
        },
      },
      required: ["title", "slides"],
    },
  },

  create_artifact: {
    name: "create_artifact",
    description:
      "Create a versioned artifact (document, code, diagram, table) shown in the side panel instead of the chat. Types: markdown, html, code, svg, mermaid, csv (spreadsheet), board (whiteboard the user can move and edit), text. Use it for substantial reusable content (>~15 lines, or anything the user will copy/edit/send). After the call, write 1-2 intro sentences and NOTHING else in your message: the panel shows the content, never repeat it in the chat bubble.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Stable kebab-case id (for later updates). Auto-derived from title if omitted." },
        type: { type: "string", description: "markdown | html | code | svg | mermaid | csv | board | text" },
        title: { type: "string", description: "Readable title shown on the artifact card and panel" },
        language: { type: "string", description: "For code: js, python, ts, ..." },
        content: {
          type: "string",
          description:
            'Full artifact content. For board: JSON {"items":[{"id","kind":"note|box|circle|text","text","color":"yellow|blue|green|pink|violet|gray","x","y","w","h"}],"links":[{"from","to","label"}]}, with positions in pixels that never overlap.',
        },
      },
      required: ["type", "title", "content"],
    },
  },

  update_artifact: {
    name: "update_artifact",
    description:
      "Apply small str_replace edits to the latest version of an artifact (creates a new version). Each old_str must match EXACTLY once in the current content, otherwise nothing is applied and you get an error telling you what to fix. For large changes use rewrite_artifact instead.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Artifact id from create_artifact" },
        edits: {
          type: "array",
          description: "Edits applied in order: [{old_str, new_str}]",
          items: { type: "object" },
        },
      },
      required: ["id", "edits"],
    },
  },

  rewrite_artifact: {
    name: "rewrite_artifact",
    description:
      "Replace the whole content of an artifact (creates a new version). Use for large changes; for small targeted fixes prefer update_artifact.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Artifact id from create_artifact" },
        content: { type: "string", description: "New full content" },
      },
      required: ["id", "content"],
    },
  },

  ...INTEGRATION_TOOL_DEFINITIONS,
};

import type { ToolContext } from "./tool-context";
import { parseWhiteboard } from "@/lib/whiteboard";
export type { ToolContext } from "./tool-context";

const BOARD_FORMAT_ERROR = 'Nothing saved: a board must be valid JSON {"items":[...],"links":[...]}.';

/**
 * Provider supportati dalla card di connessione inline (vedi InlineConnectCard).
 */
export const CONNECT_PROVIDERS = [
  "shopify",
  "gmail",
  "calendar",
  "sheets",
  "slack",
  "notion",
  "hubspot",
  "github",
  "clickup",
  "asana",
  "drive",
  "airtable",
  "trello",
  "woocommerce",
  "mailchimp",
  "outlook",
  "docs",
  "forms",
  "analytics",
  "whatsapp",
] as const;

/**
 * Normalizza il provider richiesto dal modello sul nome canonico della card di
 * connessione (es. "Google Sheets" → "sheets", "e-mail" → "gmail").
 * Restituisce null se il provider non è supportato: in quel caso né il tool né
 * la route devono emettere una card (l'URL di autorizzazione non esisterebbe).
 */
export function normalizeConnectProvider(raw: string | undefined): string | null {
  const key = String(raw ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (!key) return null;
  if (key.includes("shopify")) return "shopify";
  if (key.includes("gmail") || key === "email" || key === "mail" || key === "google" || key === "googlemail") return "gmail";
  if (key.includes("calendar") || key.includes("agenda")) return "calendar";
  if (key.includes("sheet") || key.includes("fogli")) return "sheets";
  // Va dopo sheets/calendar: "googledrive" contiene "drive" e nient'altro che
  // li confligga, ma l'ordine resta leggibile rispetto agli altri alias.
  if (key.includes("drive")) return "drive";
  if (key.includes("airtable")) return "airtable";
  if (key.includes("trello")) return "trello";
  if (key.includes("woocommerce")) return "woocommerce";
  if (key.includes("mailchimp")) return "mailchimp";
  // Va prima di "mail": "outlook" non c'entra con le email generiche.
  if (key.includes("outlook")) return "outlook";
  // "docs" dopo sheets (che contiene "sheet", non "docs") e prima del
  // catch-all: "google docs" → docs, non gmail/calendar.
  if (key.includes("docs")) return "docs";
  // "forms" senza conflitti: nessun altro provider contiene "forms".
  if (key.includes("forms")) return "forms";
  // "analytics" senza conflitti ("google ads" non contiene "analytics").
  if (key.includes("analytics") || key === "ga4") return "analytics";
  if (key.includes("whatsapp")) return "whatsapp";
  return (CONNECT_PROVIDERS as readonly string[]).includes(key) ? key : null;
}

async function getGoogleTokenForContext(context: ToolContext) {
  let token = await getValidGoogleAccessToken(context.userId).catch(() => null);
  if (!token && context.tenantId && context.tenantId !== context.userId) {
    token = await getValidGoogleAccessToken(context.tenantId).catch(() => null);
  }
  return token;
}

/**
 * Attore da usare per le LETTURE Google (list_emails / get_calendar_events):
 * l'utente che ha avviato l'agente se ha una connessione Google, altrimenti il
 * tenant (admin via codice) — esattamente come fanno gmail_send/gmail_trash.
 * Senza questo fallback un membro del team con la connessione del tenant poteva
 * inviare email ma non leggerle.
 */
async function googleActorId(context: ToolContext): Promise<string | null> {
  if (context.userId && context.userId !== "anonymous") {
    const token = await getValidGoogleAccessToken(context.userId).catch(() => null);
    if (token) return context.userId;
  }
  if (context.tenantId && context.tenantId !== context.userId) {
    const token = await getValidGoogleAccessToken(context.tenantId).catch(() => null);
    if (token) return context.tenantId;
  }
  return null;
}

/**
 * Risolve credenziali e calendario per i tool Google Calendar.
 *
 * Ordine di priorità:
 *   1. connessione OAuth dell'utente (google_connections) — con refresh
 *      automatico dell'access token scaduto;
 *   2. connessione OAuth del tenant (admin via codice);
 *   3. credenziali legacy (env GOOGLE_CALENDAR_ACCESS_TOKEN /
 *      GOOGLE_CALENDAR_CALENDAR_ID oppure store tenant) per i setup non OAuth.
 * Restituisce null quando non esiste alcuna credenziale utilizzabile.
 */
async function resolveCalendarAccess(
  context: ToolContext,
): Promise<{ accessToken: string; calendarId: string } | null> {
  const token = await getGoogleTokenForContext(context);
  if (token) {
    return { accessToken: token.accessToken, calendarId: "primary" };
  }

  let accessToken = process.env.GOOGLE_CALENDAR_ACCESS_TOKEN;
  let calendarId = process.env.GOOGLE_CALENDAR_CALENDAR_ID;
  if (context.tenantId) {
    const creds = getTenantCredentials(context.tenantId);
    if (creds?.google) {
      calendarId = creds.google.calendarId || calendarId;
      accessToken = creds.google.accessToken || accessToken;
    }
  }
  if (!accessToken || !calendarId) return null;
  return { accessToken, calendarId };
}

/**
 * Tenant di riferimento per la connessione Google Sheets di un run: l'utente
 * che ha avviato l'agente, con fallback sul tenant (admin via codice).
 */
function sheetsTenantId(context: ToolContext): string | null {
  if (context.userId && context.userId !== "anonymous") return context.userId;
  return context.tenantId ?? null;
}

/**
 * Le matrici di celle per Google Sheets arrivano dal modello come stringa JSON
 * (gli input dei tool sono tutte stringhe): qui vengono validate una volta sola.
 */
function parseSheetValues(
  raw: string | undefined,
): { ok: true; values: unknown } | { ok: false; error: string } {
  // Il modello a volte manda la lista vera invece del suo testo JSON.
  if (raw && typeof raw !== "string") raw = JSON.stringify(raw);
  if (!raw || !raw.trim()) return { ok: false, error: "values is required." };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ok: false, error: 'values must be a JSON array of rows, e.g. [["Nome","Email"]].' };
    }
    return { ok: true, values: parsed };
  } catch {
    return { ok: false, error: 'values must be valid JSON, e.g. [["Nome","Email"]].' };
  }
}

const MAX_LEAD_FIELD_LENGTH = 250;
const MAX_EVENT_TEXT_LENGTH = 500;

/** Oggetto con accenti o alfabeti non latini (RFC 2047): senza, arriva illeggibile. */
function encodeMailHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function sanitizeText(value: string, maxLength = 1000): string {
  return value
    .toString()
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Risolve le credenziali Shopify per un tenant (utente):
 *   1. la connessione OAuth criptata salvata in `shopify_connections`,
 *   2. le variabili d'ambiente legacy (SHOPIFY_SHOP_DOMAIN /
 *      SHOPIFY_ADMIN_ACCESS_TOKEN).
 * Restituisce null quando non c'è alcuna connessione disponibile.
 */
async function resolveShopifyCredentials(tenantId?: string): Promise<{
  shopDomain: string;
  accessToken: string;
} | null> {
  if (tenantId) {
    const conn = await getShopifyConnection(tenantId).catch(() => null);
    if (conn) return conn;
  }
  const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  if (shopDomain && accessToken) return { shopDomain, accessToken };
  return null;
}

/** Esegue una query/mutation GraphQL dell'Admin API di Shopify. */
async function shopifyGraphQL(
  shopDomain: string,
  accessToken: string,
  query: string,
  variables: Record<string, unknown> = {},
  opts?: { userId?: string },
): Promise<{
  ok: boolean;
  status?: number;
  revoked?: boolean;
  data?: unknown;
  errors?: unknown;
  statusText?: string;
  raw?: string;
}> {
  try {
    const res = await fetch(
      shopifyAdminGraphqlUrl(shopDomain),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": accessToken,
        },
        body: JSON.stringify({ query, variables }),
      },
    );
    if (!res.ok) {
      const unauthorized = res.status === 401;
      if (unauthorized && opts?.userId) {
        await revokeShopifyConnection(opts.userId, shopDomain).catch(() => {});
      }
      const text = await res.text();
      return {
        ok: false,
        status: res.status,
        revoked: unauthorized,
        statusText: `${res.status} ${res.statusText}`,
        raw: text,
      };
    }
    const json = await res.json();
    return { ok: true, data: json.data, errors: json.errors };
  } catch (e) {
    return { ok: false, statusText: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * Esegue una chiamata GraphQL Shopify per un tenant, risolvendo le credenziali
 * e gestendo la revoca del token: un 401 significa token disinstallato/scaduto,
 * quindi la connessione viene marcata come revocata e si restituisce un
 * messaggio amichevole orientato alla riconnessione.
 */
async function shopifyCall(
  userId: string | undefined,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data?: unknown; shopDomain?: string; error?: string }> {
  const creds = await resolveShopifyCredentials(userId);
  if (!creds) {
    return {
      error:
        "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth) o imposta SHOPIFY_SHOP_DOMAIN e SHOPIFY_ADMIN_ACCESS_TOKEN nell'ambiente.",
    };
  }
  const result = await shopifyGraphQL(
    creds.shopDomain,
    creds.accessToken,
    query,
    variables,
    { userId },
  );
  if (result.status === 401) {
    if (userId) {
      await revokeShopifyConnection(userId, creds.shopDomain).catch(() => {});
    }
    return {
      error:
        "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.",
    };
  }
  if (!result.ok) return { error: `Shopify API error: ${result.statusText}` };
  if (result.errors) {
    return { error: `Shopify GraphQL error: ${JSON.stringify(result.errors)}` };
  }
  return { data: result.data, shopDomain: creds.shopDomain };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidIsoDate(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

function isValidHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Esegue uno strumento. Un guasto interno torna al modello come testo: se
 * risalisse, chiuderebbe l'intera risposta dell'agente con un errore generico.
 */
export async function executeTool(
  name: string,
  input: Record<string, string>,
  context: ToolContext,
): Promise<string> {
  try {
    return await runTool(name, input ?? {}, context);
  } catch (error) {
    console.error(`Tool failed (${name}):`, error);
    return `${name} failed because of an internal error. Check the parameters against the tool schema and retry once; if it fails again, tell the user it could not be completed.`;
  }
}

async function runTool(
  name: string,
  input: Record<string, string>,
  context: ToolContext,
): Promise<string> {
  try {
    logAudit("tool_invocation", {
      tool: name,
      userId: context.userId,
      tenantId: context.tenantId || null,
      inputKeys: Object.keys(input),
    });
  } catch {}

  // ---------------------------------------------------------------------------
  // Guardia di sicurezza: rilevamento prompt injection
  //
  // Prima di eseguire qualsiasi tool, serializzaiamo l'intero input in JSON
  // e lo analizziamo con il rilevatore euristico. Se viene trovato un pattern
  // sospetto, blocchiamo l'esecuzione e registriamo l'evento nell'audit log.
  // In caso di errore interno nella detection, lasciamo passare (fail open).
  // ---------------------------------------------------------------------------
  try {
    const { detectPromptInjection } = await import("@/lib/security");
    const injectionCheck = detectPromptInjection(JSON.stringify(input));
    if (injectionCheck.detected) {
      // Registra il tentativo di injection nell'audit log per tracciabilità
      logAudit("prompt_injection_attempt", {
        tool: name,
        userId: context.userId,
        tenantId: context.tenantId || null,
        reason: injectionCheck.reason || "unknown",
      });
      return "Input non valido: rilevato contenuto potenzialmente non sicuro. Riformula la richiesta.";
    }
  } catch {
    // Fail open: se la detection fallisce, non blocchiamo il tool
  }

  // Integrazioni generiche (GitHub/ClickUp/Asana): delegate al modulo dedicato,
  // che usa il token del tenant salvato in tenant_integrations.
  if (isIntegrationTool(name)) {
    return executeIntegrationTool(name, input, context);
  }

  // Tool MCP (server esterni): il nome è namespaced `mcp__<server>__<tool>`.
  // Il modulo MCP gestisce connessione, token, rate limit e il confezionamento
  // del risultato come dato non fidato.
  if (name.startsWith("mcp__")) {
    const { executeMcpTool } = await import("@/lib/mcp/tools");
    return executeMcpTool(name, input as Record<string, unknown>, {
      userId: context.userId,
      tenantId: context.tenantId,
      ephemeral: context.ephemeral === true,
    });
  }

  switch (name) {
    case "web_search": {
      logAudit("tool_exec_start", { tool: "web_search" });
      try {
        const query = input.query || "";
        if (!query.trim()) {
          return "web_search requires a non-empty query.";
        }
        const maxResults = input.max_results ? Number(input.max_results) : 5;
        const searchDepth =
          input.search_depth === "advanced" ? "advanced" : "basic";

        const response = await executeWebSearch({
          query,
          maxResults,
          searchDepth,
          includeAnswer: true,
        });

        return formatWebSearchResults(response);
      } catch (e) {
        logAudit("tool_exec_error", {
          tool: "web_search",
          error: e instanceof Error ? e.message : String(e),
        });
        return `Search error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "scrape_page": {
      // Lettura protetta: host privati bloccati, timeout, tetto di peso e
      // User-Agent da browser (vedi lib/tools/web-fetch.ts).
      const result = await fetchPage(String(input.url ?? ""));
      return formatPageForModel(result);
    }

    case "read_file": {
      const content = context.files?.[input.filename];
      if (!content)
        return `File "${input.filename}" not found. Available files: ${Object.keys(context.files || {}).join(", ") || "none"}`;
      return content;
    }

    case "write_file": {
      return JSON.stringify({
        type: "file_created",
        filename: input.filename,
        content: input.content,
        downloadable: true,
      });
    }

    case "quiz_create": {
      // L'input arriva come JSON dal modello: array nativo o stringa JSON.
      let questions: unknown = (input as unknown as Record<string, unknown>).questions;
      if (typeof questions === "string" && questions.trim()) {
        try {
          questions = JSON.parse(questions);
        } catch {
          return "quiz_create requires questions as [{question, options, answer, explanation?}].";
        }
      }
      const title = typeof input.title === "string" ? input.title : "";
      const lang = typeof input.lang === "string" ? input.lang : "it";
      const r = buildQuizHtml({ title, questions, lang });
      if (!r.ok) return r.error;
      return r.html;
    }

    case "flashcards_create": {
      let cards: unknown = (input as unknown as Record<string, unknown>).cards;
      if (typeof cards === "string" && cards.trim()) {
        try {
          cards = JSON.parse(cards);
        } catch {
          return "flashcards_create requires cards as [{front, back}].";
        }
      }
      const title = typeof input.title === "string" ? input.title : "";
      const lang = typeof input.lang === "string" ? input.lang : "it";
      const r = buildFlashcardsHtml({ title, cards, lang });
      if (!r.ok) return r.error;
      return r.html;
    }

    case "create_presentation": {
      // L'input arriva come JSON dal modello: slides è array nativo o stringa.
      const raw = (input as unknown as Record<string, unknown>).slides;
      let slides: unknown = raw;
      if (typeof slides === "string" && slides.trim()) {
        try {
          slides = JSON.parse(slides);
        } catch {
          return "create_presentation requires slides as an array of slide objects.";
        }
      }
      // Il builder valida layout, palette e contrasto, e restituisce errori
      // leggibili: un deck rotto non viene mai consegnato come finito.
      const r = buildPresentationHtml({
        title: input.title,
        subtitle: input.subtitle,
        author: input.author,
        palette: input.palette,
        lang: input.lang,
        slides,
      });
      if (!r.ok) return r.error;
      try {
        logAudit("tool_exec_success", {
          tool: "create_presentation",
          slideCount: r.slideCount,
          palette: r.palette,
        });
      } catch {}
      return r.html;
    }

    case "create_artifact": {
      const type = String(input.type ?? "").trim().toLowerCase();
      if (!isValidArtifactType(type)) {
        return "create_artifact: type must be one of markdown, html, code, svg, mermaid, csv, board, text.";
      }
      const artifactType = type as ArtifactType;
      const title = (input.title ?? "").trim();
      if (!title) return "create_artifact requires title.";
      const content = input.content ?? "";
      if (!content.trim()) return "create_artifact requires non-empty content.";
      if (byteLength(content) > ARTIFACT_MAX_BYTES) {
        return "create_artifact: content exceeds 2 MB. Split it or shorten it.";
      }
      if (artifactType === "board" && !parseWhiteboard(content)) return BOARD_FORMAT_ERROR;
      const id = normalizeArtifactId(input.id && String(input.id).trim() ? input.id : title);
      return JSON.stringify({
        type: "file_created",
        filename: defaultFileName(id, artifactType),
        content,
        downloadable: true,
        artifact: {
          id,
          fileType: artifactType,
          title: title.slice(0, 200),
          ...(input.language ? { language: String(input.language).slice(0, 40) } : {}),
        },
      });
    }

    case "update_artifact":
    case "rewrite_artifact": {
      const id = normalizeArtifactId(input.id);
      // Il contenuto corrente arriva dal contesto file che il client invia con
      // la run (chiave slug oppure nome file). Senza, non c'è nulla da modificare.
      const files = context.files ?? {};
      const key = Object.keys(files).find(
        (k) => k === id || k.toLowerCase() === String(input.id ?? "").toLowerCase(),
      );
      if (!key) {
        return `${name}: no artifact "${String(input.id ?? "").slice(0, 60)}" in this conversation. Create it first with create_artifact.`;
      }
      const current = files[key] ?? "";
      // Il client manda lo stesso contenuto due volte, per slug e per nome: il
      // nome dice il tipo, e senza un HTML o una tabella diventerebbero markdown.
      const filename = key.includes(".") ? key : (Object.keys(files).find((k) => k.includes(".") && files[k] === current) ?? `${id}.md`);
      const isBoard = filename.endsWith(".board.json");
      if (name === "rewrite_artifact") {
        const content = input.content ?? "";
        if (!content.trim()) return "rewrite_artifact requires non-empty content.";
        if (byteLength(content) > ARTIFACT_MAX_BYTES) {
          return "rewrite_artifact: content exceeds 2 MB.";
        }
        if (isBoard && !parseWhiteboard(content)) return BOARD_FORMAT_ERROR;
        return JSON.stringify({
          type: "file_created",
          filename,
          content,
          downloadable: true,
          artifact: { id, rewrite: true },
        });
      }
      let edits: unknown = (input as unknown as Record<string, unknown>).edits;
      if (typeof edits === "string" && edits.trim()) {
        try {
          edits = JSON.parse(edits);
        } catch {
          return "update_artifact requires edits as [{old_str, new_str}].";
        }
      }
      if (!Array.isArray(edits) || edits.length === 0) {
        return "update_artifact requires a non-empty edits array.";
      }
      const cleanEdits: StrEdit[] = edits.slice(0, 20).map((e) => {
        const o = (e ?? {}) as Record<string, unknown>;
        return { old_str: String(o.old_str ?? ""), new_str: String(o.new_str ?? "") };
      });
      const r = applyStrEdits(current, cleanEdits);
      if (!r.ok) return r.error;
      if (isBoard && !parseWhiteboard(r.content)) return BOARD_FORMAT_ERROR;
      return JSON.stringify({
        type: "file_created",
        filename,
        content: r.content,
        downloadable: true,
        artifact: { id, editsApplied: r.applied },
      });
    }

    case "run_python": {
      const rawCode = (input.code || "").toString();
      if (!rawCode.trim()) return "run_python requires non-empty code.";
      if (rawCode.length > 12000) return "run_python: code too long (max 12000 chars).";
      const tryPythonSpawn = async (cmd: string): Promise<string | null> => {
        try {
          const { spawn } = await import("node:child_process");
          return await new Promise((resolve) => {
            let settled = false;
            const child = spawn(cmd, ["-c", rawCode], { timeout: 9000, windowsHide: true });
            let out = "";
            let err = "";
            const timer = setTimeout(() => { if (!settled) { settled = true; try { child.kill("SIGKILL"); } catch {} resolve(null); } }, 8500);
            child.stdout?.on("data", (d) => { out += d.toString(); if (out.length > 12000) out = out.slice(0, 12000); });
            child.stderr?.on("data", (d) => { err += d.toString(); if (err.length > 4000) err = err.slice(0, 4000); });
            child.on("error", () => { if (!settled) { settled = true; if (timer) clearTimeout(timer); resolve(null); } });
            child.on("close", (code) => {
              if (settled) return;
              settled = true;
              if (timer) clearTimeout(timer);
              const combined = (out + (err ? (out ? "\n" : "") + "[stderr]\n" + err : "")).trim();
              if (combined) resolve(combined.slice(0, 12000));
              else if (code === 0) resolve("Esecuzione completata (nessun output su stdout).");
              else resolve(null);
            });
          });
        } catch { return null; }
      };
      let pyOut: string | null = null;
      try { pyOut = await tryPythonSpawn("python3"); } catch {}
      if (pyOut === null) { try { pyOut = await tryPythonSpawn("python"); } catch {} }
      if (pyOut !== null) {
        try { logAudit("tool_exec_success", { tool: "run_python", provider: "python" }); } catch {}
        const truncated = (pyOut as string).length > 8000 ? (pyOut as string).slice(0, 8000) + "\n...(output troncato a 8000 caratteri)" : (pyOut as string);
        return "Python output:\n" + (truncated as string);
      }
      try {
        const { runInNewContext } = await import("node:vm");
        const logs: string[] = [];
        const sandbox: Record<string, unknown> = { console: { log: (...args: unknown[]) => logs.push(args.map((a) => typeof a === "string" ? a : JSON.stringify(a)).join(" ")), error: (...args: unknown[]) => logs.push("[error] " + args.map(String).join(" ")), warn: (...args: unknown[]) => logs.push("[warn] " + args.map(String).join(" ")) }, Math, JSON, Date, Array, Object, String, Number, Boolean, RegExp, sum: (arr: number[]) => (Array.isArray(arr) ? (arr as number[]).reduce((a: number, b: number) => a + Number(b), 0) : 0), avg: (arr: number[]) => (Array.isArray(arr) && (arr as number[]).length ? (arr as number[]).reduce((a: number, b: number) => a + Number(b), 0) / (arr as number[]).length : 0) };
        const looksPython = /(^|\n)\s*(import\s+(pandas|numpy|matplotlib)|from\s+\w+\s+import|def\s+\w+\s*\(|print\s*\(|if\s+__name__)/m.test(rawCode);
        if (looksPython) { return "Python runtime non disponibile su questo host (python3/python non trovato). Il tuo codice \u00e8 Python puro e richiede un runtime Python.\n\nAzioni concrete:\n- In locale: installa Python 3 e riprova (il tool user\u00e0 automaticamente python3 -c).\n- In produzione (Vercel/serverless): aggiungi un servizio sandbox Python (es. container dedicato, Pipedream, o Pyodide lato client) oppure riscrivi il calcolo in JavaScript \u2014 posso eseguirlo subito via VM JS.\n\nCodice ricevuto (primi 800 char):\n\u0060\u0060\u0060python\n" + rawCode.slice(0, 800) + "\n\u0060\u0060\u0060"; }
        let vmResult = undefined;
        try { vmResult = runInNewContext("let __result;\n" + rawCode + "\n__result", sandbox, { timeout: 3000 }); } catch (vmErr) { try { vmResult = runInNewContext(rawCode, sandbox, { timeout: 3000 }); } catch { throw vmErr; } }
        const outParts = [];
        if (logs.length) outParts.push(logs.join("\n"));
        if (vmResult !== undefined && vmResult !== null && String(vmResult).trim() !== "undefined" && String(vmResult).trim() !== "") { const asStr = typeof vmResult === "string" ? vmResult : JSON.stringify(vmResult, null, 2); if (asStr && !logs.join("\n").includes(asStr.slice(0, 200))) outParts.push(String(asStr)); }
        if (outParts.length === 0) return "Esecuzione JS completata (nessun output). Il codice \u00e8 stato eseguito nella sandbox JS (fallback perch\u00e9 Python non disponibile).";
        try { logAudit("tool_exec_success", { tool: "run_python", provider: "js_vm_fallback" }); } catch {}
        return "JS sandbox output (fallback \u2014 Python non disponibile, eseguito come JavaScript):\n" + outParts.join("\n").slice(0, 8000);
      } catch (vmErr) {
        const msg = vmErr instanceof Error ? vmErr.message : String(vmErr);
        return "Python runtime non disponibile e fallback JS fallito: " + msg.slice(0, 600) + "\n\nPer abilitare Python in produzione, aggiungi un runtime Python al deploy (Docker/VM) e imposta il binario come python3. In alternativa riscrivi la logica in JavaScript.\nCodice (primi 600 char):\n\u0060\u0060\u0060\n" + rawCode.slice(0, 600) + "\n\u0060\u0060\u0060";
      }
    }

    case "shopify_search_products": {
      const query = input.query;
      const limit = Math.min(20, Math.max(1, Number(input.limit) || 5));
      const graphql = `
        query searchProducts($query: String!, $first: Int!) {
          products(first: $first, query: $query) {
            edges {
              node {
                title
                handle
                onlineStoreUrl
                priceRangeV2 { minVariantPrice { amount currencyCode } }
                variants(first: 1) {
                  edges { node { id availableForSale } }
                }
              }
            }
          }
        }
      `;

      try {
        const call = await shopifyCall(context.tenantId, graphql, { query, first: limit });
        if (call.error) return call.error;

        const shopDomain = call.shopDomain!;
        const productEdges = (call.data as {
          products?: {
            edges?: Array<{
              node?: {
                title?: string;
                handle?: string;
                onlineStoreUrl?: string;
                priceRangeV2?: { minVariantPrice?: { amount?: string; currencyCode?: string } };
                variants?: { edges?: Array<{ node?: { id?: string; availableForSale?: boolean } }> };
              };
            }>;
          };
        } | undefined)?.products?.edges || [];
        if (!productEdges.length) {
          return "Nessun prodotto trovato.";
        }

        const results = productEdges.map((edge: {
          node?: {
            title?: string;
            handle?: string;
            onlineStoreUrl?: string;
            priceRangeV2?: {
              minVariantPrice?: { amount?: string; currencyCode?: string };
            };
            variants?: {
              edges?: Array<{
                node?: { id?: string; availableForSale?: boolean };
              }>;
            };
          };
        }) => {
          const node = edge.node;
          const variant = node?.variants?.edges?.[0]?.node;
          const amount = node?.priceRangeV2?.minVariantPrice?.amount ?? "N/A";
          const currency =
            node?.priceRangeV2?.minVariantPrice?.currencyCode ?? "";
          const available = variant?.availableForSale
            ? "available"
            : "unavailable";
          const cartUrl = variant?.id
            ? `https://${shopDomain}/cart/${variant.id.replace(/.*\/(\d+)$/, "$1")}:1`
            : "";

          return [
            `Title: ${node?.title ?? "N/A"}`,
            `Handle: ${node?.handle ?? "N/A"}`,
            `URL: ${node?.onlineStoreUrl ?? "N/A"}`,
            `Price: ${amount} ${currency}`,
            `Availability: ${available}`,
            cartUrl ? `Cart link: ${cartUrl}` : "Cart link: none",
          ].join("\n");
        });

        return results.join("\n\n");
      } catch (e) {
        return `Shopify product search network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "shopify_get_order_status": {
      const orderNumber = String(input.order_number ?? "").trim();
      const email = input.email?.trim() || "";
      if (!orderNumber || !email) {
        return "Order status requires both order_number and email.";
      }
      if (!isValidEmail(email)) {
        return `Invalid email address: ${email}`;
      }

      const normalized = orderNumber.startsWith("#")
        ? orderNumber
        : `#${orderNumber}`;
      const searchQuery = `name:${normalized} AND email:${email}`;
      const graphql = `
        query getOrder($query: String!) {
          orders(first: 1, query: $query) {
            edges {
              node {
                name
                displayFinancialStatus
                displayFulfillmentStatus
                statusPageUrl
                fulfillments {
                  trackingInfo { number url company }
                }
              }
            }
          }
        }
      `;

      try {
        const creds = await resolveShopifyCredentials(context.tenantId);
        if (!creds) {
          return "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth) o imposta SHOPIFY_SHOP_DOMAIN e SHOPIFY_ADMIN_ACCESS_TOKEN nell'ambiente.";
        }
        const result = await shopifyGraphQL(
          creds.shopDomain,
          creds.accessToken,
          graphql,
          { query: searchQuery },
          { userId: context.tenantId },
        );
        if (result.status === 401) {
          return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
        }
        if (!result.ok) return `Shopify order status failed: ${result.statusText}`;
        if (result.errors) return `Shopify order status error: ${JSON.stringify(result.errors)}`;

        type OrderNode = {
          name?: string;
          displayFinancialStatus?: string;
          displayFulfillmentStatus?: string;
          statusPageUrl?: string;
          fulfillments?: Array<{ trackingInfo?: Array<{ number?: string; url?: string; company?: string }> }>;
        };
        const edge = (result.data as { orders?: { edges?: Array<{ node?: OrderNode }> } } | undefined)?.orders?.edges?.[0];
        if (!edge) {
          return `Nessun ordine trovato per ${normalized} e ${email}.`;
        }

        const node = edge.node;
        const fulfillment = node?.fulfillments?.[0];
        const tracking = fulfillment?.trackingInfo?.[0];

        return [
          `Order: ${node?.name ?? normalized}`,
          `Financial status: ${node?.displayFinancialStatus ?? "N/A"}`,
          `Fulfillment status: ${node?.displayFulfillmentStatus ?? "N/A"}`,
          tracking
            ? `Tracking: ${tracking.company} ${tracking.number}`
            : "Tracking: none",
          tracking?.url
            ? `Tracking URL: ${tracking.url}`
            : "Tracking URL: none",
          node?.statusPageUrl
            ? `Status page: ${node.statusPageUrl}`
            : "Status page: none",
        ].join("\n");
      } catch (e) {
        return `Shopify order status network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "shopify_list_orders": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth).";
      }
      const status = ["unfulfilled", "fulfilled", "any"].includes(String(input.status))
        ? String(input.status)
        : "unfulfilled";
      const limit = Math.min(Math.max(Number(input.limit) || 20, 1), 50);
      const olderThan = Math.max(Number(input.older_than_days) || 0, 0);
      const filters = ["status:open"];
      if (status !== "any") filters.push(`fulfillment_status:${status}`);
      if (olderThan > 0) {
        const before = new Date(Date.now() - olderThan * 86400000).toISOString();
        filters.push(`created_at:<=${before}`);
      }
      const graphql = `
        query listOrders($first: Int!, $query: String!) {
          orders(first: $first, query: $query, sortKey: CREATED_AT, reverse: true) {
            edges {
              node {
                name
                createdAt
                email
                displayFinancialStatus
                displayFulfillmentStatus
                fulfillments { trackingInfo { number url company } }
              }
            }
          }
        }
      `;
      try {
        const result = await shopifyGraphQL(
          creds.shopDomain,
          creds.accessToken,
          graphql,
          { first: limit, query: filters.join(" AND ") },
          { userId: context.tenantId },
        );
        if (result.status === 401) {
          return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
        }
        if (!result.ok) return `Shopify list orders failed: ${result.statusText}`;
        if (result.errors) return `Shopify list orders error: ${JSON.stringify(result.errors)}`;
        type ListedOrder = {
          name?: string;
          createdAt?: string;
          email?: string | null;
          displayFinancialStatus?: string;
          displayFulfillmentStatus?: string;
          fulfillments?: Array<{ trackingInfo?: Array<{ number?: string; url?: string; company?: string }> }>;
        };
        const edges =
          (result.data as { orders?: { edges?: Array<{ node?: ListedOrder }> } } | undefined)?.orders?.edges ?? [];
        if (edges.length === 0) return "No orders match these filters.";
        const lines = edges.map(({ node }) => {
          const age = node?.createdAt
            ? Math.floor((Date.now() - new Date(node.createdAt).getTime()) / 86400000)
            : null;
          const tracking = node?.fulfillments?.flatMap((f) => f.trackingInfo ?? [])[0];
          return [
            `${node?.name ?? "?"}`,
            age !== null ? `${age}d ago` : "",
            node?.email ?? "",
            `paid: ${node?.displayFinancialStatus ?? "N/A"}`,
            `fulfillment: ${node?.displayFulfillmentStatus ?? "N/A"}`,
            tracking
              ? `tracking: ${tracking.company ?? ""} ${tracking.number ?? ""} ${tracking.url ?? ""}`.trim()
              : "tracking: none",
          ]
            .filter(Boolean)
            .join(" · ");
        });
        return `Orders (${status}${olderThan ? `, at least ${olderThan} days old` : ""}):\n${lines.join("\n")}`;
      } catch (e) {
        return `Shopify list orders network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "shopify_list_abandoned_checkouts": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth).";
      }
      const lookbackDays = Number(input.lookback_days) || RECOVERY_DEFAULTS.lookbackDays;
      const minAgeHours =
        input.min_age_hours !== undefined && input.min_age_hours !== ""
          ? Number(input.min_age_hours)
          : RECOVERY_DEFAULTS.minAgeHours;
      const fetched = await fetchAbandonedCheckouts(creds, { lookbackDays, minAgeHours });
      if (!fetched.ok) {
        if (fetched.status === 401) {
          return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
        }
        if (fetched.status === 403) {
          return "Shopify ha negato l'accesso ai checkout abbandonati: riconnetti lo store per concedere i permessi sugli ordini.";
        }
        return `Shopify abandoned checkouts failed: ${fetched.error}`;
      }
      if (fetched.checkouts.length === 0) return "No abandoned checkouts in this period.";
      const contacted = context.tenantId
        ? await contactedCheckoutIds(context.tenantId, creds.shopDomain)
        : new Set<string>();
      let eligible = 0;
      const lines = fetched.checkouts.map((c) => {
        const already = contacted.has(c.id);
        const ok = isContactable(c) && !already;
        if (ok) eligible++;
        const status = already
          ? "already contacted"
          : !c.acceptsMarketing
            ? "no marketing consent (do not email)"
            : !c.email
              ? "no email"
              : "can be contacted";
        const items = c.items.map((i) => `${i.quantity}× ${i.title}`).join(", ");
        return `id ${c.id} · ${c.firstName ?? "—"} · ${c.total} ${c.currency} · ${c.createdAt.slice(0, 16).replace("T", " ")} · ${items} · ${status}`;
      });
      return `Abandoned checkouts (last ${lookbackDays} days, at least ${minAgeHours}h old): ${fetched.checkouts.length}, ${eligible} can be contacted.\n${lines.join("\n")}`;
    }

    case "cart_recovery_send": {
      if (!context.tenantId) return "cart_recovery_send requires a logged-in workspace.";
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth).";
      }
      const rawIds: unknown = (input as Record<string, unknown>).checkout_ids;
      const checkoutIds = (Array.isArray(rawIds) ? rawIds : String(rawIds ?? "").split(","))
        .map((v) => String(v).trim())
        .filter(Boolean);
      if (checkoutIds.length === 0) return "cart_recovery_send requires checkout_ids (from shopify_list_abandoned_checkouts).";
      const subject = sanitizeText(input.subject || "", 300);
      const message = (input.message || "").toString().slice(0, 5000);
      if (!subject) return "cart_recovery_send requires a subject.";
      if (!message) return "cart_recovery_send requires a message.";
      const tokenData = await getGoogleTokenForContext(context);
      if (!tokenData) return "No Google account connected. Connect Gmail from the dashboard, then retry.";
      const discountRaw = (input as Record<string, unknown>).discount_percent;
      const expiresRaw = (input as Record<string, unknown>).expires_days;
      const result = await sendRecoveryBatch({
        tenantId: context.tenantId,
        creds,
        gmailAccessToken: tokenData.accessToken,
        input: {
          checkoutIds,
          discountPercent:
            discountRaw === undefined || discountRaw === "" ? RECOVERY_DEFAULTS.discountPercent : Number(discountRaw) || 0,
          expiresDays: Number(expiresRaw) || RECOVERY_DEFAULTS.expiresDays,
          subject,
          message,
        },
      });
      if ("error" in result) return result.error;
      const parts = [`Recovery emails sent: ${result.sent.length}.`];
      if (result.sent.length) {
        parts.push(result.sent.map((s) => `- ${s.email}${s.code ? ` (code ${s.code})` : ""}`).join("\n"));
      }
      if (result.skipped.length) {
        parts.push(`Skipped ${result.skipped.length}:\n${result.skipped.map((s) => `- ${s.id}: ${s.reason}`).join("\n")}`);
      }
      if (result.failed.length) {
        parts.push(`Failed ${result.failed.length}:\n${result.failed.map((f) => `- ${f.id}: ${f.error}`).join("\n")}`);
      }
      if (checkoutIds.length > RECOVERY_DEFAULTS.maxBatch) {
        parts.push(`Only the first ${RECOVERY_DEFAULTS.maxBatch} checkouts were processed; send the rest in another batch.`);
      }
      return parts.join("\n");
    }

    case "whatsapp_send_message": {
      if (!metaMessagingEnabled()) return "WhatsApp is not available yet on AgentCloud.";
      if (!context.tenantId) return "whatsapp_send_message requires a logged-in workspace.";
      const to = normalizeWhatsAppNumber(String(input.to || ""));
      const text = String(input.text || "").slice(0, 4096).trim();
      if (!to) return "whatsapp_send_message requires a valid phone number with country code.";
      if (!text) return "whatsapp_send_message requires text.";
      const conn = await resolveIntegrationToken(context.tenantId, "whatsapp_business");
      if (!conn.ok) return conn.error;
      const phoneNumberId = String(conn.token.metadata.phone_number_id || conn.token.account || "");
      if (!phoneNumberId) return "WhatsApp Business is connected without a phone number. Ask the user to reconnect it.";
      const sent = await whatsappSendText(conn.token.accessToken, phoneNumberId, to, text);
      if (!sent.ok) {
        // 131047: fuori dalla finestra di 24 ore, serve un template approvato.
        return /131047|24 hours|re-engagement/i.test(sent.error)
          ? "WhatsApp not sent: the customer last wrote more than 24 hours ago, and Meta only allows approved templates outside that window."
          : `WhatsApp send failed: ${sent.error}`;
      }
      return `WhatsApp message sent to +${to}.`;
    }

    case "instagram_list_comments": {
      if (!metaMessagingEnabled()) return "Instagram is not available yet on AgentCloud.";
      if (!context.tenantId) return "instagram_list_comments requires a logged-in workspace.";
      const conn = await resolveIntegrationToken(context.tenantId, "meta_instagram");
      if (!conn.ok) return conn.error;
      const igUserId = String(conn.token.metadata.ig_user_id || conn.token.account || "");
      if (!igUserId) return "Instagram is connected without a professional account. Ask the user to reconnect it.";
      const res = await instagramRecentComments(conn.token.accessToken, igUserId, Number(input.posts) || 5);
      if (!res.ok) return `Instagram comments failed: ${res.error}`;
      if (res.data.length === 0) return "No comments on the recent posts.";
      return res.data
        .map((c) => `id ${c.id} · @${c.username ?? "?"} · ${c.timestamp.slice(0, 16).replace("T", " ")} · ${sanitizeText(c.text, 300)}`)
        .join("\n");
    }

    case "instagram_reply_comment": {
      if (!metaMessagingEnabled()) return "Instagram is not available yet on AgentCloud.";
      if (!context.tenantId) return "instagram_reply_comment requires a logged-in workspace.";
      const commentId = sanitizeText(input.comment_id || "", 100);
      const message = String(input.message || "").slice(0, 2000).trim();
      if (!commentId || !message) return "instagram_reply_comment requires comment_id and message.";
      const conn = await resolveIntegrationToken(context.tenantId, "meta_instagram");
      if (!conn.ok) return conn.error;
      const res = await instagramReplyComment(conn.token.accessToken, commentId, message);
      if (!res.ok) return `Instagram reply failed: ${res.error}`;
      return `Instagram reply posted (id: ${res.data.id ?? "unknown"}).`;
    }

    case "shopify_build_cart_url": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify non configurato. Collega il tuo store dal pannello 'Connetti Shopify' (OAuth) o imposta SHOPIFY_SHOP_DOMAIN nell'ambiente.";
      }
      const shopDomain = creds.shopDomain;
      const variantId = input.variant_id || "";
      const quantity = Number(input.quantity) || 1;
      const match = variantId.match(/ProductVariant\/(\d+)/);
      if (!match) {
        return `Invalid variant_id: ${variantId}`;
      }
      return `https://${shopDomain}/cart/${match[1]}:${quantity}`;
    }

    case "shopify_setup_store": {
      // La connessione è gestita in modo sicuro dal pannello OAuth nella UI
      // chat (vedi SHOPIFY_AGENT_SLUG + /api/shopify/install). Non accettiamo
      // di proposito un Admin API token grezzo in chat: esporrebbe il segreto
      // nella cronologia della conversazione e aggirerebbe lo store criptato.
      return "La connessione allo store avviene in modo sicuro dal pannello 'Connetti Shopify' nella chat (OAuth), non inserendo un token manualmente. Apri il pannello e autorizza il tuo store *.myshopify.com, poi riprova.";
    }

    case "shopify_create_store": {
      const shopNameRaw = sanitizeText(input.shop_name || "", 100);
      if (!shopNameRaw) return "Per creare lo store serve un nome (shop_name). Es: 'Acme Studio'.";
      const slug = shopNameRaw
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 30) || "mio-store";
      const shopDomain = `${slug}.myshopify.com`;
      const email = sanitizeText(input.email || "", 100);
      const country = sanitizeText(input.country || "", 10);
      const businessType = sanitizeText(input.business_type || "", 100);

      // Se un negozio è già collegato, non crearne uno nuovo — gestisci l'esistente
      const existing = await resolveShopifyCredentials(context.tenantId).catch(() => null);
      if (existing) {
        return [
          `Hai già uno store collegato: ${existing.shopDomain}.`,
          `Se vuoi crearne uno nuovo, disconnetti prima quello attuale o dimmi un altro nome.`,
          `Vuoi che gestisca ${existing.shopDomain} invece? Posso creare prodotti, sconti e analizzare le vendite.`,
        ].join("\n");
      }

      // Prova la Partners API se configurata (SHOPIFY_PARTNER_TOKEN + SHOPIFY_PARTNER_ORG_ID)
      const partnerToken = process.env.SHOPIFY_PARTNER_TOKEN;
      const partnerOrg = process.env.SHOPIFY_PARTNER_ORG_ID;
      if (partnerToken && partnerOrg) {
        try {
          // Partner API documentata (org id nel path + X-Shopify-Access-Token).
          // Nota: `developmentStoreCreate` non compare fra i permessi dichiarati
          // dei client Partner API (financials/apps/themes/jobs), quindi è
          // possibile che il Partner API pubblico risponda con un errore di
          // schema: in quel caso si logga e si prosegue col flusso guidato.
          const res = await fetch(shopifyPartnerGraphqlUrl(partnerOrg), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Shopify-Access-Token": partnerToken,
            },
            body: JSON.stringify({
              query: `mutation devStoreCreate($input: DevelopmentStoreInput!){ developmentStoreCreate(input:$input){ developmentStore{ shopDomain } userErrors{ field message } } }`,
              variables: {
                input: {
                  organizationId: partnerOrg,
                  shopDomain: slug,
                  shopName: shopNameRaw,
                  email: email || undefined,
                },
              },
            }),
          });
          const json = (await res.json().catch(() => null)) as {
            data?: { developmentStoreCreate?: { developmentStore?: { shopDomain?: string }; userErrors?: Array<{ message?: string }> } };
            errors?: unknown;
          } | null;
          const userErrors = json?.data?.developmentStoreCreate?.userErrors;
          if (userErrors?.length || json?.errors) {
            console.warn(
              "Shopify Partner API: developmentStoreCreate non disponibile",
              userErrors ?? json?.errors,
            );
          }
          const created = json?.data?.developmentStoreCreate?.developmentStore?.shopDomain;
          if (created) {
            return [
              `Store di sviluppo creato!`,
              `Dominio: ${created}`,
              `Nome: ${shopNameRaw}`,
              email ? `Email proprietario: ${email}` : null,
              ``,
              `Prossimi passi:`,
              `1. Apri https://${created}/admin e completa la configurazione iniziale`,
              `2. Torna qui e clicca "Collega store esistente" con ${created} per autorizzare l'agente via OAuth`,
              `3. Da lì posso creare i tuoi primi prodotti e sconti direttamente su Shopify.`,
            ]
              .filter(Boolean)
              .join("\n");
          }
        } catch {
          // ripiega sul flusso guidato
        }
      }

      // Flusso di creazione guidato (senza Partners API o in caso di errore) —
      // agisce direttamente tramite la registrazione ufficiale
      const signupUrl = new URL("https://www.shopify.com/free-trial");
      signupUrl.searchParams.set("store_name", slug);
      if (email && isValidEmail(email)) signupUrl.searchParams.set("email", email);

      return [
        `Perfetto — creo il tuo store "${shopNameRaw}"!`,
        ``,
        `Dominio suggerito: ${shopDomain}`,
        country ? `Paese: ${country}` : null,
        businessType ? `Settore: ${businessType}` : null,
        ``,
        `Agisco direttamente su Shopify per te:`,
        `1. Apri il link ufficiale per creare lo store: ${signupUrl.toString()}`,
        `2. Completa la registrazione (30s, nome, email, password) — Shopify ti assegnerà ${shopDomain}`,
        `3. Torna in questa chat: vedrai il pannello "Connetti Shopify" — inserisci ${shopDomain} e autorizza via OAuth`,
        `4. Appena connesso, posso creare prodotti, collezioni, sconti e analizzare vendite *direttamente* sulla piattaforma`,
        ``,
        `Vuoi che prepari già i primi 3 prodotti per ${shopNameRaw} mentre crei lo store? Dimmi cosa vendi!`,
      ]
        .filter(Boolean)
        .join("\n");
    }

    case "woocommerce_setup_store": {
      // Come per Shopify: niente Consumer Key/Secret grezze in chat (finirebbero
      // nella cronologia e aggirerebbero lo store cifrato). La connessione passa
      // dal pannello sicuro: URL store + WordPress User ID, poi approvazione
      // wc-auth dentro il wp-admin dell'utente.
      return "La connessione allo store WooCommerce avviene in modo sicuro dal pannello 'Connetti WooCommerce' nella chat (URL del tuo store + WordPress User ID, poi Approva nel tuo wp-admin), senza incollare chiavi in chat. Apri il pannello, inserisci i due dati e autorizza, poi riprova.";
    }

    case "woocommerce_create_store": {
      const shopNameRaw = sanitizeText(input.shop_name || "", 100);
      if (!shopNameRaw) return "Per creare lo store serve un nome (shop_name). Es: 'Acme Studio'.";
      const email = sanitizeText(input.email || "", 100);
      const country = sanitizeText(input.country || "", 10);
      const businessType = sanitizeText(input.business_type || "", 100);

      // Gli store WooCommerce vivono sull'hosting WordPress dell'utente: nessuna
      // API può crearne uno al posto suo. L'agente prepara tutto e lo guida fino
      // alla connessione sicura (wc-auth), che resta a un click.
      return [
        `Perfetto — creiamo il tuo store WooCommerce "${shopNameRaw}"!`,
        ``,
        country ? `Paese: ${country}` : null,
        businessType ? `Settore: ${businessType}` : null,
        ``,
        `Ti guido io, passo passo (10 minuti circa):`,
        `1. HOSTING: attiva un hosting WordPress gestito (es. SiteGround, Kinsta, Aruba)${email && isValidEmail(email) ? ` con la tua email ${email}` : ""} — quasi tutti hanno installazione WordPress in 1 click`,
        `2. WORDPRESS: completa l'installazione e accedi al wp-admin del tuo nuovo sito`,
        `3. WOOCOMMERCE: nel wp-admin vai su Plugin → Aggiungi nuovo → cerca "WooCommerce" → Installa e attiva → segui il wizard (valuta, pagamenti, spedizioni)`,
        `4. REST API: WooCommerce → Impostazioni → Avanzate → REST API (attivo di default) e annota il tuo User ID da Utenti → Modifica (l'URL finisce con user_id=N)`,
        `5. COLLEGAMENTO: torna in questa chat — vedrai il pannello "Connetti WooCommerce": inserisci l'URL del tuo store e lo User ID, poi clicca Approva nel tuo wp-admin`,
        `6. Appena connesso, leggo prodotti, ordini e clienti *direttamente* dal tuo store e ti aiuto a venderli`,
        ``,
        `Dimmi pure quando hai finito il passo 3 (o se vuoi che ti suggerisca l'hosting migliore per ${shopNameRaw}): intanto vuoi che prepari già i primi 3 prodotti? Dimmi cosa vendi!`,
      ]
        .filter(Boolean)
        .join("\n");
    }

    case "shopify_list_customers": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const limit = Math.min(50, Math.max(1, Number(input.limit) || 10));
      const query = input.query || "";

      const searchFilter = query ? `query: "${sanitizeText(query, 100)}"` : "";
      const graphql = `
        query listCustomers($first: Int!) {
          customers(first: $first${searchFilter ? `, query: "${sanitizeText(query, 100)}"` : ""}) {
            edges {
              node {
                firstName
                lastName
                defaultEmailAddress { emailAddress }
                numberOfOrders
                amountSpent { amount currencyCode }
                createdAt
                tags
              }
            }
          }
        }
      `;

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, { first: limit });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const edges = (
        (result.data as { customers?: { edges?: unknown[] } })?.customers?.edges || []
      ) as Array<{
        node?: {
          firstName?: string;
          lastName?: string;
          defaultEmailAddress?: { emailAddress?: string };
          numberOfOrders?: number;
          amountSpent?: { amount?: string; currencyCode?: string };
          createdAt?: string;
          tags?: string[];
        };
      }>;

      if (!edges.length) return query ? `No customers found for "${query}".` : "No customers found.";

      const results = edges.map((e) => {
        const n = e.node;
        const name = [n?.firstName, n?.lastName].filter(Boolean).join(" ") || "N/A";
        return [
          `Name: ${name}`,
          `Email: ${n?.defaultEmailAddress?.emailAddress ?? "N/A"}`,
          `Orders: ${n?.numberOfOrders ?? 0}`,
          `Total spent: ${n?.amountSpent?.amount ?? "0"} ${n?.amountSpent?.currencyCode ?? ""}`,
          `Created: ${n?.createdAt ?? "N/A"}`,
          n?.tags?.length ? `Tags: ${n.tags.join(", ")}` : null,
        ].filter(Boolean).join("\n");
      });

      return `Found ${edges.length} customer(s):\n\n${results.join("\n\n")}`;
    }

    case "shopify_get_analytics": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const period = input.period || "30d";
      const days = period === "today" ? 1 : period === "7d" ? 7 : period === "90d" ? 90 : 30;
      const since = new Date(Date.now() - days * 86400000).toISOString();

      const graphql = `
        query getAnalytics($query: String!) {
          orders(first: 250, query: $query) {
            edges {
              node {
                totalPriceSet { shopMoney { amount currencyCode } }
                createdAt
                lineItems(first: 5) {
                  edges {
                    node {
                      title
                      quantity
                    }
                  }
                }
              }
            }
          }
          shop {
            name
          }
        }
      `;

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, {
        query: `created_at:>=${since}`,
      });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const data = result.data as {
        orders?: { edges?: Array<{ node?: { totalPriceSet?: { shopMoney?: { amount?: string; currencyCode?: string } }; lineItems?: { edges?: Array<{ node?: { title?: string; quantity?: number } }> } } }> };
        shop?: { name?: string };
      };

      const orderEdges = data?.orders?.edges || [];
      let totalRevenue = 0;
      const productSales: Record<string, number> = {};

      for (const edge of orderEdges) {
        const n = edge.node;
        const amount = parseFloat(n?.totalPriceSet?.shopMoney?.amount || "0");
        totalRevenue += amount;
        for (const li of n?.lineItems?.edges || []) {
          const title = li.node?.title || "Unknown";
          const qty = li.node?.quantity || 0;
          productSales[title] = (productSales[title] || 0) + qty;
        }
      }

      const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([title, qty], i) => `  ${i + 1}. ${title} (×${qty})`)
        .join("\n");

      const currency =
        orderEdges[0]?.node?.totalPriceSet?.shopMoney?.currencyCode || "EUR";

      return [
        `Analytics for ${data?.shop?.name ?? "your store"} — last ${days} day(s)`,
        ``,
        `Total orders: ${orderEdges.length}`,
        `Total revenue: ${totalRevenue.toFixed(2)} ${currency}`,
        `Average order value: ${orderEdges.length ? (totalRevenue / orderEdges.length).toFixed(2) : "0.00"} ${currency}`,
        ``,
        topProducts ? `Top products:\n${topProducts}` : "No product data yet.",
      ].join("\n");
    }

    case "shopify_create_product": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const title = sanitizeText(input.title || "", 250);
      const descriptionHtml = sanitizeText(input.description || "", 5000);
      const price = sanitizeText(input.price || "0", 20);
      const compareAt = sanitizeText(input.compare_at_price || "", 20);
      const imageUrl = sanitizeText(input.image_url || "", 500);
      const tags = sanitizeText(input.tags || "", 500);

      if (!title) return "Product title is required.";
      if (isNaN(parseFloat(price))) return "Price must be a valid number.";

      // Admin API 2026-07 (versione pinnata in lib/shopify/version.ts):
      // `productCreate` accetta `product: ProductCreateInput!` e `media` come
      // argomento separato. ProductCreateInput non ha né `variants` né `price`:
      // il prezzo si imposta dopo, sull'unica variante creata, con
      // productVariantsBulkUpdate.
      const graphql = `
        mutation productCreate($product: ProductCreateInput!, $media: [CreateMediaInput!]) {
          productCreate(product: $product, media: $media) {
            product {
              id
              title
              handle
              onlineStoreUrl
              status
              variants(first: 1) {
                nodes { id price }
              }
            }
            userErrors { field message }
          }
        }
      `;

      const hasValidImage = imageUrl ? isValidHttpsUrl(imageUrl) : false;
      const productInput: Record<string, unknown> = {
        title,
        descriptionHtml,
        status: "ACTIVE",
        ...(tags ? { tags: tags.split(",").map((t: string) => t.trim()).filter(Boolean) } : {}),
      };

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, {
        product: productInput,
        media: hasValidImage ? [{ originalSource: imageUrl, mediaContentType: "IMAGE" }] : null,
      });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const productResult = result.data as {
        productCreate?: {
          product?: {
            id?: string;
            title?: string;
            handle?: string;
            onlineStoreUrl?: string;
            status?: string;
            variants?: { nodes?: Array<{ id?: string }> };
          };
          userErrors?: Array<{ field?: string; message?: string }>;
        };
      };

      const errors = productResult?.productCreate?.userErrors;
      if (errors?.length) {
        return `Product creation failed: ${errors.map((e) => e.message).join(", ")}`;
      }

      const p = productResult?.productCreate?.product;
      const variantId = p?.variants?.nodes?.[0]?.id;
      const wantsCompareAt = Boolean(compareAt && parseFloat(compareAt) > 0);
      let priceNote = `Price: ${price}`;
      let priceWarning: string | null = null;

      // Il prezzo (e il compare-at) si impostano sulla variante creata da productCreate.
      if (variantId && (parseFloat(price) > 0 || wantsCompareAt)) {
        const priceMutation = `
          mutation setVariantPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
            productVariantsBulkUpdate(productId: $productId, variants: $variants) {
              productVariants { id price }
              userErrors { field message }
            }
          }
        `;
        const priceRes = await shopifyGraphQL(creds.shopDomain, creds.accessToken, priceMutation, {
          productId: p?.id,
          variants: [
            {
              id: variantId,
              price,
              ...(wantsCompareAt ? { compareAtPrice: compareAt } : {}),
            },
          ],
        });
        const priceErrors = (priceRes.data as {
          productVariantsBulkUpdate?: { userErrors?: Array<{ message?: string }> };
        } | undefined)?.productVariantsBulkUpdate?.userErrors;
        if (!priceRes.ok || priceRes.errors || priceErrors?.length) {
          const detail = priceErrors?.length
            ? priceErrors.map((e) => e.message).join(", ")
            : priceRes.errors
              ? JSON.stringify(priceRes.errors)
              : priceRes.statusText || "errore sconosciuto";
          priceNote = `Price: non impostato (0.00) — ${detail}`;
          priceWarning = `Il prodotto è stato creato ma il prezzo non è stato applicato (${detail}). Puoi impostarlo dall'admin Shopify.`;
        }
      } else if (!variantId) {
        priceNote = `Price: non impostato — variante non leggibile dalla risposta di Shopify`;
        priceWarning = "Il prodotto è stato creato ma non è stato possibile impostare il prezzo: verificalo dall'admin Shopify.";
      }

      return [
        `Product created!`,
        `Title: ${p?.title ?? title}`,
        priceNote,
        wantsCompareAt ? `Compare at: ${compareAt}` : null,
        `Handle: ${p?.handle ?? "N/A"}`,
        p?.onlineStoreUrl ? `URL: ${p.onlineStoreUrl}` : null,
        p?.status ? `Status: ${p.status}` : null,
        ``,
        priceWarning ??
          `Il prodotto è attivo nel catalogo. Se non compare ancora nello store online, pubblicalo sul canale Online Store dal tuo admin Shopify.`,
      ]
        .filter(Boolean)
        .join("\n");
    }

    case "shopify_create_discount": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const code = sanitizeText(input.code || "", 50).toUpperCase();
      const type = input.type || "percentage";
      const value = sanitizeText(input.value || "0", 20);
      const usageLimit = Number(input.usage_limit) || undefined;
      const startsAt = input.starts_at || undefined;
      const endsAt = input.ends_at || undefined;

      if (!code) return "Discount code is required.";
      if (type !== "percentage" && type !== "fixed_amount") {
        return "Discount type must be 'percentage' or 'fixed_amount'.";
      }
      if (isNaN(parseFloat(value))) return "Discount value must be a valid number.";

      const graphql = `
        mutation discountCodeBasicCreate($basicCodeDiscountInput: DiscountCodeBasicInput!) {
          discountCodeBasicCreate(basicCodeDiscountInput: $basicCodeDiscountInput) {
            codeDiscountNode {
              id
              codeDiscount {
                ... on DiscountCodeBasic {
                  codes(first: 1) {
                    edges { node { code } }
                  }
                  startsAt
                  endsAt
                }
              }
            }
            userErrors { field message }
          }
        }
      `;

      const discountInput: Record<string, unknown> = {
        title: code,
        code: code,
        startsAt: startsAt || new Date().toISOString(),
        ...(endsAt ? { endsAt } : {}),
        ...(usageLimit ? { usageLimit } : {}),
        customerGets: {
          value: {
            ...(type === "percentage"
              ? { percentage: parseFloat(value) / 100 }
              : { discountAmount: { amount: value, appliesOnEachItem: false } }),
          },
          items: { all: true },
        },
        customerSelection: { all: true },
      };

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, { basicCodeDiscountInput: discountInput });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const dcResult = result.data as {
        discountCodeBasicCreate?: {
          codeDiscountNode?: { id?: string };
          userErrors?: Array<{ field?: string; message?: string }>;
        };
      };

      const errors = dcResult?.discountCodeBasicCreate?.userErrors;
      if (errors?.length) {
        return `Discount creation failed: ${errors.map((e) => e.message).join(", ")}`;
      }

      return [
        `Discount code created!`,
        `Code: ${code}`,
        `Type: ${type === "percentage" ? `${value}% off` : `${value} off`}`,
        usageLimit ? `Usage limit: ${usageLimit}` : null,
        startsAt ? `Starts: ${startsAt}` : null,
        endsAt ? `Ends: ${endsAt}` : null,
        ``,
        `Share this code with your customers to boost sales!`,
      ].filter(Boolean).join("\n");
    }

    case "shopify_list_collections": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const limit = Math.min(50, Math.max(1, Number(input.limit) || 20));
      const graphql = `
        query listCollections($first: Int!) {
          collections(first: $first) {
            edges {
              node {
                id
                title
                handle
                productsCount { count }
              }
            }
          }
        }
      `;

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, { first: limit });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const edges = (
        (result.data as { collections?: { edges?: unknown[] } })?.collections?.edges || []
      ) as Array<{
        node?: { id?: string; title?: string; handle?: string; productsCount?: { count?: number } };
      }>;

      if (!edges.length) return "No collections found.";

      const results = edges.map((e, i) => {
        const n = e.node;
        return `  ${i + 1}. ${n?.title ?? "N/A"} (${n?.productsCount?.count ?? 0} products) — ID: ${n?.id ?? "N/A"}`;
      });

      return `Found ${edges.length} collection(s):\n\n${results.join("\n")}`;
    }

    case "shopify_manage_collection": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const collectionId = sanitizeText(input.collection_id || "", 200);
      const productIdsRaw = sanitizeText(input.product_ids || "", 2000);
      const action = input.action || "add";

      if (!collectionId) return "collection_id is required.";
      if (!productIdsRaw) return "product_ids is required (comma-separated GIDs).";
      if (action !== "add" && action !== "remove") return "action must be 'add' or 'remove'.";

      const productIds = productIdsRaw.split(",").map((s) => s.trim()).filter(Boolean);

      // Admin API 2026-07: `collectionAddProducts` restituisce `collection`,
      // mentre `collectionRemoveProducts` è asincrona e restituisce `job`.
      // Entrambe sono deprecate a favore di `collectionUpdate` con
      // `inclusion.selectionsToAdd/selectionsToRemove` (migrazione futura).
      const mutationName = action === "add" ? "collectionAddProducts" : "collectionRemoveProducts";
      const payloadFields = action === "add" ? "collection { id title }" : "job { id done }";
      const graphql = `
        mutation ${mutationName}($id: ID!, $productIds: [ID!]!) {
          ${mutationName}(id: $id, productIds: $productIds) {
            ${payloadFields}
            userErrors { field message }
          }
        }
      `;

      const result = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphql, {
        id: collectionId,
        productIds,
      });
      if (result.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!result.ok) return `Shopify API error: ${result.statusText}`;
      if (result.errors) return `Shopify GraphQL error: ${JSON.stringify(result.errors)}`;

      const resData = result.data as Record<
        string,
        {
          collection?: { title?: string };
          job?: { id?: string; done?: boolean };
          userErrors?: Array<{ message?: string }>;
        }
      >;
      const opResult = resData?.[mutationName];
      const errors = opResult?.userErrors;
      if (errors?.length) {
        return `Operation failed: ${errors.map((e) => e.message).join(", ")}`;
      }

      return [
        `Collection updated!`,
        `Collection: ${opResult?.collection?.title ?? collectionId}`,
        `Action: ${action === "add" ? "Added" : "Removed"} ${productIds.length} product(s)`,
        action === "remove" && opResult?.job?.id
          ? `Job: ${opResult.job.id}${opResult.job.done ? " (completato)" : " (in esecuzione)"}`
          : null,
      ]
        .filter(Boolean)
        .join("\n");
    }

    case "shopify_update_inventory": {
      const creds = await resolveShopifyCredentials(context.tenantId);
      if (!creds) {
        return "Shopify not configured. Use shopify_setup_store to connect your store first, or set SHOPIFY_SHOP_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your environment.";
      }

      const variantId = sanitizeText(input.variant_id || "", 200);
      const quantity = Number(input.quantity);

      if (!variantId) return "variant_id is required (e.g. gid://shopify/ProductVariant/123).";
      if (isNaN(quantity) || quantity < 0) return "quantity must be a non-negative number.";

      // Admin API 2026-07:
      // - `inventoryAdjustQuantityAtLocation` non esiste più: si usa
      //   `inventoryAdjustQuantities` (delta per item+location);
      // - dalla versione 2026-04 la mutation richiede la direttiva @idempotent;
      // - `InventoryItem.inventoryLevel` richiede l'argomento `locationId`
      //   e la quantità si legge da `quantities(names: ["available"])`.
      const graphqlTargets = `
        query inventoryTargets($variantId: ID!) {
          productVariant(id: $variantId) {
            id
            title
            product { title }
            inventoryItem { id }
          }
          locations(first: 1) { edges { node { id name } } }
        }
      `;

      const targetsResult = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphqlTargets, {
        variantId,
      });
      if (targetsResult.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!targetsResult.ok) return `Shopify API error: ${targetsResult.statusText}`;
      if (targetsResult.errors) return `Shopify GraphQL error: ${JSON.stringify(targetsResult.errors)}`;

      const targets = targetsResult.data as {
        productVariant?: {
          id?: string;
          title?: string;
          inventoryItem?: { id?: string };
          product?: { title?: string };
        };
        locations?: { edges?: Array<{ node?: { id?: string; name?: string } }> };
      } | undefined;

      const variantData = targets?.productVariant;
      if (!variantData) return `Variant not found: ${variantId}`;

      const inventoryItemId = variantData.inventoryItem?.id;
      if (!inventoryItemId) {
        return `No inventory item found for variant ${variantData.title ?? variantId}.`;
      }

      const location = targets?.locations?.edges?.[0]?.node;
      if (!location?.id) return "No location found in your Shopify store.";

      // Quantità disponibile attuale nella location scelta.
      const graphqlLevel = `
        query inventoryLevel($inventoryItemId: ID!, $locationId: ID!) {
          inventoryItem(id: $inventoryItemId) {
            inventoryLevel(locationId: $locationId) {
              quantities(names: ["available"]) { name quantity }
            }
          }
        }
      `;
      const levelResult = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphqlLevel, {
        inventoryItemId,
        locationId: location.id,
      });
      if (!levelResult.ok) return `Shopify API error: ${levelResult.statusText}`;
      if (levelResult.errors) return `Shopify GraphQL error: ${JSON.stringify(levelResult.errors)}`;

      const levelQuantities = (levelResult.data as {
        inventoryItem?: {
          inventoryLevel?: { quantities?: Array<{ name?: string; quantity?: number }> };
        };
      } | undefined)?.inventoryItem?.inventoryLevel?.quantities;
      const currentAvailable =
        levelQuantities?.find((q) => q.name === "available")?.quantity ?? 0;
      const delta = quantity - currentAvailable;

      if (delta === 0) {
        return [
          `Nessuna modifica: l'inventario è già ${currentAvailable} unità.`,
          `Product: ${variantData.product?.title ?? "N/A"}`,
          `Variant: ${variantData.title ?? "Default"}`,
          `Location: ${location.name ?? "N/A"}`,
        ].join("\n");
      }

      const graphqlAdjust = `
        mutation inventoryAdjustQuantities($input: InventoryAdjustQuantitiesInput!, $key: String!) @idempotent(key: $key) {
          inventoryAdjustQuantities(input: $input) {
            inventoryAdjustmentGroup { changes { name delta } }
            userErrors { field message }
          }
        }
      `;

      const invResult = await shopifyGraphQL(creds.shopDomain, creds.accessToken, graphqlAdjust, {
        input: {
          name: "available",
          reason: "correction",
          changes: [{ delta, inventoryItemId, locationId: location.id }],
        },
        key: randomUUID(),
      });
      if (invResult.status === 401) {
        if (context.tenantId) await revokeShopifyConnection(context.tenantId, creds.shopDomain).catch(() => {});
        return "La connessione Shopify è scaduta o è stata revocata. Riconnetti lo store dal pannello 'Connetti Shopify'.";
      }
      if (!invResult.ok) return `Shopify API error: ${invResult.statusText}`;
      if (invResult.errors) return `Shopify GraphQL error: ${JSON.stringify(invResult.errors)}`;

      const adjustErrors = (invResult.data as {
        inventoryAdjustQuantities?: { userErrors?: Array<{ message?: string }> };
      } | undefined)?.inventoryAdjustQuantities?.userErrors;
      if (adjustErrors?.length) {
        return `Inventory update failed: ${adjustErrors.map((e) => e.message).join(", ")}`;
      }

      return [
        `Inventory aggiornato!`,
        `Product: ${variantData.product?.title ?? "N/A"}`,
        `Variant: ${variantData.title ?? "Default"}`,
        `Location: ${location.name ?? "N/A"}`,
        `Previous: ${currentAvailable} units`,
        `New: ${quantity} units`,
        `Delta: ${delta >= 0 ? "+" : ""}${delta} units`,
      ].join("\n");
    }

    case "calendar_search_availability": {
      const startDate = input.start_date || "";
      const endDate = input.end_date || "";
      const attendees = (input.attendees || "")
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean);

      if (!startDate || !endDate) {
        return "calendar_search_availability requires start_date and end_date.";
      }

      if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
        return "calendar_search_availability requires valid ISO date/time strings for start_date and end_date.";
      }

      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end <= start) {
        return "End time must be after start time.";
      }

      const resolved = await resolveCalendarAccess(context);
      if (!resolved) {
        return "Calendar tool not configured. Connect Google Calendar from the dashboard, or set GOOGLE_CALENDAR_ACCESS_TOKEN and GOOGLE_CALENDAR_CALENDAR_ID in your environment.";
      }
      const accessToken = resolved.accessToken;
      const calendarId = resolved.calendarId;

      if (end.getTime() - start.getTime() > 1000 * 60 * 60 * 24 * 31) {
        return "Requested range cannot exceed 31 days.";
      }

      for (const email of attendees) {
        if (!isValidEmail(email)) {
          return `Invalid attendee email: ${email}`;
        }
      }

      try {
        const freeBusyResponse = await fetch(
          "https://www.googleapis.com/calendar/v3/freeBusy",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              timeMin: start.toISOString(),
              timeMax: end.toISOString(),
              timeZone: "UTC",
              items: [{ id: calendarId }],
            }),
          },
        );

        if (!freeBusyResponse.ok) {
          const text = await freeBusyResponse.text();
          return `Calendar availability lookup failed: ${freeBusyResponse.status} ${freeBusyResponse.statusText} - ${text}`;
        }

        const freeBusyData = await freeBusyResponse.json();
        const busy = freeBusyData.calendars?.[calendarId]?.busy || [];
        const availability = busy.length
          ? busy
              .map(
                (block: { start?: string; end?: string }) =>
                  `Busy from ${block.start} to ${block.end}`,
              )
              .join("\n")
          : "No busy slots found in the requested range.";

        const attendeeList = attendees.length
          ? `Attendees: ${attendees.join(", ")}`
          : "No attendees specified.";
        return `Calendar availability for ${start.toISOString()} → ${end.toISOString()}\n${attendeeList}\n${availability}`;
      } catch (e) {
        return `Calendar availability network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "calendar_book_event": {
      const resolved = await resolveCalendarAccess(context);
      if (!resolved) {
        return "Calendar tool not configured. Connect Google Calendar from the dashboard, or set GOOGLE_CALENDAR_ACCESS_TOKEN and GOOGLE_CALENDAR_CALENDAR_ID in your environment.";
      }
      const accessToken = resolved.accessToken;
      const calendarId = resolved.calendarId;

      const title = sanitizeText(
        input.title || "Untitled event",
        MAX_EVENT_TEXT_LENGTH,
      );
      const startTime = input.start_time || "";
      const endTime = input.end_time || "";
      const attendees = (input.attendees || "")
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean);
      const location = sanitizeText(
        input.location || "",
        MAX_EVENT_TEXT_LENGTH,
      );
      const description = sanitizeText(
        input.description || "",
        MAX_EVENT_TEXT_LENGTH,
      );

      if (!startTime || !endTime) {
        return "calendar_book_event requires both start_time and end_time.";
      }

      if (!isValidIsoDate(startTime) || !isValidIsoDate(endTime)) {
        return "calendar_book_event requires valid ISO date/time strings for start_time and end_time.";
      }

      const start = new Date(startTime);
      const end = new Date(endTime);
      if (end <= start) {
        return "Event end time must be after start time.";
      }

      const durationMs = end.getTime() - start.getTime();
      if (durationMs > 1000 * 60 * 60 * 8) {
        return "Event duration cannot exceed 8 hours.";
      }

      const attendeeObjects = [] as Array<{ email: string }>;
      for (const email of attendees) {
        if (!isValidEmail(email)) {
          return `Invalid attendee email: ${email}`;
        }
        attendeeObjects.push({ email });
      }
      // Meet automatico: location="Google Meet" da sola NON crea alcun link reale.
      // Il link vero si genera solo con conferenceData.createRequest + ?conferenceDataVersion=1.
      // Default: true per riunioni/meeting/call/video (titolo o location lo suggeriscono),
      // oppure quando add_meet_link è esplicitamente true. Mai inventare URL Meet a mano.
      const rawMeet: unknown = (input as Record<string, unknown>).add_meet_link;
      const meetHint = `${title} ${location}`.toLowerCase();
      const wantsMeet =
        rawMeet === true ||
        rawMeet === 1 ||
        rawMeet === "true" ||
        rawMeet === "1" ||
        (rawMeet !== false &&
          rawMeet !== 0 &&
          rawMeet !== "false" &&
          rawMeet !== "0" &&
          rawMeet !== "" &&
          (/\b(meet|meeting|riunione|call|video|zoom|teams)\b/i.test(meetHint) ||
            location.trim().toLowerCase() === "google meet"));
      const requestId =
        `meet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`.slice(0, 64);
      try {
        const qs = wantsMeet ? "?conferenceDataVersion=1&sendUpdates=all" : "?sendUpdates=all";
        const res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events${qs}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              summary: title,
              description,
              location,
              start: { dateTime: start.toISOString() },
              end: { dateTime: end.toISOString() },
              attendees: attendeeObjects,
              ...(input.reminder_minutes
                ? {
                    reminders: {
                      useDefault: false,
                      overrides: [{ method: "popup", minutes: Number(input.reminder_minutes) }],
                    },
                  }
                : {}),
              ...(wantsMeet
                ? {
                    conferenceData: {
                      createRequest: {
                        requestId,
                        conferenceSolutionKey: { type: "hangoutsMeet" },
                      },
                    },
                  }
                : {}),
            }),
          },
        );

        if (!res.ok) {
          const text = await res.text();
          return `Calendar booking failed: ${res.status} ${res.statusText} - ${text}`;
        }

        const event = await res.json();
        const videoLink =
          event.hangoutLink ||
          event.conferenceData?.entryPoints?.find(
            (e: { entryPointType?: string; uri?: string }) => e.entryPointType === "video" && e.uri,
          )?.uri ||
          "";
        return `Event booked: ${event.summary || title}\nStart: ${event.start?.dateTime || start.toISOString()}\nEnd: ${event.end?.dateTime || end.toISOString()}\nLocation: ${event.location || location}\nGoogle Calendar event link: ${event.htmlLink || "none"}${wantsMeet ? `\nGoogle Meet link: ${videoLink || "non generato da Google (riprova o verifica la configurazione del calendario)"}` : ""}`;
      } catch (e) {
        return `Calendar booking network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "gmail_send": {
      if (!context.userId || context.userId === "anonymous") {
        return "gmail_send requires a connected Google account. Please log in and connect Gmail from the dashboard, then retry.";
      }
      const to = sanitizeText(input.to || "", 500);
      const subject = sanitizeText(input.subject || "", 500);
      const body = (input.body || "").toString().slice(0, 10000);
      const cc = sanitizeText(input.cc || "", 500);
      const bcc = sanitizeText(input.bcc || "", 500);
      if (!to || !isValidEmail(to.split(",")[0].trim())) return "gmail_send requires a valid 'to' email.";
      if (!subject) return "gmail_send requires a subject.";
      if (!body) return "gmail_send requires a body.";
      const tokenData = await getGoogleTokenForContext(context);
      if (!tokenData) return "No Google account connected. Connect Gmail from the dashboard (or via chat panel for admin), then retry.";
      try {
        const headers = [
          `To: ${to}`,
          `Subject: ${encodeMailHeader(subject)}`,
          `Content-Type: text/plain; charset="UTF-8"`,
          `MIME-Version: 1.0`,
          ...(cc ? [`Cc: ${cc}`] : []),
          ...(bcc ? [`Bcc: ${bcc}`] : []),
        ];
        const raw = headers.join("\r\n") + "\r\n\r\n" + body;
        const encoded = Buffer.from(raw)
          .toString("base64")
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");
        const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
          method: "POST",
          headers: { Authorization: `Bearer ${tokenData.accessToken}`, "Content-Type": "application/json" },
          body: JSON.stringify({ raw: encoded }),
        });
        if (!res.ok) {
          const txt = await res.text();
          return `Gmail send failed: ${res.status} ${res.statusText} - ${txt}`;
        }
        const json = (await res.json()) as { id?: string };
        return `Email sent to ${to} (id: ${json.id ?? "unknown"}). Subject: "${subject}"`;
      } catch (e) {
        return `Gmail send network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "gmail_create_draft": {
      if (!context.userId || context.userId === "anonymous") {
        return "gmail_create_draft requires a connected Google account. Please log in and connect Gmail from the dashboard, then retry.";
      }
      const to = sanitizeText(input.to || "", 500);
      const subject = sanitizeText(input.subject || "", 500);
      const body = (input.body || "").toString().slice(0, 10000);
      const cc = sanitizeText(input.cc || "", 500);
      const bcc = sanitizeText(input.bcc || "", 500);
      if (!to || !isValidEmail(to.split(",")[0].trim())) return "gmail_create_draft requires a valid 'to' email.";
      if (!subject) return "gmail_create_draft requires a subject.";
      if (!body) return "gmail_create_draft requires a body.";
      const tokenData = await getGoogleTokenForContext(context);
      if (!tokenData) return "No Google account connected. Connect Gmail from the dashboard (or via chat panel for admin), then retry.";
      try {
        const headers = [
          `To: ${to}`,
          `Subject: ${encodeMailHeader(subject)}`,
          `Content-Type: text/plain; charset="UTF-8"`,
          `MIME-Version: 1.0`,
          ...(cc ? [`Cc: ${cc}`] : []),
          ...(bcc ? [`Bcc: ${bcc}`] : []),
        ];
        const raw = headers.join("\r\n") + "\r\n\r\n" + body;
        const encoded = Buffer.from(raw)
          .toString("base64")
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");
        const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
          method: "POST",
          headers: { Authorization: `Bearer ${tokenData.accessToken}`, "Content-Type": "application/json" },
          body: JSON.stringify({ message: { raw: encoded } }),
        });
        if (!res.ok) {
          const txt = await res.text();
          return `Gmail draft creation failed: ${res.status} ${res.statusText} - ${txt}`;
        }
        const json = (await res.json()) as { id?: string };
        return `Gmail draft created (id: ${json.id ?? "unknown"}). You can find it in your Gmail Drafts folder. To: ${to}, Subject: "${subject}"`;
      } catch (e) {
        return `Gmail draft creation network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "gmail_trash": {
      if (!context.userId || context.userId === "anonymous") {
        return "gmail_trash requires a connected Google account. Please log in and connect Gmail from the dashboard, then retry.";
      }
      const messageId = sanitizeText(input.message_id || "", 200);
      if (!messageId) return "gmail_trash requires message_id. Use list_emails first to get the ID.";
      const tokenData = await getGoogleTokenForContext(context);
      if (!tokenData) return "No Google account connected. Connect Gmail from the dashboard (or via chat panel for admin), then retry.";
      try {
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/trash`, {
          method: "POST",
          headers: { Authorization: `Bearer ${tokenData.accessToken}` },
        });
        if (!res.ok) {
          const txt = await res.text();
          return `Gmail trash failed: ${res.status} ${res.statusText} - ${txt}`;
        }
        return `Email ${messageId} moved to trash.`;
      } catch (e) {
        return `Gmail trash network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "calendar_delete_event": {
      const resolved = await resolveCalendarAccess(context);
      if (!resolved) {
        return "Calendar tool not configured. Connect Google Calendar from the dashboard, or set GOOGLE_CALENDAR_ACCESS_TOKEN and GOOGLE_CALENDAR_CALENDAR_ID in your environment.";
      }
      const eventId = sanitizeText(input.event_id || "", 500);
      if (!eventId) return "calendar_delete_event requires event_id. Use get_calendar_events first to find the ID.";
      try {
        const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(resolved.calendarId)}/events/${encodeURIComponent(eventId)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${resolved.accessToken}` },
        });
        if (!res.ok && res.status !== 204) {
          const txt = await res.text();
          return `Calendar delete failed: ${res.status} ${res.statusText} - ${txt}`;
        }
        return `Event ${eventId} deleted from Google Calendar.`;
      } catch (e) {
        return `Calendar delete network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "calendar_set_reminder": {
      const resolved = await resolveCalendarAccess(context);
      if (!resolved) {
        return "Calendar tool not configured. Connect Google Calendar from the dashboard, or set GOOGLE_CALENDAR_ACCESS_TOKEN and GOOGLE_CALENDAR_CALENDAR_ID in your environment.";
      }
      const eventId = sanitizeText(input.event_id || "", 500);
      const minutes = Number(input.minutes);
      const method = sanitizeText(input.method || "popup", 20).toLowerCase();
      if (!eventId) return "calendar_set_reminder requires event_id.";
      if (!Number.isFinite(minutes) || minutes < 0 || minutes > 40320) return "calendar_set_reminder requires minutes between 0 and 40320.";
      const validMethod = method === "email" ? "email" : "popup";
      try {
        const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(resolved.calendarId)}/events/${encodeURIComponent(eventId)}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${resolved.accessToken}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            reminders: { useDefault: false, overrides: [{ method: validMethod, minutes }] },
          }),
        });
        if (!res.ok) {
          const txt = await res.text();
          return `Calendar reminder failed: ${res.status} ${res.statusText} - ${txt}`;
        }
        return `Reminder set for event ${eventId}: ${minutes} minutes before via ${validMethod}.`;
      } catch (e) {
        return `Calendar reminder network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "list_emails": {
      const actor = await googleActorId(context);
      if (!actor) {
        return "list_emails requires a connected Google account. Please log in and connect Gmail from the dashboard settings.";
      }
      const emailsResult = await googleApiProxy(
        "list_emails",
        {
          query: input.query || "",
          max_results: input.max_results || "10",
        },
        actor,
      );
      return emailsResult.ok ? String(emailsResult.data) : emailsResult.error;
    }

    case "get_calendar_events": {
      const actor = await googleActorId(context);
      if (!actor) {
        return "get_calendar_events requires a connected Google account. Please log in and connect Google Calendar from the dashboard settings.";
      }
      const eventsResult = await googleApiProxy(
        "get_calendar_events",
        {
          date_from: input.date_from || "",
          date_to: input.date_to || "",
        },
        actor,
      );
      return eventsResult.ok ? String(eventsResult.data) : eventsResult.error;
    }

    case "sheets_read_range": {
      const tenantId = sheetsTenantId(context);
      if (!tenantId) {
        return "sheets_read_range requires a connected Google Sheets account. Please log in and connect Google Sheets from the dashboard, then retry.";
      }
      const spreadsheetId = sanitizeText(input.spreadsheet_id || "", 500);
      const range = sanitizeText(input.range || "", 200);
      if (!spreadsheetId) {
        return "sheets_read_range requires spreadsheet_id (the spreadsheet ID or its URL).";
      }
      if (!range) return "sheets_read_range requires a range, e.g. Sheet1!A1:D20.";
      const result = await googleSheetsRequest(
        "getValues",
        { spreadsheetId, range },
        tenantId,
      );
      return result.ok ? result.data : result.error;
    }

    case "sheets_update_range": {
      const tenantId = sheetsTenantId(context);
      if (!tenantId) {
        return "sheets_update_range requires a connected Google Sheets account. Please log in and connect Google Sheets from the dashboard, then retry.";
      }
      const spreadsheetId = sanitizeText(input.spreadsheet_id || "", 500);
      const range = sanitizeText(input.range || "", 200);
      if (!spreadsheetId || !range) {
        return "sheets_update_range requires spreadsheet_id and range.";
      }
      const parsed = parseSheetValues(input.values);
      if (!parsed.ok) return `sheets_update_range: ${parsed.error}`;
      const result = await googleSheetsRequest(
        "updateValues",
        { spreadsheetId, range, values: parsed.values },
        tenantId,
      );
      return result.ok ? result.data : result.error;
    }

    case "sheets_append_row": {
      const tenantId = sheetsTenantId(context);
      if (!tenantId) {
        return "sheets_append_row requires a connected Google Sheets account. Please log in and connect Google Sheets from the dashboard, then retry.";
      }
      const spreadsheetId = sanitizeText(input.spreadsheet_id || "", 500);
      const range = sanitizeText(input.range || "", 200);
      if (!spreadsheetId || !range) {
        return "sheets_append_row requires spreadsheet_id and range (e.g. Sheet1!A:C).";
      }
      const parsed = parseSheetValues(input.values);
      if (!parsed.ok) return `sheets_append_row: ${parsed.error}`;
      const result = await googleSheetsRequest(
        "appendValues",
        { spreadsheetId, range, values: parsed.values },
        tenantId,
      );
      return result.ok ? result.data : result.error;
    }

    case "lead_capture_submit": {
      const endpoint = process.env.LEAD_CAPTURE_ENDPOINT;
      const slackWebhook = process.env.SLACK_WEBHOOK_URL;
      const leadDetails = {
        name: sanitizeText(input.name || "Unknown", MAX_LEAD_FIELD_LENGTH),
        email: sanitizeText(input.email || "", MAX_LEAD_FIELD_LENGTH),
        company: sanitizeText(input.company || "", MAX_LEAD_FIELD_LENGTH),
        phone: sanitizeText(input.phone || "", MAX_LEAD_FIELD_LENGTH),
        message: sanitizeText(input.message || "", MAX_LEAD_FIELD_LENGTH),
        source: sanitizeText(input.source || "", MAX_LEAD_FIELD_LENGTH),
        tenantId: context.tenantId || "default",
      };

      if (!leadDetails.email) {
        return "lead_capture_submit requires an email address.";
      }

      if (!isValidEmail(leadDetails.email)) {
        return `Invalid email address: ${leadDetails.email}`;
      }

      logAudit("lead_capture_submit", {
        tenantId: leadDetails.tenantId,
        email: leadDetails.email,
        company: leadDetails.company,
        source: leadDetails.source,
      });

      if (endpoint) {
        if (!isValidHttpsUrl(endpoint)) {
          return "Configured LEAD_CAPTURE_ENDPOINT must be a valid HTTPS URL.";
        }

        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(leadDetails),
          });
          const text = await res.text();
          return `Lead submitted to endpoint. Response: ${res.status} ${res.statusText}\n${text}`;
        } catch (e) {
          return `Lead submission network error: ${e instanceof Error ? e.message : String(e)}`;
        }
      }

      if (slackWebhook) {
        if (!isValidHttpsUrl(slackWebhook)) {
          return "Configured SLACK_WEBHOOK_URL must be a valid HTTPS URL.";
        }

        try {
          const message = `*New lead captured*\n• Name: ${leadDetails.name}\n• Email: ${leadDetails.email}\n• Company: ${leadDetails.company}\n• Phone: ${leadDetails.phone}\n• Source: ${leadDetails.source}\n• Message: ${leadDetails.message}\n• Tenant: ${leadDetails.tenantId}`;
          const res = await fetch(slackWebhook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: message }),
          });
          const text = await res.text();
          return `Lead submitted via Slack webhook. Response: ${res.status} ${res.statusText}\n${text}`;
        } catch (e) {
          return `Lead submission Slack error: ${e instanceof Error ? e.message : String(e)}`;
        }
      }        return `Lead captured successfully for tenant ${leadDetails.tenantId}: ${leadDetails.name} (${leadDetails.email}${leadDetails.company ? `, ${leadDetails.company}` : ""}). Configure LEAD_CAPTURE_ENDPOINT or SLACK_WEBHOOK_URL to forward externally.`;
    }

    case "lead_capture_enrich": {
      const email = sanitizeText(input.email || "", MAX_LEAD_FIELD_LENGTH);
      const company = sanitizeText(input.company || "", MAX_LEAD_FIELD_LENGTH);
      if (!email) {
        return "lead_capture_enrich requires an email address.";
      }
      if (!isValidEmail(email)) {
        return `Invalid email address: ${email}`;
      }
      const enrichEndpoint = process.env.LEAD_CAPTURE_ENRICH_ENDPOINT;
      if (enrichEndpoint) {
        if (!isValidHttpsUrl(enrichEndpoint)) {
          return "Configured LEAD_CAPTURE_ENRICH_ENDPOINT must be a valid HTTPS URL.";
        }
        try {
          const res = await fetch(enrichEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, company }),
          });
          const text = await res.text();
          return `Lead enrichment response: ${res.status} ${res.statusText}\n${text}`;
        } catch (e) {
          return `Lead enrichment network error: ${e instanceof Error ? e.message : String(e)}`;
        }
      }
      // Fallback concreto quando LEAD_CAPTURE_ENRICH_ENDPOINT non è configurato:
      // arricchimento deterministico da dominio/email + eventuale web_search leggera sul nome azienda
      const domain = email.split("@")[1] || "";
      const inferredCompany = company || domain.split(".")[0] || "";
      const tld = domain.split(".").pop() || "";
      const companyType = /gmail|yahoo|outlook|hotmail|icloud|libero|virgilio/i.test(domain) ? "personal email" : inferredCompany ? `business (${inferredCompany})` : "unknown";
      let webHint = "";
      if (company && process.env.TAVILY_API_KEY) {
        try {
          const { executeWebSearch } = await import("@/lib/tools/tavily");
          const r = await executeWebSearch({ query: company, maxResults: 2, searchDepth: "basic" });
          const first = r.results[0];
          if (first?.title || first?.content) webHint = `\nWeb hint: ${first.title || ""} — ${(first.content || "").slice(0, 260)}${first.url ? ` (${first.url})` : ""}`;
        } catch {}
      }
      return [
        `Lead enriched (local):`,
        `Email: ${email}`,
        `Domain: ${domain} (${companyType})`,
        `Company: ${inferredCompany || "n/d"}${company ? "" : " (inferred from email)"}`,
        tld ? `TLD: .${tld}` : null,
        `Confidence: ${company ? "medium" : "low — provide company name for richer enrichment"}`,
        webHint || null,
        `Tip: set LEAD_CAPTURE_ENRICH_ENDPOINT to enrich via external provider (Clearbit/Apollo/etc.).`,
      ].filter(Boolean).join("\n");
    }

    case "escalate_to_human": {
      if (!context.userId || context.userId === "anonymous") return "escalate_to_human requires a signed-in account.";
      const customer = sanitizeText(input.customer || "", MAX_LEAD_FIELD_LENGTH);
      const summary = sanitizeText(input.summary || "", 500);
      if (!customer || !summary) return "escalate_to_human requires customer and summary.";
      if (context.ephemeral) return "Ghost chats leave no trace, so no alert was sent: tell the merchant in your reply instead.";
      const { escalateToOwner } = await import("@/lib/agents/escalation");
      const ok = await escalateToOwner({
        userId: context.userId,
        agentSlug: "support-agent",
        customer,
        summary,
        urgency: toUrgency(input.urgency),
      });
      return ok
        ? `Escalated to the merchant: ${customer}. Do not promise the customer a response time.`
        : "The alert could not be saved: tell the merchant in your final summary instead.";
    }

    case "lead_capture_notify_sales": {
      const details = sanitizeText(
        input.lead_details || "No lead details provided.",
        MAX_LEAD_FIELD_LENGTH,
      );
      const slackWebhook = process.env.SLACK_WEBHOOK_URL;
      if (!slackWebhook) {
        if (!context.userId || context.userId === "anonymous" || context.ephemeral) {
          return "No alert was sent: there is no signed-in account to notify. Give the lead details in your reply instead.";
        }
        const { escalateToOwner } = await import("@/lib/agents/escalation");
        const ok = await escalateToOwner({
          userId: context.userId,
          agentSlug: "lead-capture",
          customer: "Lead",
          summary: details,
          urgency: "medium",
        });
        return ok
          ? `Alert sent to the account owner: ${details}`
          : "The alert could not be saved: give the lead details in your reply instead.";
      }
      if (!isValidHttpsUrl(slackWebhook)) {
        return "Configured SLACK_WEBHOOK_URL must be a valid HTTPS URL.";
      }

      try {
        const res = await fetch(slackWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: `*Sales alert*\n${details}` }),
        });
        const text = await res.text();
        return `Sales notification sent. Response: ${res.status} ${res.statusText}\n${text}`;
      } catch (e) {
        return `Sales notification network error: ${e instanceof Error ? e.message : String(e)}`;
      }
    }

    case "quote_generate": {
      const email = sanitizeText(input.client_email || "", MAX_LEAD_FIELD_LENGTH);
      if (!email || !isValidEmail(email)) {
        return `quote_generate requires a valid client_email: "${email}"`;
      }
      let items: QuoteItem[] = [];
      try {
        const parsed: unknown =
          typeof input.items === "string"
            ? JSON.parse(input.items)
            : input.items;
        items = Array.isArray(parsed) ? (parsed as QuoteItem[]) : [];
      } catch {
        return 'Invalid items JSON format. Provide an array of { description, quantity, unitPrice }. Example: [{"description":"Consulenza","quantity":1,"unitPrice":500}]';
      }
      if (items.length === 0) {
        return "quote_generate requires at least one line item in items.";
      }
      const quote = calculateQuote({
        clientName: sanitizeText(
          input.client_name || "Cliente",
          MAX_LEAD_FIELD_LENGTH,
        ),
        clientEmail: email,
        items,
        currency: input.currency || "EUR",
        taxRate: input.tax_rate ? Number(input.tax_rate) : undefined,
        validDays: input.valid_days ? Number(input.valid_days) : 30,
        notes: input.notes ? sanitizeText(input.notes, 1000) : undefined,
        tenantId: context.tenantId || "default",
      });
      return formatQuoteMarkdown(quote);
    }

    case "quote_send_email": {
      const email = sanitizeText(input.client_email || "", MAX_LEAD_FIELD_LENGTH);
      if (!email || !isValidEmail(email)) {
        return `quote_send_email requires a valid client_email: "${email}"`;
      }
      let items: QuoteItem[] = [];
      try {
        const parsed: unknown =
          typeof input.items === "string"
            ? JSON.parse(input.items)
            : input.items;
        items = Array.isArray(parsed) ? (parsed as QuoteItem[]) : [];
      } catch {
        return 'Invalid items JSON format. Provide an array of { description, quantity, unitPrice }';
      }
      if (items.length === 0) {
        return "quote_send_email requires at least one line item in items.";
      }
      const quote = calculateQuote({
        clientName: sanitizeText(
          input.client_name || "Cliente",
          MAX_LEAD_FIELD_LENGTH,
        ),
        clientEmail: email,
        items,
        currency: input.currency || "EUR",
        notes: input.notes ? sanitizeText(input.notes, 1000) : undefined,
        tenantId: context.tenantId || "default",
      });
      const res = await sendQuoteByEmail(quote);
      if (res.previewOnly) {
        return `Preventivo ${quote.quoteId} generato. (RESEND_API_KEY non configurata: anteprima salvata)\n\n${formatQuoteMarkdown(quote)}`;
      }
      if (res.ok) {
        return `Preventivo ${quote.quoteId} inviato con successo via email a ${email}! (ID: ${res.messageId || "ok"})`;
      }
      return `Errore durante l'invio dell'email per il preventivo ${quote.quoteId}.`;
    }

    case "google_reviews_list": {
      const minRating = input.min_rating ? Number(input.min_rating) : undefined;
      // L'input è tipizzato Record<string, string>, ma per sicurezza accetta
      // anche il booleano nativo se un agente lo passa senza serializzarlo.
      const rawUnanswered: unknown = input.unanswered_only;
      const unansweredOnly =
        rawUnanswered === true || rawUnanswered === "true";
      const reviews = await listBusinessReviews({
        tenantId: context.tenantId || context.userId,
        minRating,
        unansweredOnly,
      });
      if (reviews === null) {
        return "Google Business Profile is not configured (or not reachable) for this account. Ask the user to connect the location (account/location id + access token) from the dashboard, then retry. No reviews were fabricated.";
      }
      return formatReviewsMarkdown(reviews);
    }

    case "google_reviews_reply": {
      const reviewId = sanitizeText(input.review_id || "", 200);
      const replyText = sanitizeText(input.reply_text || "", 2000);
      if (!reviewId || !replyText) {
        return "google_reviews_reply requires review_id and reply_text.";
      }
      const res = await replyToBusinessReview(
        context.tenantId || context.userId,
        reviewId,
        replyText,
      );
      return res.message;
    }

    case "finance_get_cashflow": {
      const filename = input.filename?.trim();
      const csvText =
        input.csv ||
        (filename && context.files?.[filename] ? context.files[filename] : undefined);
      if (filename && !csvText) {
        return `File "${filename}" not found. Available files: ${Object.keys(context.files || {}).join(", ") || "none"}`;
      }
      const summary = await getFinanceCashFlow({
        csvText,
        days: input.days ? Number(input.days) : 30,
      });
      return formatCashFlowMarkdown(summary);
    }

    case "finance_create_invoice": {
      const email = sanitizeText(input.client_email || "", MAX_LEAD_FIELD_LENGTH);
      if (!email || !isValidEmail(email)) {
        return `finance_create_invoice requires a valid client_email: "${email}"`;
      }
      let items: Array<{ description: string; quantity: number; unitPrice: number }> = [];
      try {
        const parsed =
          typeof input.items === "string" ? JSON.parse(input.items) : input.items;
        items = Array.isArray(parsed) ? parsed : [];
      } catch {
        return 'Invalid items JSON. Example: [{"description":"Consulenza","quantity":1,"unitPrice":500}]';
      }
      if (items.length === 0) {
        return "finance_create_invoice requires at least one line item in items.";
      }
      const invoice = createInvoice({
        clientName: sanitizeText(input.client_name || "Cliente", MAX_LEAD_FIELD_LENGTH),
        clientEmail: email,
        items,
        currency: input.currency || "EUR",
        taxRate: input.tax_rate ? Number(input.tax_rate) : undefined,
        dueDays: input.due_days ? Number(input.due_days) : 30,
        notes: input.notes ? sanitizeText(input.notes, 1000) : undefined,
      });
      return invoiceDownloadPayload(invoice);
    }

    case "finance_send_reminder": {
      const email = sanitizeText(input.client_email || "", MAX_LEAD_FIELD_LENGTH);
      if (!email || !isValidEmail(email)) {
        return `finance_send_reminder requires a valid client_email: "${email}"`;
      }
      return sendPaymentReminder({
        clientName: sanitizeText(input.client_name || "Cliente", MAX_LEAD_FIELD_LENGTH),
        clientEmail: email,
        invoiceId: input.invoice_id
          ? sanitizeText(input.invoice_id, 80)
          : undefined,
        amount: input.amount ? Number(input.amount) : undefined,
        currency: input.currency || "EUR",
        dueDate: input.due_date ? sanitizeText(input.due_date, 32) : undefined,
      });
    }

    case "hr_parse_cv": {
      const filename = input.filename?.trim();
      const cvText =
        input.cv_text ||
        (filename && context.files?.[filename] ? context.files[filename] : "");
      if (!cvText.trim()) {
        return filename
          ? `File "${filename}" not found. Available files: ${Object.keys(context.files || {}).join(", ") || "none"}`
          : "hr_parse_cv requires cv_text or filename of an uploaded CV.";
      }
      const parsed = parseCv(cvText);
      return `cv_analyzed\n\n${formatParsedCvMarkdown(parsed)}`;
    }

    case "hr_score_candidate": {
      const jd = input.job_description?.trim();
      if (!jd) return "hr_score_candidate requires job_description.";
      const filename = input.filename?.trim();
      const cvText =
        input.cv_text ||
        (filename && context.files?.[filename] ? context.files[filename] : undefined);
      const skills = input.skills
        ? input.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : undefined;
      const scored = scoreCandidate({ cvText, skills, jobDescription: jd });
      return formatCandidateScoreMarkdown(scored);
    }

    case "social_generate_calendar": {
      const topic = input.topic?.trim();
      if (!topic) return "social_generate_calendar requires a topic.";
      const calendar = generateEditorialCalendar({
        topic,
        brand: input.brand,
        platforms: input.platforms,
        postsCount: input.posts_count ? Number(input.posts_count) : undefined,
        language: input.language,
      });
      return formatEditorialCalendarMarkdown(calendar);
    }

    case "social_schedule_post": {
      const caption = input.caption?.trim();
      if (!caption) return "social_schedule_post requires caption.";
      const { filePayload } = schedulePost({
        platform: input.platform || "Instagram",
        scheduledAt: input.scheduled_at || new Date().toISOString(),
        caption,
        hashtags: input.hashtags,
      });
      return filePayload;
    }

    case "request_integration_connect": {
      const finalProvider = normalizeConnectProvider(input.provider);
      const reason = sanitizeText(input.reason || "", 200);
      if (!finalProvider) {
        // Provider sconosciuto: meglio un errore esplicito che una card che punta
        // a un endpoint di autorizzazione inesistente.
        return `request_integration_connect: provider "${sanitizeText(input.provider || "", 40)}" non supportato. Usa uno tra: ${CONNECT_PROVIDERS.join(", ")}.`;
      }
      // Return a structured marker that the frontend will render as an inline connect card
      // The LLM will see this result and should explain that the user can connect now.
      return JSON.stringify({
        type: "connection_required",
        provider: finalProvider,
        reason: reason || `Connect ${finalProvider} to enable real actions`,
        // Marker for frontend markdown parser as fallback
        marker: `[[CONNECT:${finalProvider}]]`,
      });
    }

    case "marketplace_add_to_cart": {
      const raw = sanitizeText(input.agent_slug || "", 120);
      if (!raw) return "marketplace_add_to_cart requires agent_slug (slug or agent name).";
      const authedUser = context.userId && context.userId !== "anonymous" ? context.userId : null;
      if (!authedUser) {
        return "marketplace_add_to_cart: sign-in required. The user must sign in before adding agents to the cart — invite them to sign in, then retry.";
      }
      // Risoluzione slug: esatto, poi fuzzy su slug/nome/shortName.
      const { getAgentBySlug, AGENTS } = await import("@/lib/agents");
      const norm = raw.toLowerCase().trim();
      let slug: string | null = null;
      const exact = getAgentBySlug(raw) ?? getAgentBySlug(norm);
      if (exact) {
        slug = exact.slug;
      } else {
        const normAlnum = norm.replace(/[^a-z0-9]/g, "");
        const hit = AGENTS.find((a) => {
          const candidates = [a.slug, a.name, a.shortName].filter(Boolean).map((s) => String(s).toLowerCase());
          return candidates.some((c) => c === norm || c.replace(/[^a-z0-9]/g, "") === normAlnum || c.includes(norm) || norm.includes(c));
        });
        if (hit) slug = hit.slug;
      }
      if (!slug) {
        const available = AGENTS.slice(0, 16).map((a) => `${a.name} (${a.slug})`).join(", ");
        return `marketplace_add_to_cart: agent "${raw}" not found. Ask the user which one they mean. Available: ${available}.`;
      }
      try {
        const { addToCart } = await import("@/lib/cart");
        await addToCart(authedUser, slug);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg === "already_owned") {
          return `marketplace_add_to_cart: the user already owns "${slug}" (active subscription) — no need to add it to the cart. Tell them it's already active.`;
        }
        return `marketplace_add_to_cart failed for "${slug}": ${msg.slice(0, 300)}`;
      }
      const added = getAgentBySlug(slug);
      return JSON.stringify({
        type: "cart_added",
        agent_slug: slug,
        agent_name: added?.name ?? slug,
        price: added?.price ?? "",
        marker: `[[CART:${slug}]]`,
      });
    }

    case "integration_disconnect": {
      const finalProvider = normalizeConnectProvider(input.provider);
      if (!finalProvider) {
        return `integration_disconnect: provider "${sanitizeText(input.provider || "", 40)}" non supportato. Usa uno tra: ${CONNECT_PROVIDERS.join(", ")}.`;
      }
      const authedUser = context.userId && context.userId !== "anonymous" ? context.userId : null;
      const tenant = authedUser ?? context.tenantId;
      if (!authedUser || !tenant) {
        return "integration_disconnect: sign-in required. The user must sign in before disconnecting integrations — invite them to sign in, then retry.";
      }
      try {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const admin = createAdminClient();
        if (!admin) return "integration_disconnect failed: database unavailable. Tell the user to disconnect from /dashboard/connections.";
        // Revoca best-effort lato provider (come la route /disconnect): fallimenti ignorati.
        try {
          const { getProvider } = await import("@/lib/integrations/registry");
          const { decryptMaybe } = await import("@/lib/integrations/encryption");
          const { data: existing } = await admin
            .from("tenant_integrations")
            .select("access_token")
            .eq("tenant_id", tenant)
            .eq("provider", finalProvider)
            .maybeSingle();
          const token = decryptMaybe((existing as { access_token?: string | null } | null)?.access_token ?? null);
          const adapter = getProvider(finalProvider as never) as { revokeToken?: (opts: { accessToken: string }) => Promise<void> } | undefined;
          if (token && adapter?.revokeToken) {
            try { await adapter.revokeToken({ accessToken: token }); } catch { /* non-fatal */ }
          }
        } catch { /* non-fatal */ }
        // Cancella la/le righe integrazione (match esatto + varianti google_*).
        const candidates = new Set<string>([finalProvider]);
        if (["gmail", "calendar", "sheets", "drive", "docs", "forms", "analytics"].includes(finalProvider)) {
          candidates.add(`google_${finalProvider === "gmail" ? "gmail" : finalProvider}`);
          if (finalProvider === "sheets") candidates.add("google_sheets");
          if (finalProvider === "drive") candidates.add("google_drive");
          if (finalProvider === "docs") candidates.add("google_docs");
          if (finalProvider === "forms") candidates.add("google_forms");
          if (finalProvider === "analytics") candidates.add("google_analytics");
        }
        let deleted = 0;
        for (const p of candidates) {
          const { data } = await admin.from("tenant_integrations").select("id").eq("tenant_id", tenant).eq("provider", p);
          const rows = (data ?? []) as Array<{ id: string }>;
          for (const r of rows) {
            const { error } = await admin.from("tenant_integrations").delete().eq("id", r.id);
            if (!error) {
              deleted++;
            } else {
              await admin
                .from("tenant_integrations")
                .update({ status: "disconnected", access_token: null, refresh_token: null, updated_at: new Date().toISOString() })
                .eq("id", r.id);
              deleted++;
            }
          }
        }
        // Tabelle dedicate: Shopify (per-negozio) e Google (OAuth Gmail/Calendar).
        if (finalProvider === "shopify") {
          try {
            const { listShopifyConnections, revokeShopifyConnection } = await import("@/lib/shopify/connections");
            const conns = await listShopifyConnections(tenant).catch(() => []);
            for (const c of conns) {
              if (c.connected) await revokeShopifyConnection(tenant, c.shopDomain).catch(() => {});
            }
            if (conns.length > 0) deleted += conns.filter((c) => c.connected).length;
          } catch { /* non-fatal */ }
        }
        if (["gmail", "calendar", "sheets", "drive", "docs", "forms", "analytics", "google"].includes(finalProvider)) {
          try {
            const { deleteGoogleConnection } = await import("@/lib/google/connections");
            await deleteGoogleConnection(tenant).catch(() => {});
            deleted++;
          } catch { /* non-fatal */ }
        }
        if (deleted === 0) {
          return `integration_disconnect: no active "${finalProvider}" connection found for this user. Tell them it's already disconnected — they can verify in /dashboard/connections.`;
        }
        return JSON.stringify({
          type: "integration_disconnected",
          provider: finalProvider,
          marker: `[[DISCONNECTED:${finalProvider}]]`,
        });
      } catch (e) {
        return `integration_disconnect failed for "${finalProvider}": ${(e instanceof Error ? e.message : String(e)).slice(0, 300)}`;
      }
    }

    // Solo alla ripresa dopo una pausa: negli altri giri risponde la route.
    case PLAN_TOOL_NAME:
      return PLAN_TOOL_RESULT;

    case "save_instruction":
    case "forget_instruction":
    case "create_schedule":
    case "install_skill": {
      const { executeAccountTool } = await import("./account-tools");
      return executeAccountTool(name, input, context);
    }

    default:
      return `Tool "${name}" is not implemented`;
  }
}
