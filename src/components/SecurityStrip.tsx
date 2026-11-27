"use client";

import Link from "next/link";
import { Lock, ShieldCheck, KeyRound, Eye } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export default function SecurityStrip() {
  const { locale } = useLanguage();
  const isIt = locale === "it";

  const items = isIt
    ? [
        { icon: ShieldCheck, label: "OAuth ufficiale, zero password salvate" },
        { icon: Lock, label: "Infrastruttura conforme al GDPR (UE)" },
        { icon: KeyRound, label: "Permessi granulari revocabili in 1 click" },
        { icon: Eye, label: "Log completo di ogni azione degli agenti" },
      ]
    : [
        { icon: ShieldCheck, label: "Official OAuth — no stored passwords" },
        { icon: Lock, label: "GDPR-ready EU infrastructure" },
        { icon: KeyRound, label: "Granular permissions, revoke in 1 click" },
        { icon: Eye, label: "Full audit log for every agent action" },
      ];

  return (
    <section aria-label={isIt ? "Sicurezza" : "Security"} className="py-8 border-b border-line/60">
      <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] sm:text-sm"
                >
                  <Icon size={15} className="shrink-0 text-brand-400" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
          <Link
            href="/security"
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
          >
            {isIt ? "Dettagli sicurezza →" : "Security details →"}
          </Link>
        </div>
      </div>
    </section>
  );
}
