import type { DocPage } from "@/lib/docs";

export const DASHBOARD_PAGES: DocPage[] = [
  {
    slug: ["dashboard", "activity-stream"],
    title: "Activity Stream & Runs",
    description: "Inspect completed agent runs, duration, token usage, tool payloads, and status codes.",
    sectionId: "dashboard",
    order: 1,
    headings: [
      { id: "stream-overview", title: "Live Activity Overview", level: 2 },
      { id: "run-diagnostics", title: "Run Diagnostics & Logs", level: 2 },
      { id: "filtering-activity", title: "Filtering Activities", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "The Dashboard activity feed provides real-time transparency into every action executed by your AI agents.",
      },
      {
        type: "heading",
        level: 2,
        title: "Live Activity Overview",
        id: "stream-overview",
      },
      {
        type: "paragraph",
        text: "Every card in the feed represents a completed or ongoing run, displaying the triggering schedule, execution duration, status (success, error, or pending approval), and associated agent name.",
      },
      {
        type: "heading",
        level: 2,
        title: "Run Diagnostics & Logs",
        id: "run-diagnostics",
      },
      {
        type: "paragraph",
        text: "Clicking into any run opens detailed execution telemetry:",
      },
      {
        type: "list",
        items: [
          "Input Parameters: The exact prompt or event payload that triggered the run.",
          "Tool Execution Trace: The sequence of API calls made to Shopify, Google, or internal scrapers.",
          "Token Breakdown: Input tokens, output tokens, and execution cost in credits.",
          "Final Output & Artifacts: Generated files, summary text, or sent emails.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Filtering Activities",
        id: "filtering-activity",
      },
      {
        type: "paragraph",
        text: "Filter runs by agent name, date range, or execution status to audit specific operations or troubleshoot unexpected responses.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Discover how to export data and reports to Excel, PDF, or Word formats.",
      },
    ],
  },
  {
    slug: ["dashboard", "exporting-reports"],
    title: "Exporting Reports (Excel & PDF)",
    description: "Download executive spreadsheets, weekly briefings, and structured summaries in one click.",
    sectionId: "dashboard",
    order: 2,
    headings: [
      { id: "supported-exports", title: "Supported Export Formats", level: 2 },
      { id: "how-to-export", title: "How to Generate & Download", level: 2 },
      { id: "automation-delivery", title: "Automated File Delivery", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud automatically compiles complex operational data into clean, client-ready spreadsheets and presentations.",
      },
      {
        type: "heading",
        level: 2,
        title: "Supported Export Formats",
        id: "supported-exports",
      },
      {
        type: "list",
        items: [
          "Microsoft Excel (.xlsx): Built using exceljs with styled headers, auto-adjusted columns, and calculated totals.",
          "PDF Documents (.pdf): Formatted report sheets ready for printing or executive briefings.",
          "Microsoft Word (.docx): Formatted editorial drafts and policy briefs.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "How to Generate & Download",
        id: "how-to-export",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Request in Chat or Schedule",
            body: "Instruct the agent: 'Export this week's orders as an Excel spreadsheet'.",
          },
          {
            title: "Review Preview Card",
            body: "The agent generates the file and displays an interactive download card in the chat.",
          },
          {
            title: "Download or Access in Dashboard",
            body: "Click 'Download file' or find the file saved under Dashboard > Generated Files.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Automated File Delivery",
        id: "automation-delivery",
      },
      {
        type: "paragraph",
        text: "You can combine file generation with recurring schedules to have a weekly sales workbook automatically created and emailed to your team every Monday morning.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Learn about subscription management and billing controls.",
      },
    ],
  },
  {
    slug: ["dashboard", "subscription-management"],
    title: "Subscription Management",
    description: "Upgrade plans, manage credit allocations, review payment invoices, and update billing details.",
    sectionId: "dashboard",
    order: 3,
    headings: [
      { id: "overview", title: "Subscription Overview", level: 2 },
      { id: "billing-portal", title: "Accessing Stripe Customer Portal", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Manage your active subscription tier, credit top-ups, and VAT invoices from the Subscriptions section.",
      },
      {
        type: "heading",
        level: 2,
        title: "Subscription Overview",
        id: "overview",
      },
      {
        type: "paragraph",
        text: "The Dashboard > Subscriptions page displays your active tier (Trial, Starter, or Pro), renewal date, and total monthly token quota.",
      },
      {
        type: "heading",
        level: 2,
        title: "Accessing Stripe Customer Portal",
        id: "billing-portal",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Subscriptions",
            body: "Go to Dashboard > Subscriptions.",
          },
          {
            title: "Click Manage Billing",
            body: "You are redirected to the secure Stripe Customer Portal.",
          },
          {
            title: "Update Cards & Invoices",
            body: "Download PDF tax receipts, change payment cards, or switch plans.",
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
        text: "Consult our detailed Account & Billing guide for full tier breakdowns.",
      },
    ],
  },
];

