"use client";

import { useState } from "react";
import Link from "@/components/LocaleLink";
import {
  Search,
  BookOpen,
  Bot,
  Zap,
  CreditCard,
  Key,
  ShieldCheck,
  ChevronDown,
  MessageSquare,
  ArrowRight,
  HelpCircle,
  LifeBuoy,
} from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import { useLanguage } from "@/components/LanguageProvider";
import { helpCopy, type HelpCategoryId } from "@/lib/i18n/help";

const CATEGORY_ICONS = {
  "getting-started": BookOpen,
  agents: Bot,
  integrations: Zap,
  credits: CreditCard,
  api: Key,
  security: ShieldCheck,
} as const;


type CategoryId = HelpCategoryId;

export default function HelpPage() {
  const { locale } = useLanguage();
  const copy = helpCopy(locale);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredFaqs = copy.faqs.filter((item) => {
    const matchesSearch =
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const categoryIds = Object.keys(CATEGORY_ICONS) as CategoryId[];

  return (
    <div className="min-h-dvh surface-base text-[var(--ink)]">
      <Navbar />

      <main className="relative pt-28 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 select-none page-aurora" />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 mb-4 shadow-sm">
              <LifeBuoy size={14} />
              <span>{copy.badge}</span>
            </div>
            <PageTitle title={copy.title} />
            <p className="mt-3 text-base text-[var(--ink-muted)] max-w-2xl mx-auto">
              {copy.subtitle}
            </p>

            <div className="relative mt-8 max-w-xl mx-auto">
              <Search
                size={18}
                className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full rounded-2xl border border-line surface-glass-90 py-3.5 ps-11 pe-4 text-sm text-[var(--ink)] placeholder-neutral-500 shadow-xl outline-none backdrop-blur-md transition-colors focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  {copy.clear}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
            {categoryIds.map((id) => {
              const Icon = CATEGORY_ICONS[id];
              const cat = copy.categories[id];
              const isSelected = selectedCategory === id;
              return (
                <button
                  key={id}
                  onClick={() => setSelectedCategory(isSelected ? null : id)}
                  aria-pressed={isSelected}
                  className={`text-start p-5 rounded-2xl border transition-colors ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/10 shadow-lg shadow-brand-500/10 ring-1 ring-brand-500/30"
                      : "border-line surface-glass-60 hover:surface-hover-glass-soft hover:border-line-strong-hover"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-400">
                      <Icon size={20} />
                    </div>
                    <h2 className="font-bold text-[var(--ink)] text-base">{cat.title}</h2>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{cat.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                  {copy.faqTitle}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] mt-1">
                  {selectedCategory
                    ? copy.filteredBy.replace("{category}", copy.categories[selectedCategory].title)
                    : copy.faqSubtitle}
                </p>
              </div>
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 underline"
                >
                  {copy.showAll}
                </button>
              )}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-line surface-glass-50 p-8 text-center text-[var(--ink-muted)]">
                <HelpCircle size={32} className="mx-auto mb-3 text-[var(--ink-faint)]" />
                <p className="font-medium text-[var(--ink)]">{copy.noResults}</p>
                <p className="text-xs mt-1">{copy.noResultsHint}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-line surface-glass-70 overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between p-4 sm:p-5 text-start font-semibold text-sm sm:text-base text-[var(--ink)] hover:surface-tint-quiet-hover transition-colors"
                      >
                        <span className="pe-4">{faq.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-[var(--ink-muted)] transition-transform ${
                            isOpen ? "rotate-180 text-brand-400" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 pt-1 text-sm text-[var(--ink-quiet)] leading-relaxed border-t border-line-hair">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-neutral-900 to-purple-950/30 p-8 sm:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-xl text-center md:text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">
                {copy.contactTitle}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-quiet)] leading-relaxed">
                {copy.contactText}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-400 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/25 transition-colors active:scale-[0.98]"
              >
                <MessageSquare size={16} />
                <span>{copy.contactCta}</span>
              </Link>
              <Link
                href="/plans"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line surface-tint hover:surface-tint-soft-hover px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors active:scale-[0.98]"
              >
                <span>{copy.plansCta}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
