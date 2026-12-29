"use client";

/** Impostazioni delle attività: si sceglie quale (se sono più di una) e se ne modifica il profilo. */
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import BusinessLogo from "@/components/dashboard/BusinessLogo";
import { BUSINESSES_CHANGED, DEFAULT_BUSINESS_ID, type Business } from "@/lib/businesses";
import { brainCopy } from "@/lib/i18n/brain";
import BusinessProfileForm from "./BusinessProfileForm";

export default function BusinessSettings({ initialId }: { initialId?: string }) {
  const { dict, locale } = useLanguage();
  const [businesses, setBusinesses] = useState<Business[] | null>(null);
  const [selected, setSelected] = useState<string | null>(initialId ?? null);

  useEffect(() => {
    const load = () =>
      fetch("/api/businesses", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { businesses: Business[]; activeId: string | null } | null) => {
          setBusinesses(data?.businesses ?? []);
          setSelected((id) => id ?? data?.activeId ?? DEFAULT_BUSINESS_ID);
        })
        .catch(() => {
          setBusinesses((list) => list ?? []);
          setSelected((id) => id ?? DEFAULT_BUSINESS_ID);
        });
    void load();
    window.addEventListener(BUSINESSES_CHANGED, load);
    return () => window.removeEventListener(BUSINESSES_CHANGED, load);
  }, []);

  if (!businesses || !selected) {
    return <p className="text-sm text-[var(--ink-faint)]">{brainCopy(locale).loading}</p>;
  }
  return (
    <div className="space-y-5">
      {businesses.length > 1 && (
        <div role="group" aria-label={dict.businessSwitcher.menu} className="flex flex-wrap gap-2">
          {businesses.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={b.id === selected}
              onClick={() => setSelected(b.id)}
              className={`flex max-w-full items-center gap-2 rounded-xl border py-1.5 pe-3 ps-1.5 text-sm font-semibold transition-colors ${
                b.id === selected
                  ? "border-brand-500 bg-brand-500/10 text-[var(--ink)]"
                  : "border-line text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <BusinessLogo business={b} />
              <span className="truncate">{b.name}</span>
            </button>
          ))}
        </div>
      )}
      <BusinessProfileForm key={selected} projectId={selected} saved={businesses.find((b) => b.id === selected)} />
    </div>
  );
}
