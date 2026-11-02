import type { DocPage } from "@/lib/docs";
import { INTEGRATIONS } from "@/lib/integrations";

const activeIntegrations = INTEGRATIONS.filter((i) => i.available);
const upcomingIntegrations = INTEGRATIONS.filter((i) => !i.available);

export const INTEGRATIONS_PAGES: DocPage[] = [
  {
    slug: ["integrations", "overview"],
    title: "Integrations Overview",
    description: `Connect business software in 2 clicks. Explore ${activeIntegrations.length} currently active connectors and upcoming platforms.`,
    sectionId: "integrations",
    order: 1,
    headings: [
      { id: "two-click-connect", title: "Two-Click Authorization", level: 2 },
      { id: "active-connectors", title: "Active Integrations", level: 2 },
      { id: "security-standards", title: "Security & Encryption", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud allows you to integrate external software services without copy-pasting API keys or managing webhooks manually.",
      },
      {
        type: "heading",
        level: 2,
        title: "Two-Click Authorization",
        id: "two-click-connect",
      },
      {
        type: "paragraph",
        text: "Connections rely on standard OAuth 2.0 flows. You provide the target service domain (e.g. your myshopify.com URL or Google account), approve the granular permissions, and AgentCloud handles token rotation and session refresh automatically.",
      },
      {
        type: "heading",
        level: 2,
        title: "Active Integrations",
        id: "active-connectors",
      },
      {
        type: "integrations",
        items: activeIntegrations.map((i) => ({
          name: i.name,
          slug: i.brand,
          status: "available",
          description: i.description,
        })),
      },
      {
        type: "heading",
        level: 2,
        title: "Security & Encryption",
        id: "security-standards",
      },
      {
        type: "paragraph",
        text: "OAuth tokens are encrypted at rest with AES-256 and stored within isolated tenant vaults. Tokens are never exposed to client-side scripts or third-party tracking services.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Select a specific guide below to connect Shopify, Gmail, or Google Calendar.",
      },
    ],
  },
  {
    slug: ["integrations", "shopify"],
    title: "Connecting Shopify",
    description: "Link your Shopify store to enable product catalog lookups, real-time order inquiries, and inventory sync.",
    sectionId: "integrations",
    order: 2,
    headings: [
      { id: "requirements", title: "Requirements", level: 2 },
      { id: "connection-steps", title: "Connection Walkthrough", level: 2 },
      { id: "enabled-agent-tools", title: "Enabled Agent Tools", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The Shopify integration enables agents to read product catalogs, review customer orders, and assist buyers directly through automated channels.",
      },
      {
        type: "heading",
        level: 2,
        title: "Requirements",
        id: "requirements",
      },
      {
        type: "list",
        items: [
          "An active Shopify store (Development, Basic, Shopify, Advanced, or Plus).",
          "Admin access to approve app installation permissions.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Connection Walkthrough",
        id: "connection-steps",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Navigate to Integrations",
            body: "Go to agentcloud.agency/integrations or open Dashboard > Integrations.",
          },
          {
            title: "Click Connect Shopify",
            body: "Enter your store domain (e.g., your-store.myshopify.com) in the modal prompt.",
          },
          {
            title: "Approve Permissions in Shopify Admin",
            body: "Review requested read scopes (products, orders, customers) and click 'Install app'.",
          },
          {
            title: "Verification Complete",
            body: "You are redirected back to AgentCloud with the Shopify connector marked as 'Connected'.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Enabled Agent Tools",
        id: "enabled-agent-tools",
      },
      {
        type: "list",
        items: [
          "shopify_get_order: Look up order details, tracking status, and fulfillment state.",
          "shopify_search_products: Query live inventory, prices, variants, and product descriptions.",
          "shopify_create_draft_order: Prepare cart items for client confirmation.",
        ],
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Test your connection by asking Business Manager in chat to summarize yesterday's store sales.",
      },
    ],
  },
  {
    slug: ["integrations", "gmail"],
    title: "Connecting Gmail & Google Workspace",
    description: "Authorize Gmail to enable automated email drafting, inbox sorting, and support triage.",
    sectionId: "integrations",
    order: 3,
    headings: [
      { id: "scopes", title: "Requested Scopes", level: 2 },
      { id: "connection-steps", title: "Setup Walkthrough", level: 2 },
      { id: "safety-notes", title: "Draft Mode Guarantee", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Integrating Gmail gives agents the ability to read customer inquiries and compose ready-to-send draft responses.",
      },
      {
        type: "heading",
        level: 2,
        title: "Requested Scopes",
        id: "scopes",
      },
      {
        type: "paragraph",
        text: "AgentCloud requests the minimum necessary scopes to read email threads and create drafts. Outward messages can be restricted to draft-only mode.",
      },
      {
        type: "heading",
        level: 2,
        title: "Setup Walkthrough",
        id: "connection-steps",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Select Gmail Connector",
            body: "Open /integrations and click 'Connect' next to Gmail.",
          },
          {
            title: "Google Consent Screen",
            body: "Select your Google or Google Workspace account and authorize access.",
          },
          {
            title: "Activate Email Agent",
            body: "Assign the connection to Email Manager or Customer Support Agent.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Draft Mode Guarantee",
        id: "safety-notes",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Safety First",
          content: "By default, agents create drafts in your Gmail inbox rather than sending directly. You can review and hit 'Send' yourself, or enable auto-send for verified routines.",
        },
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Connect Google Calendar to enable coordinated appointment scheduling.",
      },
    ],
  },
  {
    slug: ["integrations", "google-calendar"],
    title: "Connecting Google Calendar",
    description: "Allow agents to check free/busy availability and schedule meetings seamlessly.",
    sectionId: "integrations",
    order: 4,
    headings: [
      { id: "overview", title: "Calendar Automation", level: 2 },
      { id: "setup", title: "How to Connect", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "With Google Calendar connected, your booking agent coordinates consultations and sends invitations without overlapping conflicts.",
      },
      {
        type: "heading",
        level: 2,
        title: "How to Connect",
        id: "setup",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Click Connect Calendar",
            body: "Find Google Calendar in /integrations and initiate OAuth.",
          },
          {
            title: "Choose Working Hours",
            body: "Define booking buffers and allowable appointment windows.",
          },
          {
            title: "Save Preferences",
            body: "The Calendar Booking agent immediately references your live calendar.",
          },
        ],
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Review how to revoke or renew connections at any time.",
      },
    ],
  },
  {
    slug: ["integrations", "slack-and-hubspot"],
    title: "Slack & HubSpot",
    description: "Status and configuration details for team collaboration in Slack and CRM sync with HubSpot.",
    sectionId: "integrations",
    order: 5,
    headings: [
      { id: "slack", title: "Slack Integration", level: 2 },
      { id: "hubspot", title: "HubSpot CRM", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Expand your agent coordination to internal messaging channels and customer relationship management.",
      },
      {
        type: "heading",
        level: 2,
        title: "Slack Integration",
        id: "slack",
      },
      {
        type: "paragraph",
        text: "Connect your Slack workspace to receive automated morning summaries, approval alert notifications, and trigger agent tasks directly from designated channels.",
      },
      {
        type: "heading",
        level: 2,
        title: "HubSpot CRM",
        id: "hubspot",
      },
      {
        type: "paragraph",
        text: "HubSpot integration enables contact enrichment, lead stage updates, and ticket syncing. Check the integration status badge on the marketplace for current rollout availability.",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Rollout Status",
          content: "Slack is currently available for workspace notifications. HubSpot connector is rolling out to enterprise pilot tiers.",
        },
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Browse our full catalog of supported and upcoming third-party connectors.",
      },
    ],
  },
  {
    slug: ["integrations", "catalog"],
    title: "All Supported Integrations Catalog",
    description: `Complete list of ${INTEGRATIONS.length} connectors and services recognized by AgentCloud.`,
    sectionId: "integrations",
    order: 6,
    headings: [
      { id: "active-list", title: "Available Now", level: 2 },
      { id: "upcoming-list", title: "Coming Soon", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Here is the authoritative catalog of all tools and platforms integrated or currently in development for AgentCloud.",
      },
      {
        type: "heading",
        level: 2,
        title: "Available Now",
        id: "active-list",
      },
      {
        type: "integrations",
        items: activeIntegrations.map((i) => ({
          name: i.name,
          slug: i.brand,
          status: "available",
          description: i.description,
        })),
      },
      {
        type: "heading",
        level: 2,
        title: "Coming Soon",
        id: "upcoming-list",
      },
      {
        type: "integrations",
        items: upcomingIntegrations.map((i) => ({
          name: i.name,
          slug: i.brand,
          status: "coming_soon",
          description: i.description,
        })),
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Learn how to disconnect or revoke access for any connected service.",
      },
    ],
  },
  {
    slug: ["integrations", "revoking-access"],
    title: "Revoking & Managing Access",
    description: "How to disconnect an integration, invalidate stored OAuth tokens, and erase credentials.",
    sectionId: "integrations",
    order: 7,
    headings: [
      { id: "disconnecting", title: "Disconnecting a Service", level: 2 },
      { id: "token-invalidation", title: "Token Invalidation", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "You can revoke access to any third-party service instantly with one click.",
      },
      {
        type: "heading",
        level: 2,
        title: "Disconnecting a Service",
        id: "disconnecting",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Integrations Page",
            body: "Go to /integrations or Dashboard > Integrations.",
          },
          {
            title: "Locate Connected Tool",
            body: "Find the active service card displaying the green 'Connected' badge.",
          },
          {
            title: "Click Disconnect",
            body: "Confirm the revocation prompt.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Token Invalidation",
        id: "token-invalidation",
      },
      {
        type: "paragraph",
        text: "When disconnected, AgentCloud immediately purges all stored access and refresh tokens from our database. Active agents immediately cease calls to that provider's endpoints.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Check out the Dashboard & Reports section to monitor ongoing activity.",
      },
    ],
  },
];

