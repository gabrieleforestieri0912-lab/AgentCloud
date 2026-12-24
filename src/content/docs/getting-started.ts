import type { DocPage } from "@/lib/docs";
import { TRIAL } from "@/lib/plans";
import { TRIAL_CREDITS } from "@/lib/billing/trial";


export const GETTING_STARTED_PAGES: DocPage[] = [
  {
    slug: ["getting-started", "what-is-agentcloud"],
    title: "What is AgentCloud",
    description: "An overview of AgentCloud architecture, autonomous AI agents, and how operations are automated without code.",
    sectionId: "getting-started",
    order: 1,
    headings: [
      { id: "overview", title: "Platform Overview", level: 2 },
      { id: "autonomous-vs-chatbots", title: "Autonomous Agents vs Chatbots", level: 2 },
      { id: "how-it-works", title: "How It Works in 3 Steps", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud is a specialized platform that deploys autonomous AI agents to manage e-commerce, customer communications, marketing operations, and daily reporting without requiring technical setup.",
      },
      {
        type: "heading",
        level: 2,
        title: "Platform Overview",
        id: "overview",
      },
      {
        type: "paragraph",
        text: "Instead of generic language model prompts, AgentCloud pairs pre-trained AI agents with native tool connectors (Shopify, Google Workspace, Slack, calendars). Agents execute concrete tasks, analyze live metrics, and draft actionable business artifacts.",
      },
      {
        type: "heading",
        level: 2,
        title: "Autonomous Agents vs Chatbots",
        id: "autonomous-vs-chatbots",
      },
      {
        type: "table",
        table: {
          headers: ["Capability", "Standard Chatbots", "AgentCloud Autonomous Agents"],
          rows: [
            ["Tool Interaction", "Read-only text answers", "Executes verified actions in connected apps"],
            ["Trigger Modes", "User must manually prompt every time", "Runs on scheduled cron intervals or live webhooks"],
            ["Safety & Approvals", "Unchecked automated outputs", "Deterministic human-in-the-loop review queue"],
            ["Deliverables", "Markdown text in chat", "Downloadable Excel spreadsheets, PDFs, and slide decks"],
          ],
        },
      },
      {
        type: "heading",
        level: 2,
        title: "How It Works in 3 Steps",
        id: "how-it-works",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Select an Agent Specialist",
            body: "Choose an agent from our curated marketplace tailored to customer support, sales management, or inventory tracking.",
          },
          {
            title: "Connect your Tools",
            body: "Grant permissions in two clicks via secure OAuth (Shopify store, Gmail inbox, or Google Calendar).",
          },
          {
            title: "Set Schedules and Goals",
            body: "Let your agent generate morning business summaries, track abandoned checkouts, or resolve incoming customer tickets.",
          },
        ],
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Complete Control",
          content: "You retain full authority. Critical actions like customer refunds or external mass emails always request your confirmation before execution.",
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
        text: "Create your free account or proceed to the 5-minute setup guide to deploy your first agent.",
      },
    ],
  },
  {
    slug: ["getting-started", "create-account"],
    title: "Creating your Account",
    description: "Sign up via Google OAuth or email, select your business workspace, and start with instant free credits.",
    sectionId: "getting-started",
    order: 2,
    headings: [
      { id: "authentication-methods", title: "Authentication Methods", level: 2 },
      { id: "signup-walkthrough", title: "Step-by-Step Registration", level: 2 },
      { id: "workspace-defaults", title: "Workspace Configuration", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Setting up an account requires no credit card. New accounts automatically receive instant evaluation credits to start chatting with agents right away.",
      },
      {
        type: "heading",
        level: 2,
        title: "Authentication Methods",
        id: "authentication-methods",
      },
      {
        type: "list",
        items: [
          "Continue with Google: Instant 1-click authentication using your Google or Google Workspace credentials.",
          "Work Email & Password: Sign up with any valid email address and secure password.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Step-by-Step Registration",
        id: "signup-walkthrough",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Registration Page",
            body: "Go to agentcloud.agency/signup or click 'Sign Up' in the header navigation.",
          },
          {
            title: "Choose Auth Provider",
            body: "Select 'Continue with Google' for fastest setup or enter your email address.",
          },
          {
            title: "Confirm Your Email",
            body: "If using standard email signup, click the verification link sent directly to your inbox.",
          },
          {
            title: "Access the Workspace",
            body: "You are immediately redirected to the AgentCloud workspace with your trial allocation active.",
          },
        ],
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Data Sovereignty",
          content: "Your user profile and workspace configurations are stored strictly within isolated databases with row-level security.",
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
        text: "After logging in, deploy your first agent or explore the pre-built marketplace catalog.",
      },
    ],
  },
  {
    slug: ["getting-started", "first-agent"],
    title: "Deploy your First Agent in 5 Minutes",
    description: "A fast-track tutorial to activate a pre-configured agent, verify tool permissions, and run an initial task.",
    sectionId: "getting-started",
    order: 3,
    headings: [
      { id: "prerequisites", title: "Prerequisites", level: 2 },
      { id: "step-by-step", title: "5-Minute Quickstart", level: 2 },
      { id: "verifying-output", title: "Verifying Activity Output", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Follow these rapid steps to activate your first agent specialist and run an automated workflow.",
      },
      {
        type: "heading",
        level: 2,
        title: "Prerequisites",
        id: "prerequisites",
      },
      {
        type: "list",
        items: [
          "An active AgentCloud account.",
          "Access to the tool you want the agent to interact with (e.g., Shopify store URL or Gmail account).",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "5-Minute Quickstart",
        id: "step-by-step",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Navigate to the Marketplace",
            body: "Visit /agents and browse available specialists (e.g. Business Manager or Customer Support Agent).",
          },
          {
            title: "Click Activate Agent",
            body: "Open the agent details page and click 'Activate' to attach the agent to your workspace.",
          },
          {
            title: "Grant Tool Access",
            body: "Click 'Connect' on the tool panel to link Shopify, Google Workspace, or Slack in 2 clicks.",
          },
          {
            title: "Send your First Prompt",
            body: "Navigate to /chat, select your active agent, and send an initial command such as 'Summarize my recent orders'.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Verifying Activity Output",
        id: "verifying-output",
      },
      {
        type: "paragraph",
        text: "Once executed, the agent responds in chat and logs the action in your Dashboard activity stream with timestamped tool execution data.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Configure a recurring daily schedule or connect additional tools in the Integrations settings.",
      },
    ],
  },
  {
    slug: ["getting-started", "free-plan-and-trial"],
    title: "Free Plan & 7-Day Trial",
    description: "Understand the free daily message allowance, trial limits, token quotas, and how quotas reset automatically.",
    sectionId: "getting-started",
    order: 4,
    headings: [
      { id: "daily-free-messages", title: "Daily Free Messages", level: 2 },
      { id: "trial-allocation", title: "7-Day Free Trial", level: 2 },
      { id: "quota-reset", title: "Midnight Quota Reset", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Every new account starts with a 7-day free trial of all agents. After that it stays on the Free plan, with the assistant and a daily message allowance.",
      },
      {
        type: "heading",
        level: 2,
        title: "Free Trial",
        id: "free-trial",
      },
      {
        type: "paragraph",
        text: "Every new account starts a 7-day free trial with every feature and 1,000 credits (1 credit = 1 message to an agent). Credits are shared across all agents and no payment method is required. When the trial ends, your account moves to the Free plan: you can keep messaging the assistant, with 50 credits a day. To use the other agents, choose a plan.",
      },
      {
        type: "heading",
        level: 2,
        title: "7-Day Free Trial",
        id: "trial-allocation",
      },
      {
        type: "paragraph",
        text: `The ${TRIAL.days}-day free trial gives full access to every agent and ${TRIAL_CREDITS.toLocaleString("en-US")} credits (1 credit = 1 agent message), with no card required.`,
      },
      {
        type: "callout",
        callout: {
          type: "warning",
          title: "Trial Expiration",
          content: "When the 7-day trial ends there are no charges. The assistant stays available with 50 credits a day; upgrade to Basic, Pro, or Max to use the other agents again.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Midnight Quota Reset",
        id: "quota-reset",
      },
      {
        type: "paragraph",
        text: "On the Free plan, the daily messages reset every night at 00:00 UTC. The chat shows how many you have left and when they come back.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Review our Plans & Pricing guide when your team is ready for unlimited conversations and multi-agent coordination.",
      },
    ],
  },
  {
    slug: ["getting-started", "how-to-read-the-changelog"],
    title: "How to Read the Changelog",
    description: "Understand release cadence, tag definitions (New, Improved, Fixed, Security, Coming soon), and RSS notifications.",
    sectionId: "getting-started",
    order: 5,
    headings: [
      { id: "release-cadence", title: "Release Cadence", level: 2 },
      { id: "tags-guide", title: "Release Tags Explained", level: 2 },
      { id: "stay-updated", title: "Staying Informed (RSS)", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The AgentCloud Changelog tracks all platform enhancements, agent updates, connector rollouts, and infrastructure hardening.",
      },
      {
        type: "heading",
        level: 2,
        title: "Release Cadence",
        id: "release-cadence",
      },
      {
        type: "paragraph",
        text: "Updates are published continuously and bundled into formal weekly release notes every Monday. Each entry features an immutable anchor link (/changelog#YYYY-MM-DD).",
      },
      {
        type: "heading",
        level: 2,
        title: "Release Tags Explained",
        id: "tags-guide",
      },
      {
        type: "table",
        table: {
          headers: ["Tag", "Badge Color", "Meaning & User Impact"],
          rows: [
            ["New", "Green", "New features, newly activated agent specialists, or net-new UI interfaces."],
            ["Improved", "Blue", "Performance optimizations, expanded model context, or smoother workflow steps."],
            ["Fixed", "Orange", "Bug resolutions, UI alignment corrections, or browser-specific fixes."],
            ["Security", "Purple", "Authentication enhancements, token encryption upgrades, and audit protections."],
            ["Coming soon", "Gray", "Architectural previews for upcoming platforms and developer tooling."],
          ],
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Staying Informed (RSS)",
        id: "stay-updated",
      },
      {
        type: "paragraph",
        text: "Subscribe directly to our standard RSS 2.0 feed at /changelog/rss.xml using Slack RSS bots, Feedly, or your preferred reader.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Browse our live timeline at /changelog or explore the marketplace catalog at /agents.",
      },
    ],
  },
];

