import type { DocPage } from "@/lib/docs";

export const SECURITY_PAGES: DocPage[] = [
  {
    slug: ["security", "data-isolation"],
    title: "Data Isolation & Privacy",
    description: "Multi-tenant database security, row-level policies, and data processing boundaries.",
    sectionId: "security",
    order: 1,
    headings: [
      { id: "tenant-isolation", title: "Tenant Isolation Architecture", level: 2 },
      { id: "model-training-policy", title: "Zero Global Model Training", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "AgentCloud is architected with strict enterprise data boundaries. Your proprietary business documents, orders, and emails remain entirely under your ownership.",
      },
      {
        type: "heading",
        level: 2,
        title: "Tenant Isolation Architecture",
        id: "tenant-isolation",
      },
      {
        type: "paragraph",
        text: "All application data resides inside Postgres databases enforced by Supabase Row-Level Security (RLS). Every query is authenticated and strictly filtered by tenant workspace ID, preventing cross-tenant data leakage.",
      },
      {
        type: "heading",
        level: 2,
        title: "Zero Global Model Training",
        id: "model-training-policy",
      },
      {
        type: "callout",
        callout: {
          type: "info",
          title: "Model Confidentiality",
          content: "Your business inputs and outputs are never utilized to train foundation AI models without explicit agreement.",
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
        text: "Read about our encryption standards in transit and at rest.",
      },
    ],
  },
  {
    slug: ["security", "encryption-and-least-privilege"],
    title: "Encryption & Least-Privilege Access",
    description: "TLS 1.3 encryption, AES-256 token storage, and granular OAuth permission scoping.",
    sectionId: "security",
    order: 2,
    headings: [
      { id: "encryption-standards", title: "Encryption Standards", level: 2 },
      { id: "least-privilege", title: "Principle of Least Privilege", level: 2 },
      { id: "next-steps", title: "Next Steps", level: 3 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Every interaction between your browser, AgentCloud servers, and integrated SaaS APIs is fortified with modern cryptographic standards.",
      },
      {
        type: "heading",
        level: 2,
        title: "Encryption Standards",
        id: "encryption-standards",
      },
      {
        type: "list",
        items: [
          "In Transit: All network communications are mandated over TLS 1.3 with automated HSTS header enforcement.",
          "At Rest: Database disks, backups, and user uploads are encrypted with AES-256.",
          "Credential Vault: Third-party OAuth tokens and API secrets are encrypted using authenticated envelope keys.",
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Principle of Least Privilege",
        id: "least-privilege",
      },
      {
        type: "paragraph",
        text: "When you authorize an integration, AgentCloud requests only the exact scopes necessary for that specialist's workflows. An agent that generates sales summaries never requests write access to your product inventory.",
      },
      {
        type: "heading",
        level: 3,
        title: "Next Steps",
        id: "next-steps",
      },
      {
        type: "paragraph",
        text: "Learn how to exercise GDPR data export and deletion rights.",
      },
    ],
  },
  {
    slug: ["security", "gdpr-compliance-and-exports"],
    title: "GDPR, Data Export & Account Deletion",
    description: "Exercise your European privacy rights: export full activity records or initiate permanent account deletion.",
    sectionId: "security",
    order: 3,
    headings: [
      { id: "gdpr-rights", title: "GDPR Compliance Commitment", level: 2 },
      { id: "data-export", title: "Exporting Your Data", level: 2 },
      { id: "permanent-deletion", title: "Permanent Account Deletion", level: 2 },
      { id: "legal-links", title: "Legal Documentation", level: 2 },
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Under the European General Data Protection Regulation (GDPR), you retain full rights to inspect, download, and delete all personal and corporate information.",
      },
      {
        type: "heading",
        level: 2,
        title: "GDPR Compliance Commitment",
        id: "gdpr-rights",
      },
      {
        type: "paragraph",
        text: "AgentCloud operates in full accordance with European privacy regulations. We serve as a Data Processor for your business operations while you remain the sole Data Controller.",
      },
      {
        type: "heading",
        level: 2,
        title: "Exporting Your Data",
        id: "data-export",
      },
      {
        type: "steps",
        steps: [
          {
            title: "Open Account Settings",
            body: "Click your avatar in the top right and select 'Settings' or open /account.",
          },
          {
            title: "Select Export Data",
            body: "Click 'Download Workspace Data' to receive a consolidated JSON archive containing user logs, agent states, and conversation transcripts.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        title: "Permanent Account Deletion",
        id: "permanent-deletion",
      },
      {
        type: "paragraph",
        text: "Initiating deletion irrevocably scrubs all user credentials, integration tokens, conversation archives, and files from our production databases and storage buckets within 30 days.",
      },
      {
        type: "heading",
        level: 2,
        title: "Legal Documentation",
        id: "legal-links",
      },
      {
        type: "list",
        items: [
          "Privacy Policy: Review our full privacy notice at /privacy.",
          "Terms of Service: Review terms and acceptable use at /terms.",
          "Refunds: Review reimbursement procedures at /refunds.",
        ],
      },
    ],
  },
];

