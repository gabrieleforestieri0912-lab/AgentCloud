import type { DocPage, DocSection } from "@/lib/docs";
import { GETTING_STARTED_PAGES } from "./getting-started";
import { AGENTS_PAGES } from "./agents";
import { CHAT_PAGES } from "./chat";
import { INTEGRATIONS_PAGES } from "./integrations";
import { DASHBOARD_PAGES } from "./dashboard";
import { BILLING_PAGES } from "./billing";
import { SECURITY_PAGES } from "./security";
import { APPS_PAGES } from "./apps";
import { FAQ_PAGES } from "./faq";

export const DOC_SECTIONS: DocSection[] = [
  {
    id: "getting-started",
    title: "Getting started",
    description: "Learn what AgentCloud is, create your account, and deploy your first agent in under 5 minutes.",
    iconName: "rocket",
    order: 1,
  },
  {
    id: "agents",
    title: "Agents & Automation",
    description: "Explore the marketplace, autonomous execution schedules, background daemons, and approvals.",
    iconName: "bot",
    order: 2,
  },
  {
    id: "chat",
    title: "Chat & Workspace",
    description: "Interact with agents, generate documents (.xlsx, .pdf, .docx), and handle multi-step actions.",
    iconName: "message-square",
    order: 3,
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Connect your business tools (Shopify, Gmail, Slack, Calendar) with two-click OAuth.",
    iconName: "plug",
    order: 4,
  },
  {
    id: "dashboard",
    title: "Dashboard & Reports",
    description: "Monitor agent execution runs, export executive summaries, and track business ROI.",
    iconName: "layout-dashboard",
    order: 5,
  },
  {
    id: "billing",
    title: "Account & Billing",
    description: "Manage subscription tiers, token limits, payment methods, and invoice downloads.",
    iconName: "credit-card",
    order: 6,
  },
  {
    id: "security",
    title: "Security & Privacy",
    description: "Tenant isolation, least-privilege scoping, GDPR compliance, and encryption standards.",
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
    description: "Frequently asked questions about AgentCloud architecture, Shopify setup, and limits.",
    iconName: "help-circle",
    order: 9,
  },
];

export const DOC_PAGES: DocPage[] = [
  ...GETTING_STARTED_PAGES,
  ...AGENTS_PAGES,
  ...CHAT_PAGES,
  ...INTEGRATIONS_PAGES,
  ...DASHBOARD_PAGES,
  ...BILLING_PAGES,
  ...SECURITY_PAGES,
  ...APPS_PAGES,
  ...FAQ_PAGES,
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
