/**
 * English version of the step-by-step guides in `./guides.ts`.
 * Every locale other than Italian falls back to these texts.
 */
import type { IntegrationGuide } from "./guides";

const GOOGLE_UNVERIFIED = "If Google shows “unverified app”: click Advanced → Go to AgentCloud to continue safely.";

export const INTEGRATION_GUIDES_EN: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Connect your store: the agent reads products, creates carts and checks orders.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "Keep your store address handy: e.g. your-store.myshopify.com. You must be a store admin." },
      { title: "Connect", desc: "Click Connect → enter the domain → authorize on Shopify (one click)." },
      { title: "Try it", desc: "Come back here: you'll see Connected. Ask the agent: find a product or create a cart." },
    ],
    needHelp: "If you see an error, check the domain and that the AgentCloud app is approved.",
  },
  github: {
    provider: "github",
    whatItDoes: "Connect GitHub: the agent reads repos, PRs and issues.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "You need a GitHub account. Sign in to github.com before connecting." },
      { title: "Connect", desc: "Click Connect → authorize AgentCloud on GitHub → come back here." },
      { title: "Try it", desc: "Connected. Ask: list my repos or create an issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Connect ClickUp: the agent creates tasks and organizes your projects.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You need a ClickUp account: the Free plan works too. Sign in to clickup.com first." },
      { title: "Connect", desc: "Click Connect → choose the Workspace to authorize → come back here." },
      { title: "Try it", desc: "Connected. Ask: create a test task in my space." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Connect Asana: the agent creates tasks and updates projects.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You need an Asana account. Sign in to app.asana.com first." },
      { title: "Connect", desc: "Click Connect → authorize AgentCloud on Asana → come back here." },
      { title: "Try it", desc: "Connected. Ask: create a test task in my project." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Connect your email: the agent reads, sorts and drafts replies.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "Use your Google account. No password to copy." },
      { title: "Connect", desc: "Click Connect Google → allow Gmail and Calendar (Google screen)." },
      { title: "Try it", desc: "You'll see the connected email. Ask: sort today's emails." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Connect your calendar: the agent books meetings and checks availability.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "Same Google account as Gmail. One account is enough." },
      { title: "Connect", desc: "Click Connect Google → allow calendar access." },
      { title: "Try it", desc: "Connected. Try: add an event tomorrow at 3 pm." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Connect your CRM: the agent reads and creates contacts.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You need a HubSpot account (free works). Sign in first." },
      { title: "Connect", desc: "Click Connect → choose the HubSpot account → authorize." },
      { title: "Try it", desc: "Connected. Ask Lead Capture: create a test contact." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Connect your Notion pages: the agent reads, creates and updates documents.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "Open Notion and have your workspace ready." },
      { title: "Connect", desc: "Click Connect → select the pages to share → allow." },
      { title: "Try it", desc: "Connected. Ask: create a note in Notion with today's summary." },
    ],
    needHelp: "If you don't see any pages, share them with the AgentCloud integration in Notion.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Connect Google Sheets: the agent reads, writes and builds reports.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "A Google account. No files to upload." },
      { title: "Connect", desc: "Click Connect → allow Sheets (spreadsheets) on Google." },
      { title: "Try it", desc: "Connected. Try: read the last row of my sales sheet." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Connect Slack: the agent sends notifications to your team.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You must be an admin or allowed to add apps on Slack." },
      { title: "Connect", desc: "Click Connect → choose the workspace → authorize the bot." },
      { title: "Try it", desc: "Connected. Ask: tell the team on Slack about the new lead." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Connect Google Drive: the agent finds your files and reads their content.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "A Google account. No files to upload." },
      { title: "Connect", desc: "Click Connect → authorize Google Drive. You'll see two items: reading files and creating files." },
      { title: "Try it", desc: "Connected. Ask: find my budget document and summarize it." },
    ],
    needHelp: "If a file doesn't show up, check that it isn't in the trash and that the agent has read permission.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Connect Airtable: the agent reads your bases, tables and records.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "An Airtable account. At least one base must be shared with the integration." },
      { title: "Connect", desc: "Click Connect → authorize on Airtable → choose the bases to share." },
      { title: "Try it", desc: "Connected. Ask: how many tables does my CRM base have? Then: list the records with Status: Open." },
    ],
    needHelp: "If a base doesn't appear, remember it must be shared with the integration: open the base → Share → add the integration.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Connect Trello: the agent reads your boards and cards, with due dates.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "A Trello account. Nothing to prepare: just authorize." },
      { title: "Connect", desc: "Click Connect → authorize on Trello → Allow. The connection lasts 30 days." },
      { title: "Try it", desc: "Connected. Ask: which boards do I have? Then: list the cards due this week." },
    ],
    needHelp: "The Trello token expires after 30 days and doesn't renew on its own: when the agent tells you the connection has expired, click Connect again.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Connect WooCommerce: the agent reads your store's products, orders and customers.",
    time: "3 min",
    steps: [
      {
        title: "Prepare",
        desc: "Two checks, otherwise it won't start. 1) Settings → Permalinks: pick anything other than “Plain”, otherwise the authorization address doesn't exist and WooCommerce answers 404. 2) Approve as a store Administrator or Shop Manager: with a lower role WooCommerce says “you don't have permission” and shows nothing.",
      },
      {
        title: "Connect",
        desc: "Paste ONLY your store's domain below (https://your-store.com, without /wp-admin) and press the button. You'll be taken to WooCommerce, where you'll see «AgentCloud would like to connect to your store» with read-only permissions: check that the domain www.agentcloud.agency appears below it and press Approve. You don't type any key here: WooCommerce generates the credentials and sends them to us after approval.",
      },
      { title: "Try it", desc: "Connected. Ask: which orders are processing? Then: list the out-of-stock products. If the card stays on “Approval received”, reload: the credentials arrive with a separate request." },
    ],
    needHelp: "If the authorization screen doesn't appear: check the permalinks (Settings → Permalinks, not “Plain”) and the approver's role (Administrator or Shop Manager required). If approval goes through but the card stays pending, the credentials haven't arrived yet: reload the page.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Connect Mailchimp: the agent reads your audiences, stats and campaigns.",
    time: "2 min",
    steps: [
      {
        title: "Prepare",
        desc: "In Mailchimp open Account → Extras → OAuth2 → register an integration. Copy the API Key and Client Secret.",
      },
      { title: "Connect", desc: "Click Connect → authorize on Mailchimp. No paid plan needed." },
      { title: "Try it", desc: "Connected. Ask: how many people are in my audience? Then: how did the last campaign do?" },
    ],
    needHelp: "If an audience doesn't appear, the OAuth2 integration needs Read-Write permissions. Contacts only with explicit consent; scheduling and sending campaigns always ask for approval in chat and are blocked if the compliance check is red.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Connect Google Docs: the agent creates documents and adds content and tables.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "You need a Google account. No files to upload." },
      { title: "Connect", desc: "Click Connect → allow Docs (only files created by the app and the ones you open). No access to your whole Drive." },
      { title: "Try it", desc: "Connected. Ask: create a document with today's report. From the chat you can also save a file with “Save to Google Docs”." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Connect Google Forms: the agent creates lead forms, adds questions and reads responses.",
    time: "1 min",
    steps: [
      { title: "Prepare", desc: "You need a Google account. Think about the form's title and questions." },
      { title: "Connect", desc: "Click Connect → allow Forms and Responses (read-only for responses)." },
      { title: "Try it", desc: "Connected. Ask: create a contact form with name, email and message. Every form includes the privacy notice." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Connect Google Analytics: the agent reads traffic, top pages and conversions (read-only).",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You need a Google account with access to a GA4 property. Open analytics.google.com to check." },
      { title: "Connect", desc: "Click Connect → allow reading Analytics data (read-only, no changes)." },
      { title: "Try it", desc: "Connected. Ask: which properties can you see? Then: how was traffic over the last 28 days?" },
    ],
    needHelp: "If you don't see any properties, the connected Google account needs access to the property in GA4 (Admin → Access management). Only aggregated data is shown.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Connect Outlook: the agent reads email, drafts replies and manages your Microsoft calendar.",
    time: "2 min",
    steps: [
      { title: "Prepare", desc: "You need a Microsoft account (a free outlook.com one works too). Sign in to outlook.com before connecting." },
      { title: "Connect", desc: "Click Connect → sign in with Microsoft → allow Mail and Calendar (only these, no files). You can connect it even if you already use Microsoft 365 for documents: they are two separate consents." },
      { title: "Try it", desc: "Connected. Ask: do I have unread emails? Then: create an event tomorrow at 3 pm. Sending email always asks for your approval in chat." },
    ],
    needHelp: "If you see a permissions error, connect Microsoft Outlook from this page (Microsoft 365 for files isn't enough). If Microsoft asks for admin consent, your tenant requires it: ask your IT admin.",
  },
};
