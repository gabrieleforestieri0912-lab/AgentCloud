import type { DocPage } from "@/lib/docs";

export const APPS_PAGES: DocPage[] = [
  {
    slug: ["apps", "ecosystem-overview"],
    title: "Apps, CLI & Browser Extensions",
    description: "Connect with AgentCloud from your terminal, native desktop bar, mobile device, or Chrome browser.",
    sectionId: "apps",
    order: 1,
    headings: [
      { id: "client-status", title: "Client Ecosystem Status", level: 2 },
      { id: "desktop-app", title: "Desktop Application", level: 2 },
      { id: "cli-tool", title: "Command Line Interface (CLI)", level: 2 },
      { id: "mobile-app", title: "Mobile Clients", level: 2 },
      { id: "browser-extension", title: "Browser Extension", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud is designed as a multi-surface platform. In addition to our web app, native tools are in active development.",
      },
      {
        type: "heading",
        level: 2,
        title: "Client Ecosystem Status",
        id: "client-status",
      },
      {
        type: "table",
        table: {
          headers: ["Client", "Platform", "Release Status", "Dedicated Page"],
          rows: [
            ["Web App", "All modern browsers", "Available Now", "/chat"],
            ["Desktop Client", "Linux", "Available Now", "/desktop"],
            ["Desktop Client", "Windows & macOS", "Coming Soon", "/desktop"],
            ["CLI Tool", "Terminal (npm/curl)", "Coming Soon", "/cli"],
            ["Mobile Client", "iOS & Android", "Coming Soon", "/mobile"],
            ["Browser Extension", "Chrome & Brave", "Coming Soon", "/extension"],
          ],
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Desktop Application",
        id: "desktop-app",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Available for Linux — Windows & macOS coming soon",
          content: "The desktop app lets the agent work on your computer too: folders you connect (with your approval for every change), your own terminal, a built-in browser for the agent, local MCP servers and API keys encrypted in the system keychain. Visit /desktop to download it and see how it compares with the website.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Command Line Interface (CLI)",
        id: "cli-tool",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Coming Soon — Terminal Workflow",
          content: "The agentcloud CLI tool will let developers trigger agent runs in CI/CD pipelines, stream execution logs in real time, and deploy custom skill packages. Visit /cli for commands preview.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Mobile Clients",
        id: "mobile-app",
      },
      {
        type: "callout",
        callout: {
          type: "tip",
          title: "Coming Soon — iOS & Android",
          content: "On-the-go notifications, push approval sign-offs, and native voice chat with your agents. Visit /mobile for updates.",
        },
      },
      {
        type: "heading",
        level: 2,
        title: "Browser Extension",
        id: "browser-extension",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Coming Soon — Chrome Extension",
          content: "Instant sidebar access directly alongside your Shopify admin, Gmail tab, or HubSpot CRM. Visit /extension for details.",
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
        text: "Check out our Frequently Asked Questions or return to Documentation Home.",
      },
    ],
  },
];

