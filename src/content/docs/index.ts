import type { DocPage, DocSection } from "@/lib/docs";

export const DOC_SECTIONS: DocSection[] = [
  {
    id: "getting-started",
    title: "Getting started",
    description: "Learn what AgentCloud is and deploy your first agent in under 5 minutes.",
    iconName: "rocket",
    order: 1,
  },
  {
    id: "agents",
    title: "Agents & Automation",
    description: "Explore the marketplace, autonomous execution schedules, and approval workflows.",
    iconName: "bot",
    order: 2,
  },
  {
    id: "chat",
    title: "Chat & Workspace",
    description: "Interact with agents, generate documents, and handle multi-step tasks.",
    iconName: "message-square",
    order: 3,
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Connect your business tools (Shopify, Gmail, Slack, Calendar) in two clicks.",
    iconName: "plug",
    order: 4,
  },
  {
    id: "dashboard",
    title: "Dashboard & Reports",
    description: "Monitor agent runs, export Excel/PDF reports, and track business ROI.",
    iconName: "layout-dashboard",
    order: 5,
  },
  {
    id: "billing",
    title: "Account & Billing",
    description: "Manage subscription tiers, credits, payment methods, and invoice downloads.",
    iconName: "credit-card",
    order: 6,
  },
  {
    id: "security",
    title: "Security & Privacy",
    description: "Data isolation, least-privilege scoping, GDPR compliance, and encryption.",
    iconName: "shield-check",
    order: 7,
  },
  {
    id: "apps",
    title: "Apps & Tools",
    description: "Desktop apps, mobile clients, CLI tools, and browser extensions.",
    iconName: "laptop",
    order: 8,
  },
  {
    id: "faq",
    title: "FAQ",
    description: "Frequently asked questions about AgentCloud architecture and usage.",
    iconName: "help-circle",
    order: 9,
  },
];

