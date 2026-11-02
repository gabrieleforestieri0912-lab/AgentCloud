import type { DocPage } from "@/lib/docs";
import { AVAILABLE_AGENTS } from "@/lib/agents";

const totalAgents = AVAILABLE_AGENTS.length;
const categories = Array.from(new Set(AVAILABLE_AGENTS.map((a) => a.category)));

export const AGENTS_PAGES: DocPage[] = [
  {
    slug: ["agents", "marketplace-overview"],
    title: "Marketplace & Categories",
    description: `Discover ${totalAgents} specialized agents across ${categories.length} core business categories.`,
    sectionId: "agents",
    order: 1,
    headings: [
      { id: "marketplace-structure", title: "Marketplace Structure", level: 2 },
      { id: "active-categories", title: "Available Categories", level: 2 },
      { id: "agent-architecture", title: "How Agents are Specialized", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: `The AgentCloud Marketplace currently hosts ${totalAgents} pre-trained, vetted AI agents organized into ${categories.length} distinct business domains.`,
      },
      {
        type: "heading",
        level: 2,
        title: "Marketplace Structure",
        id: "marketplace-structure",
      },
      {
        type: "paragraph",
        text: "Every agent profile in the marketplace outlines the specialist's target tasks, default permissions, required integrations, setup duration, and sample conversational prompts.",
      },
      {
        type: "heading",
        level: 2,
        title: "Available Categories",
        id: "active-categories",
      },
      {
        type: "list",
        items: categories.map((cat) => {
          const count = AVAILABLE_AGENTS.filter((a) => a.category === cat).length;
          return `${cat} (${count} ${count === 1 ? "agent" : "agents"} available)`;
        }),
      },
      {
        type: "heading",
        level: 2,
        title: "How Agents are Specialized",
        id: "agent-architecture",
      },
      {
        type: "paragraph",
        text: "Rather than relying on one generalist model, each agent is scoped with domain-specific system instructions, deterministic function definitions, and targeted tool adapters.",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Multi-Agent Collaboration",
          content: "You can deploy multiple agents simultaneously. For example, pair a Customer Support Agent with an Inventory Reorder Agent to handle both buyer inquiries and supplier notices.",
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
        text: "Learn about activation steps and setup durations for your chosen agents.",
      },
    ],
  },
  {
    slug: ["agents", "activation-and-setup-time"],
    title: "Activation & Setup Times",
    description: "Understand setup times (from instant 2-minute activation to guided custom tool sync).",
    sectionId: "agents",
    order: 2,
    headings: [
      { id: "setup-speed", title: "Setup Duration Overview", level: 2 },
      { id: "activation-flow", title: "Activation Flow", level: 2 },
      { id: "custom-configurations", title: "Configuring Agent Settings", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Most agents on AgentCloud require under 3 minutes of initial setup to reach full operational readiness.",
      },
      {
        type: "heading",
        level: 2,
        title: "Setup Duration Overview",
        id: "setup-speed",
      },
      {
        type: "table",
        table: {
          headers: ["Agent Type", "Estimated Setup", "Required Inputs"],
          rows: [
            ["E-commerce & Store Care", "2–5 minutes", "Store URL & OAuth authorization"],
            ["Email & Inbox Managers", "2 minutes", "Google Workspace or Gmail grant"],
            ["Calendar & Booking Agents", "3 minutes", "Working hours & calendar selection"],
            ["Custom Skills / Internal Data", "10 minutes", "SKILL.md file or reference docs"],
          ],
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Activation Flow",
        id: "activation-flow",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Inspect Agent Card",
            body: "Review the agent's listed capabilities and tool requirements on the catalog page.",
          },
          {
            title: "Click Activate",
            body: "Confirm adding the agent to your workspace inventory.",
          },
          {
            title: "Authorize Tool Connectors",
            body: "Complete the OAuth prompt for any external SaaS dependencies.",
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
        text: "Configure background execution schedules to let your agent operate autonomously.",
      },
    ],
  },
  {
    slug: ["agents", "managing-active-agents"],
    title: "Managing Active Agents",
    description: "Pause, reconfigure, update permissions, or replace active agents within your workspace.",
    sectionId: "agents",
    order: 3,
    headings: [
      { id: "workspace-inventory", title: "Workspace Inventory", level: 2 },
      { id: "agent-controls", title: "Available Controls", level: 2 },
      { id: "deactivation", title: "Pausing and Removing Agents", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Manage all your currently deployed agents directly from the Dashboard under the Agents panel.",
      },
      {
        type: "heading",
        level: 2,
        title: "Workspace Inventory",
        id: "workspace-inventory",
      },
      {
        type: "paragraph",
        text: "The Dashboard lists every active agent alongside its assigned memory state, active schedules, and recent execution logs.",
      },
      {
        type: "heading",
        level: 2,
        title: "Available Controls",
        id: "agent-controls",
      },
      {
        type: "list",
        items: [
          "Set as Default: Choose which agent answers directly when opening the chat workspace.",
          "Memory Configuration: Provide contextual guidelines or business tone rules.",
          "Tool Scopes: Enable or disable specific tool permissions (e.g., restrict email sending while allowing drafts).",
          "Schedule Cadence: Modify cron trigger times or pause automated runs.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Pausing and Removing Agents",
        id: "deactivation",
      },
      {
        type: "paragraph",
        text: "You can pause an agent at any time without losing its historical activity logs. Deactivating an agent immediately stops pending background cron triggers.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Read about autonomous background executions and the human-in-the-loop approval gatekeeper.",
      },
    ],
  },
  {
    slug: ["agents", "autonomous-schedules"],
    title: "Autonomous Agents: Schedules, Background & Approvals",
    description: "Run tasks on background cron schedules, review human-in-the-loop approvals, and inspect run replays.",
    sectionId: "agents",
    order: 4,
    headings: [
      { id: "recurring-schedules", title: "Configuring Recurring Schedules", level: 2 },
      { id: "background-execution", title: "Background Execution Engine", level: 2 },
      { id: "human-in-the-loop", title: "Human Approvals Gatekeeper", level: 2 },
      { id: "run-replay", title: "Audit Trail & Run Replay", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Autonomous agents do not wait for manual user commands. They trigger on cadences you configure and pause for human confirmation when executing sensitive actions.",
      },
      {
        type: "heading",
        level: 2,
        title: "Configuring Recurring Schedules",
        id: "recurring-schedules",
      },
      {
        type: "paragraph",
        text: "Define recurring execution rules using intuitive presets (every morning at 8:00 AM, every Monday at 9:00 AM, or custom cron intervals).",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Dashboard Schedules",
            body: "Navigate to Dashboard > Schedules and click 'New Schedule'.",
          },
          {
            title: "Select Agent & Prompt",
            body: "Choose the target agent and specify the task instruction (e.g., 'Generate daily sales report and email brief').",
          },
          {
            title: "Pick Recurrence Interval",
            body: "Select frequency and target timezone.",
          },
          {
            title: "Save and Activate",
            body: "The worker daemon automatically triggers your agent at the appointed time.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Human Approvals Gatekeeper",
        id: "human-in-the-loop",
      },
      {
        type: "callout",
        callout: {
          type: "warning",
          title: "Safety Boundary",
          content: "Actions classified with high external impact (e.g., executing refunds, modifying customer data, or publishing external campaigns) are halted in the Approvals queue until you explicitly click 'Approve'.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Audit Trail & Run Replay",
        id: "run-replay",
      },
      {
        type: "paragraph",
        text: "Every execution is logged with start time, duration, token usage, tool call parameters, and final output. Use the Run Replay tool in the Dashboard to inspect exact tool inputs and verify agent behavior.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Explore how to converse with agents and handle approvals directly in the Chat interface.",
      },
    ],
  },
];

