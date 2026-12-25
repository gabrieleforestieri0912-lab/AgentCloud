import { AVAILABLE_AGENTS, localizeAgent } from "@/lib/agents";
import { DOC_PAGES } from "@/content/docs";
import { GUIDE_SLUGS, getGuide } from "@/content/guides";
import { SOLUTION_PATHS, SOLUTION_SLUGS, getSolution } from "@/lib/i18n/solutions";
import { FREE_TIER, PLANS, TRIAL } from "@/lib/plans";
import { BRAND_DISAMBIGUATION } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { SUPPORT_EMAIL } from "@/lib/email-config";

export const dynamic = "force-static";

/** Riassunto del sito per gli assistenti AI (llmstxt.org), scritto dagli stessi dati delle pagine. */
export function GET() {
  const base = getSiteUrl();
  const link = (name: string, path: string, text: string) => `- [${name}](${base}${path}): ${text}`;
  const body = [
    "# AgentCloud",
    "",
    "> AgentCloud (agentcloud.agency) is a no-code platform of ready-made AI agents for small businesses and freelancers. The agents handle customer support, leads, orders, appointments, email and marketing inside the tools a business already uses, and can ask for approval before actions that change data.",
    "",
    BRAND_DISAMBIGUATION,
    "",
    "## Key facts",
    "",
    "- Based in: Italy. Available worldwide, on the web.",
    "- Website languages: Italian, English, German, Spanish and French, plus 10 partially translated languages.",
    `- Free trial: ${TRIAL.days} days, no card required.`,
    ...PLANS.map((p) => `- ${p.name} plan: €${p.priceMonthly} per month excluding VAT, ${p.credits.toLocaleString("en-US")} credits per month.`),
    `- ${FREE_TIER.name} plan: €0, assistant only after the trial.`,
    `- Contact: ${SUPPORT_EMAIL}`,
    "",
    "## Main pages",
    "",
    link("AI agents", "/agents", "the full catalog"),
    link("Pricing", "/plans", "plans, comparison and questions"),
    link("Integrations", "/integrations", "supported tools and their current status"),
    link("Security", "/security", "how data is protected"),
    link("FAQ", "/faq", "short answers about the platform"),
    link("Italian version", "/it", "the site in Italian"),
    "",
    "## Guides",
    "",
    ...GUIDE_SLUGS.map((slug) => {
      const guide = getGuide(slug, "en");
      return link(guide.title, `/guides/${slug}`, guide.description);
    }),
    "",
    "## Solutions",
    "",
    ...SOLUTION_SLUGS.map((slug) => {
      const s = getSolution("en", slug)!;
      return link(`${s.title} ${s.titleAccent}`, SOLUTION_PATHS[slug], s.metaDescription);
    }),
    "",
    "## Agents",
    "",
    ...AVAILABLE_AGENTS.map((a) => localizeAgent(a, "en")).map((a) => link(a.name, `/agents/${a.slug}`, a.description)),
    "",
    "## Documentation",
    "",
    ...DOC_PAGES.map((p) => link(p.title, `/docs/${p.slug.join("/")}`, p.description)),
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