export const DOC_PAGES: DocPage[] = [
  // Getting Started
  {
    slug: ["getting-started", "what-is-agentcloud"],
    title: "What is AgentCloud",
    description: "An overview of AgentCloud, our architecture, and how autonomous AI agents transform operations.",
    sectionId: "getting-started",
    order: 1,
    headings: [
      { id: "overview", title: "Platform Overview", level: 2 },
      { id: "key-capabilities", title: "Key Capabilities", level: 2 },
      { id: "architecture", title: "How Agents Operate", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud is a managed platform designed to deploy autonomous AI agents that handle operational workflows, customer communications, data reporting, and store operations without requiring code.",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Autonomous vs Reactive",
          content: "Unlike standard chatbots that only answer questions, AgentCloud agents execute verified tasks across your third-party tools such as Shopify, Google Workspace, and Slack.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Platform Overview",
        id: "overview",
      },
      {
        type: "paragraph",
        text: "Businesses connect their existing software stack and activate specialized agents from our curated marketplace. Agents run 24/7 or on scheduled intervals with deterministic safety checks.",
      },
      {
        type: "heading",
        level: 2,
        title: "Key Capabilities",
        id: "key-capabilities",
      },
      {
        type: "list",
        items: [
          "Curated Agent Marketplace: Pre-trained specialists in sales, customer support, data analysis, and marketing.",
          "Two-Click Tool Integrations: Secure OAuth connections with least-privilege permission grants.",
          "Deterministic Human-in-the-Loop: Critical actions require your explicit approval before execution.",
          "Rich Artifact Exports: Auto-generation of professional spreadsheets (.xlsx), slides (.pptx), and PDFs.",
        ],
      },
      {
        type: "heading",
        level: 3,
        title: "How Agents Operate",
        id: "architecture",
      },
      {
        type: "paragraph",
        text: "Agents use state machines and tool calling to observe inputs, evaluate business rules, compose actions, and log verified outputs with detailed audit trails in your dashboard.",
      },
    ],
  },
  {
    slug: ["getting-started", "create-account"],
    title: "Creating your Account",
    description: "Step-by-step instructions on signing up via Google or email and setting up your workspace.",
    sectionId: "getting-started",
    order: 2,
    headings: [
      { id: "signup-options", title: "Signup Options", level: 2 },
      { id: "quick-steps", title: "Step-by-step Setup", level: 2 },
      { id: "workspace-config", title: "Workspace Configuration", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Creating an AgentCloud account takes less than 60 seconds. Every new workspace starts with complimentary credits to test agents immediately.",
      },
      {
        type: "heading",
        level: 2,
        title: "Signup Options",
        id: "signup-options",
      },
      {
        type: "paragraph",
        text: "You can sign up using Google OAuth for instant 1-click access or sign up with your business email address and secure magic link or password authentication.",
      },
      {
        type: "heading",
        level: 2,
        title: "Step-by-step Setup",
        id: "quick-steps",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Visit Signup Page",
            body: "Navigate to agentcloud.agency/signup or click 'Sign Up' in the top navigation bar.",
          },
          {
            title: "Authenticate",
            body: "Choose 'Continue with Google' or enter your work email to receive verification instructions.",
          },
          {
            title: "Select your Primary Goal",
            body: "Choose whether you are focusing on E-commerce, Customer Support, or Operations to pre-configure your agent workspace.",
          },
        ],
      },
    ],
  },
  {
    slug: ["getting-started", "first-agent"],
    title: "Deploy your First Agent in 5 Minutes",
    description: "A fast-track walkthrough to activate an agent, connect tools, and execute your first workflow.",
    sectionId: "getting-started",
    order: 3,
    headings: [
      { id: "prerequisites", title: "Prerequisites", level: 2 },
      { id: "activation-walkthrough", title: "Activation Walkthrough", level: 2 },
      { id: "verifying-runs", title: "Verifying the First Run", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "In this guide, you will deploy a pre-configured agent, verify its tool access, and inspect its first automated activity.",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open the Marketplace",
            body: "Browse through available agent specialists at /agents and click on an agent card (e.g. Business Manager).",
          },
          {
            title: "Click Activate Agent",
            body: "Press 'Activate' to add the agent to your active workspace inventory.",
          },
          {
            title: "Link Tools",
            body: "If the agent interacts with Shopify or Gmail, click 'Connect' to authorize permissions.",
          },
          {
            title: "Initiate your First Command",
            body: "Jump into the Chat or Dashboard and request your first summary or report.",
          },
        ],
      },
    ],
  },
  // Agents
  {
    slug: ["agents", "marketplace-overview"],
    title: "Agent Marketplace & Categories",
    description: "Browse pre-built agents across sales, operations, support, and custom skill extensions.",
    sectionId: "agents",
    order: 1,
    headings: [
      { id: "categories", title: "Agent Categories", level: 2 },
      { id: "skills-and-prompts", title: "Skills and Custom Prompts", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The AgentCloud marketplace features tested agents ready for direct deployment across 7 primary industry categories.",
      },
      {
        type: "heading",
        level: 2,
        title: "Agent Categories",
        id: "categories",
      },
      {
        type: "list",
        items: [
          "Business & Operations: Executive reporting, schedule orchestration, team coordination.",
          "Marketing & Sales: Lead qualification, outbound sequencing, campaign monitoring.",
          "Customer Service: Multilingual ticket response, refund verification, tracking lookups.",
          "E-commerce & Finance: Inventory reorder alerts, daily store P&L summaries, cart abandonment analysis.",
        ],
      },
    ],
  },
  {
    slug: ["agents", "autonomous-schedules"],
    title: "Autonomous Schedules & Approvals",
    description: "How agents execute recurring tasks in the background and pause for your explicit sign-off.",
    sectionId: "agents",
    order: 2,
    headings: [
      { id: "schedules", title: "Configuring Recurring Schedules", level: 2 },
      { id: "approvals", title: "Human Approval Gatekeeper", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Agents can run autonomously on cron cadences (e.g., daily at 08:00 AM) to analyze metrics and prepare pending tasks.",
      },
      {
        type: "callout",
        callout: {
          type: "warning",
          title: "Safety Guarantee",
          content: "High-stakes operations (such as issuing customer refunds, deleting items, or sending external emails) can be held in an approval queue for human review.",
        },
      },
    ],
  },
  // Chat
  {
    slug: ["chat", "using-chat"],
    title: "Using the Chat Interface",
    description: "Interact directly with active agents, share files, and receive actionable responses.",
    sectionId: "chat",
    order: 1,
    headings: [
      { id: "chat-overview", title: "Chat Capabilities", level: 2 },
      { id: "file-generation", title: "Document & File Generation", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The AgentCloud chat workspace connects you with your deployed agents in real time. Beyond standard conversation, agents generate downloadable reports and propose executable actions.",
      },
      {
        type: "heading",
        level: 2,
        title: "Document & File Generation",
        id: "file-generation",
      },
      {
        type: "paragraph",
        text: "Ask agents to summarize data into structured Excel workbooks, Word briefs, or PDF documents. All files are rendered on-the-fly and stored securely in your dashboard files panel.",
      },
    ],
  },
  // Integrations
  {
    slug: ["integrations", "overview"],
    title: "Integrations Overview",
    description: "Connect external SaaS platforms with granular security scopes and instant revocation.",
    sectionId: "integrations",
    order: 1,
    headings: [
      { id: "supported-apps", title: "Supported Platforms", level: 2 },
      { id: "security-scopes", title: "OAuth & Token Security", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud features one-click and two-click integrations across common enterprise and e-commerce software.",
      },
      {
        type: "integrations",
        items: [
          {
            name: "Shopify",
            slug: "shopify",
            status: "available",
            description: "Sync orders, inventory, products, and customer communications.",
          },
          {
            name: "Gmail & Google Workspace",
            slug: "google",
            status: "available",
            description: "Read threads, draft contextual replies, and organize inbox labels.",
          },
          {
            name: "Google Calendar",
            slug: "google-calendar",
            status: "available",
            description: "Check availability, schedule appointments, and coordinate team meetings.",
          },
          {
            name: "Slack",
            slug: "slack",
            status: "available",
            description: "Send alerts, summarize channel discussions, and trigger agent jobs.",
          },
          {
            name: "HubSpot",
            slug: "hubspot",
            status: "coming_soon",
            description: "CRM contact enrichment, deal pipeline updates, and activity logging.",
          },
        ],
      },
    ],
  },
  // Dashboard & Reports
  {
    slug: ["dashboard", "activity-and-reports"],
    title: "Dashboard & Activity Reports",
    description: "Track execution history, download generated files, and monitor agent performance.",
    sectionId: "dashboard",
    order: 1,
    headings: [
      { id: "metrics", title: "Live Activity Stream", level: 2 },
      { id: "export-formats", title: "Exporting Reports", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The Dashboard provides a unified overview of all agent runs, background cron triggers, error rates, and credit usage.",
      },
    ],
  },
  // Billing
  {
    slug: ["billing", "plans-and-credits"],
    title: "Plans, Pricing & Credits",
    description: "Understand our pricing model, credit consumption, and subscription management.",
    sectionId: "billing",
    order: 1,
    headings: [
      { id: "plans", title: "Subscription Tiers", level: 2 },
      { id: "credits", title: "How Credits Work", level: 2 },
      { id: "refunds", title: "Cancellation & Refunds", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud offers transparent pricing with monthly or annual plans. Workflows consume credits proportional to agent processing and tool API operations.",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Refund Policy",
          content: "We provide hassle-free refunds according to our policy. Review our dedicated refunds page for full terms.",
        },
      },
    ],
  },
  // Security
  {
    slug: ["security", "data-privacy"],
    title: "Data Isolation & Privacy",
    description: "Our security architecture, encryption standards, GDPR adherence, and data retention policies.",
    sectionId: "security",
    order: 1,
    headings: [
      { id: "isolation", title: "Tenant Data Isolation", level: 2 },
      { id: "encryption", title: "Encryption in Transit & at Rest", level: 2 },
      { id: "gdpr", title: "GDPR & Data Ownership", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Your company data is never used to train global AI models without consent. All communications run over TLS 1.3 and database records are isolated per tenant with row-level security.",
      },
    ],
  },
  // Apps & Tools
  {
    slug: ["apps", "ecosystem"],
    title: "Apps, CLI & Extensions",
    description: "Extend AgentCloud across your desktop, command line, and browser workflow.",
    sectionId: "apps",
    order: 1,
    headings: [
      { id: "clients", title: "Supported Clients", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud is accessible on the web and expanding to native desktop clients, command line tools, and browser extensions.",
      },
      {
        type: "table",
        table: {
          headers: ["Client", "Platform", "Status"],
          rows: [
            ["Web Platform", "All modern browsers", "Available Now"],
            ["Desktop App", "macOS & Windows", "Coming Soon"],
            ["CLI Tool", "Terminal (npm/curl)", "Coming Soon"],
            ["Browser Extension", "Chrome & Brave", "Coming Soon"],
            ["Mobile App", "iOS & Android", "Coming Soon"],
          ],
        },
      },
    ],
  },
  // FAQ
  {
    slug: ["faq", "common-questions"],
    title: "Frequently Asked Questions",
    description: "Quick answers to common questions about setup, safety, and integration requirements.",
    sectionId: "faq",
    order: 1,
    headings: [
      { id: "general", title: "General Questions", level: 2 },
      { id: "technical", title: "Technical Questions", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Here are the most common questions regarding AgentCloud. If you cannot find what you need, reach out to our team at info@agentcloud.agency.",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Shared Knowledge Base",
          content: "These FAQ entries are kept synchronized with our main homepage and interactive Help Center.",
        },
      },
    ],
  },
];

