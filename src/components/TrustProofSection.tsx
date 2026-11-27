"use client";

import { CheckCircle2, Clock, ShoppingCart, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";

export default function TrustProofSection() {
  const { locale } = useLanguage();
  const isIt = locale === "it";

  const cards = isIt
    ? [
        {
          icon: MessageSquare,
          title: "Ticket di supporto risolti al volo",
          desc: "Risposte basate su ordini reali Shopify, politiche di reso e disponibilità prodotti, senza inventare.",
          meta: "Support Agent",
        },
        {
          icon: Clock,
          title: "Tracciamento ordini in 2 click",
          desc: "I clienti controllano spedizioni, corrieri e stato consegna direttamente in chat senza aprire ticket manuali.",
          meta: "Order & Shipping",
        },
        {
          icon: ShoppingCart,
          title: "Recupero carrelli con tua approvazione",
          desc: "L'agente prepara il follow-up personalizzato sul carrello abbandonato; tu decidi se inviarlo in autonomia o approvarlo.",
          meta: "Cart Recovery",
        },
      ]
    : [
        {
          icon: MessageSquare,
          title: "Support tickets answered with real store data",
          desc: "Replies grounded in live Shopify orders, return policies, and stock levels — never generic guesses.",
          meta: "Support Agent",
        },
        {
          icon: Clock,
          title: "Instant order & shipping lookup",
          desc: "Shoppers check tracking numbers and delivery status directly in chat instead of flooding your inbox.",
          meta: "Order & Shipping",
        },
        {
          icon: ShoppingCart,
          title: "Abandoned cart recovery under your control",
          desc: "Drafts tailored cart recovery messages with checkout links; run with 1-click approval or full automation.",
          meta: "Cart Recovery",
        },
      ];

  return (
    <section className="py-16 sm:py-20 border-y border-line/60 surface-sunken/30">
      <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
        <motion.div className="mb-10 max-w-2xl" {...reveal(16, 0.45)}>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">
            {isIt ? "Perché funziona" : "Built for real Shopify workflows"}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {isIt
              ? "Ogni azione è verificabile, ogni approvazione è tua"
              : "Every action is traceable, every approval stays yours"}
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                className="rounded-3xl border border-line surface-base p-6 flex flex-col justify-between"
                {...reveal(12, 0.4)}
              >
                <div>
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--ink)]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-faint)]">
                  <CheckCircle2 size={14} className="text-brand-400" />
                  <span>{card.meta}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
