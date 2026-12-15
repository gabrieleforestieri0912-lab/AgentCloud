"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { AGENTS, localizeAgent } from "@/lib/agents";
import AgentCard from "./AgentCard";
import { OwnedProvider } from "./OwnedProvider";

const CORE_AGENT_SLUGS = [
  "support-agent",
  "order-shipping-manager",
  "cart-recovery-agent",
];

export default function CoreAgentsSection() {
  const { locale } = useLanguage();

  const coreAgents = CORE_AGENT_SLUGS.map((slug) => {
    const a = AGENTS.find((agent) => agent.slug === slug);
    return a ? localizeAgent(a, locale) : null;
  }).filter((a): a is NonNullable<typeof a> => Boolean(a));

  const title =
    locale === "it"
      ? "I 3 agenti per il tuo store"
      : "The 3 agents for your store";

  const subtitle =
    locale === "it"
      ? "Supporto clienti, ordini e carrelli abbandonati. Gli agenti sono inclusi nel piano: Basic ne comprende 3 a scelta, Pro e Max tutti. Li provi gratis per 14 giorni, senza carta."
      : "Customer support, orders and abandoned carts. Agents are included in your plan: Basic covers any 3, Pro and Max cover them all. Try them free for 14 days, no card needed.";

  const moreLabel =
    locale === "it" ? "Tutti gli agenti" : "All agents";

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
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
                    className="h-full"
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </OwnedProvider>

        <div className="mt-10 flex justify-end pt-6">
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
