import type { ChangelogEntry } from "@/lib/changelog";

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "2026-11-02",
    date: "November 2, 2026",
    isoDate: "2026-11-02",
    version: "v0.5.0",
    title: "Split-screen Auth, New Account Menu & Help Center",
    summary:
      "A complete overhaul of the authentication flow featuring dynamic sky visuals, improved account quick-settings, credit balance tracking, and the new interactive Help Center.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/getting-started/create-account",
      label: "Read Auth Documentation",
    },
    changes: [
      {
        text: "Introduced split-screen authentication experience with high-resolution 3D cloud visuals and direct Google OAuth login.",
        tag: "New",
      },
      {
        text: "Redesigned Account Menu with live credit counters, theme and background-style switcher, and direct Help Center access.",
        tag: "Improved",
      },
      {
        text: "Added dedicated Help Center with searchable FAQ categories and direct priority support escalation.",
        tag: "New",
      },
      {
        text: "Integrated cart preview and quick notifications directly into the dashboard and chat headers.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-10-28",
    date: "October 28, 2026",
    isoDate: "2026-10-28",
    version: "v0.4.8",
    title: "E-commerce Operations & Shopify Integration",
    summary:
      "Enhanced autonomous agent workflows for online merchants, including daily business reports, catalog sync, and order management.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/integrations/shopify",
      label: "Read Shopify Integration Guide",
    },
    changes: [
      {
        text: "Added two-click Shopify integration with store connection verification and webhook synchronizations.",
        tag: "New",
      },
      {
        text: "Business Manager Agent can now analyze live order flows, inventory stock levels, and revenue trends.",
        tag: "New",
      },
      {
        text: "Customer Support Agent now references real-time order history to answer customer inquiries accurately.",
        tag: "Improved",
      },
      {
        text: "Improved rate limiting and quota handling for external webhook listeners.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-10-15",
    date: "October 15, 2026",
    isoDate: "2026-10-15",
    version: "v0.4.0",
    title: "Multi-Agent Chat Interface & Autonomous Approvals",
    summary:
      "A redesigned workspace allowing you to interact with AI agents seamlessly, request file generations, and review pending autonomous action approvals.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/chat/using-chat",
      label: "Read Chat Documentation",
    },
    changes: [
      {
        text: "Redesigned chat pill interface with fluid file attachment previews and multi-modal voice inputs.",
        tag: "New",
      },
      {
        text: "Approval center inside dashboard to review agent-initiated actions (emails, refunds, inventory edits) before execution.",
        tag: "New",
      },
      {
        text: "Export completed agent workflows to Excel, PDF, or Word with one click.",
        tag: "New",
      },
      {
        text: "Resolved layout jump issues when virtual keyboard toggles on mobile browsers.",
        tag: "Fixed",
      },
    ],
  },
];

