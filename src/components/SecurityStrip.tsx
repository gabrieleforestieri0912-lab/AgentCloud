"use client";

import Link from "@/components/LocaleLink";
import { Lock, ShieldCheck, KeyRound, Eye } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";

export default function SecurityStrip() {
  const { dict } = useLanguage();
  const t = dict.securityStrip;

  const items = [
    { icon: ShieldCheck, label: t.oauth },
    { icon: Lock, label: t.gdpr },
    { icon: KeyRound, label: t.permissions },
    { icon: Eye, label: t.auditLog },
  ];

  return (
    <section aria-label={t.aria} className="py-8">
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
            {t.details}
          </Link>
        </div>
      </div>
    </section>
  );
}