export function getAllDocPages(): DocPage[] {
  return DOC_PAGES;
}

export function getDocPageBySlug(slug: string[]): DocPage | undefined {
  const path = slug.join("/");
  return DOC_PAGES.find((p) => p.slug.join("/") === path);
}

export function getDocSections(): DocSection[] {
  return [...DOC_SECTIONS].sort((a, b) => a.order - b.order);
}

export function getPagesForSection(sectionId: string): DocPage[] {
  return DOC_PAGES.filter((p) => p.sectionId === sectionId).sort(
    (a, b) => a.order - b.order,
  );
}

export function getAdjacentDocPages(currentSlug: string[]): {
  prev?: DocPage;
  next?: DocPage;
} {
  const currentPath = currentSlug.join("/");
  const index = DOC_PAGES.findIndex((p) => p.slug.join("/") === currentPath);
  if (index === -1) return {};
  return {
    prev: index > 0 ? DOC_PAGES[index - 1] : undefined,
    next: index < DOC_PAGES.length - 1 ? DOC_PAGES[index + 1] : undefined,
  };
}

export function searchDocs(query: string): DocPage[] {
  if (!query || query.trim().length === 0) return [];
  const q = query.toLowerCase().trim();
  return DOC_PAGES.filter((page) => {
    if (page.title.toLowerCase().includes(q)) return true;
    if (page.description.toLowerCase().includes(q)) return true;
    if (page.headings.some((h) => h.title.toLowerCase().includes(q))) return true;
    return false;
  });
}

