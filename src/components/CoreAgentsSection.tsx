"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { AGENTS, localizeAgent } from "@/lib/agents";
import AgentCard from "./AgentCard";
import { OwnedProvider } from "./OwnedProvider";
import { CloudOutline } from "@/components/decor";

type CoreAgentsSectionProps = {
  /** Slug abilitati dai feature flag, risolti lato server. */
  availableSlugs: string[];
};

const CORE_AGENT_SLUGS = [
  "support-agent",
  "order-shipping-manager",
  "cart-recovery-agent",
];

export default function CoreAgentsSection({
  availableSlugs,
}: CoreAgentsSectionProps) {
  const { dict, locale } = useLanguage();

  const coreAgents = CORE_AGENT_SLUGS.map((slug) => {
    const a = AGENTS.find((agent) => agent.slug === slug);
    return a ? localizeAgent(a, locale) : null;
  }).filter((a): a is NonNullable<typeof a> => Boolean(a));

  const title =
    locale === "it"
      ? "3 agenti essenziali per iniziare"
      : "3 core agents to run your store";

  const subtitle =
    locale === "it"
      ? "Parti da supporto clienti, controllo ordini e recupero carrelli. Espandi quando vuoi con marketplace, bundle, skill e plugin."
      : "Start with customer support, order tracking, and cart recovery. Expand anytime with the full marketplace, bundles, skills, and plugins.";

  const moreLabel =
    locale === "it" ? "Altri agenti, bundle e plugin" : "More agents, bundles & plugins";

  return (
    <section id="agent-store" className="py-20 sm:py-24">
      <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
        <motion.div className="mb-10 max-w-2xl" {...reveal(24, 0.5)}>
          <h2 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
            {subtitle}
          </p>
        </motion.div>

        <OwnedProvider>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.07 } },
            }}
          >
            <div className="relative grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <CloudOutline className="pointer-events-none start-1/2 top-1/2 h-[420px] w-[1020px] max-w-none -translate-x-1/2 -translate-y-1/2" />
              {coreAgents.map((agent) => (
                <motion.div
                  key={agent.slug}
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                  }}
                  className="h-full"
                >
                  <AgentCard
                    agent={agent}
                    available
                    comingSoonTag={!availableSlugs.includes(agent.slug)}
                    className="h-full"
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </OwnedProvider>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-6">
          <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--ink-muted)]">
            <Link href="/bundles" className="hover:text-[var(--ink)] transition-colors">
              {locale === "it" ? "Bundle" : "Bundles"}
            </Link>
            <span aria-hidden="true" className="text-line">·</span>
            <Link href="/skills" className="hover:text-[var(--ink)] transition-colors">
              {dict.navbar.skills}
            </Link>
            <span aria-hidden="true" className="text-line">·</span>
            <Link href="/plugins" className="hover:text-[var(--ink)] transition-colors">
              {dict.navbar.plugins}
            </Link>
          </div>
          <Link
            href="/agents"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-400 hover:text-brand-300 transition-colors"
          >
            {moreLabel}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
