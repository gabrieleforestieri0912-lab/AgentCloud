import type { DocPage } from "@/lib/docs";
import { SLASH_COMMAND_ORDER } from "@/components/chat/slash-commands";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";

export const CHAT_PAGES: DocPage[] = [
  {
    slug: ["chat", "using-chat"],
    title: "Using the Chat Interface",
    description: "Navigate the real-time agent workspace, switch specialists, attach documents, and use voice input.",
    sectionId: "chat",
    order: 1,
    headings: [
      { id: "workspace-layout", title: "Chat Workspace Overview", level: 2 },
      { id: "agent-switching", title: "Selecting and Switching Agents", level: 2 },
      { id: "commands-skills-plugins", title: "Commands, Skills, and Plugins", level: 2 },
      { id: "attachments-and-voice", title: "Attachments and Voice Commands", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The AgentCloud chat is an operational cockpit where you collaborate directly with active agents and review proposed operations.",
      },
      {
        type: "heading",
        level: 2,
        title: "Chat Workspace Overview",
        id: "workspace-layout",
      },
      {
        type: "paragraph",
        text: "The interface features a conversational message stream, a quick action picker, an agent switcher pill at the top, and live feedback for ongoing tool executions.",
      },
      {
        type: "heading",
        level: 2,
        title: "Selecting and Switching Agents",
        id: "agent-switching",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Click the Agent Header",
            body: "At the top of the chat, click the active agent indicator to open the selector menu.",
          },
          {
            title: "Pick Target Specialist",
            body: "Select any active agent in your workspace (e.g., switch from Sales Agent to Support Agent).",
          },
          {
            title: "Context Retention",
            body: "The selected specialist inherits the relevant workspace context while applying its specific tools.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Commands, Skills, and Plugins",
        id: "commands-skills-plugins",
      },
      {
        type: "paragraph",
        text: "Type / as the first character in the message box to open the menu with commands, your own skills, and plugins. Keep typing to filter it, move with the arrow keys, and press Enter to choose or Esc to close.",
      },
      {
        type: "table",
        table: {
          headers: ["Command", "What it does"],
          rows: SLASH_COMMAND_ORDER.map((id) => [
            `/${chatToolsCopy("en").slash.names[id]}`,
            chatToolsCopy("en").slash.descriptions[id],
          ]),
        },
      },
      {
        type: "list",
        items: [
          "Skills: Choosing one adds a request to use it to your message, so you can edit it before sending. The menu lists the skills you created or uploaded.",
          "Plugins: Choosing one opens its page, where you can see the skills it includes.",
          "Command names follow your language, and the English names always work.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Attachments and Voice Commands",
        id: "attachments-and-voice",
      },
      {
        type: "list",
        items: [
          "File Uploads: Drop PDFs, images, spreadsheets, or text files directly into the composer for instant analysis.",
          "Voice Input: Click the microphone icon to dictate instructions natively without typing.",
          "Command Copy & Export: Quickly copy suggested code snippets or download generated tables.",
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
        text: "Discover what actions agents can execute beyond conversational text.",
      },
    ],
  },
  {
    slug: ["chat", "agent-capabilities"],
    title: "What Agents Can Execute (Beyond Chat)",
    description: "Learn how agents interact with external APIs, create files (Excel, PDF, Word), and run multi-step workflows.",
    sectionId: "chat",
    order: 2,
    headings: [
      { id: "tool-execution", title: "Direct Tool Execution", level: 2 },
      { id: "file-generation", title: "Artifact & Document Generation", level: 2 },
      { id: "action-cards", title: "Interactive Action Cards", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud agents are not passive conversationalists. They leverage model-context protocol (MCP) tools and native connectors to perform verified work.",
      },
      {
        type: "heading",
        level: 2,
        title: "Direct Tool Execution",
        id: "tool-execution",
      },
      {
        type: "list",
        items: [
          "Shopify Store Operations: Query product stock, look up order statuses, create draft checkouts, and inspect return requests.",
          "Email Management: Draft contextual customer responses in Gmail, label important threads, and archive processed emails.",
          "Calendar Coordination: Check open slots, book client consultations, and send calendar invites.",
          "Slack Messaging: Post executive summaries to private channels and notify teams of urgent alerts.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Artifact & Document Generation",
        id: "file-generation",
      },
      {
        type: "paragraph",
        text: "When you request reports, agents generate real downloadable files instead of basic markdown tables:",
      },
      {
        type: "table",
        table: {
          headers: ["Format", "File Type", "Common Use Cases"],
          rows: [
            ["Excel (.xlsx)", "Structured Spreadsheets", "Order ledgers, financial P&L, inventory restocking tables"],
            ["PDF (.pdf)", "Formatted Documents", "Executive summaries, client proposals, receipts"],
            ["Word (.docx)", "Editable Documents", "Policy drafts, marketing copy briefs, meeting memos"],
            ["PowerPoint (.pptx)", "Slide Decks", "Monthly performance presentations, business reviews"],
          ],
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Interactive Action Cards",
        id: "action-cards",
      },
      {
        type: "paragraph",
        text: "When an agent requires additional parameters or missing connections, it renders an interactive inline card directly into the message feed (e.g. 'Connect Shopify' or 'Select Date').",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Review how the human approval system ensures safety during high-stakes tool executions.",
      },
    ],
  },
  {
    slug: ["chat", "approvals-in-chat"],
    title: "Handling Approvals in Chat",
    description: "Approve, reject, or modify agent actions in real time directly from the conversation stream.",
    sectionId: "chat",
    order: 3,
    headings: [
      { id: "approval-triggers", title: "When Approvals are Requested", level: 2 },
      { id: "inline-actions", title: "Inline Approval Cards", level: 2 },
      { id: "dashboard-sync", title: "Synchronization with Dashboard", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Whenever an agent determines that an action could modify production data or incur costs, it generates an approval card in chat rather than executing silently.",
      },
      {
        type: "heading",
        level: 2,
        title: "When Approvals are Requested",
        id: "approval-triggers",
      },
      {
        type: "list",
        items: [
          "Refunds and monetary transactions.",
          "Sending outward emails to external customer addresses.",
          "Updating catalog product pricing or deleting records.",
          "Custom actions marked with risk_level: high.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Inline Approval Cards",
        id: "inline-actions",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Inspect Parameters",
            body: "The card displays the target action, the tool being invoked, and exact payload arguments.",
          },
          {
            title: "Click Approve or Reject",
            body: "Press 'Approve' to proceed immediately, or 'Reject' with an optional note to instruct the agent to try a different approach.",
          },
          {
            title: "Logged in Audit Trail",
            body: "The decision and user timestamp are recorded in the permanent activity stream.",
          },
        ],
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Multi-Admin Coordination",
          content: "Pending approvals also show a live badge in the dashboard sidebar, allowing teammates with managerial permissions to sign off.",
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
        text: "Check our guide on message limits and token budgets.",
      },
    ],
  },
  {
    slug: ["chat", "limits-and-daily-messages"],
    title: "Message Limits & Daily Resets",
    description: "How message quotas, token budgets, and overages are calculated across chat sessions.",
    sectionId: "chat",
    order: 4,
    headings: [
      { id: "daily-allocation", title: "Daily Message Allocation", level: 2 },
      { id: "token-usage", title: "How Tokens are Consumed", level: 2 },
      { id: "quota-indicator", title: "Monitoring Remaining Balance", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud balances accessibility and resource management through daily free message quotas and monthly token tiers.",
      },
      {
        type: "heading",
        level: 2,
        title: "Free Trial Credits",
        id: "trial-credits",
      },
      {
        type: "paragraph",
        text: "Accounts without a plan get a 7-day free trial with 1,000 credits; each message to an agent uses 1 credit. The counter above the chat input shows the credits left and the trial end date. After the trial, the Free plan includes 50 credits a day with the assistant. Visitors without an account can try a short demo of 5 messages a day.",
      },
      {
        type: "heading",
        level: 2,
        title: "How Tokens are Consumed",
        id: "token-usage",
      },
      {
        type: "paragraph",
        text: "Tokens represent the processing units required for reading input context and generating agent responses. Long document attachments or broad historical queries consume more tokens than brief questions.",
      },
      {
        type: "heading",
        level: 2,
        title: "Monitoring Remaining Balance",
        id: "quota-indicator",
      },
      {
        type: "paragraph",
        text: "Open the cloud next to your account in the chat sidebar to see how many credits you have left and when they refill. For the full breakdown by agent, open Dashboard > Costs and usage.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Learn how to connect third-party business software in our Integrations section.",
      },
    ],
  },
];

