"use client";

/**
 * Sezione FAQ della landing: domande in accordion.
 * Sono aperte simultaneamente (non si chiudono a vicenda)
 * e non hanno animazione.
 */
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Sparkles, BookOpen } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export default function FAQSection() {
  const { dict } = useLanguage();
  // Traccia quali indici sono aperti (permette più aperte contemporaneamente)
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());

  const faqs = dict.faq.items;
  // FAQ aggiuntive: collegamenti, prova gratuita, dati e integrazioni.
  // Vivono nel dizionario perché finiscono anche nel JSON-LD della pagina: un
  // testo italiano in un blocco structured data serve ai motori di ricerca di
  // qualsiasi lingua, non solo agli utenti italiani.
  const extraFaqs = dict.faq.extra;
  const allFaqs = [...faqs, ...extraFaqs];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <section id="faq" className="py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-6 flex items-center justify-center gap-2">
            <Sparkles size={13} className="text-brand-400" />
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-brand-400">
              {dict.faq.badge}
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            {dict.faq.titleA}{" "}
            <span className="bg-linear-to-r from-brand-500 to-pink-500 bg-clip-text text-transparent">
              {dict.faq.titleB}
            </span>
          </h2>
        </div>

        {/* FAQs Accordion Grid */}
        <div className="space-y-3">
          {allFaqs.map((faq, i) => (
            <div
              key={i}
              className={`bg-neutral-900 border rounded-2xl overflow-hidden ${
                openIndexes.has(i)
                  ? "border-brand-500/30 shadow-sm shadow-brand-500/10"
                  : "border-white/5 hover:border-white/10"
              }`}
            >
              <button
                className="w-full flex items-center justify-between px-6 py-4.5 text-left focus:outline-none cursor-pointer"
                onClick={() =>
                  setOpenIndexes((prev) => {
                    const next = new Set(prev);
                    if (next.has(i)) {
                      next.delete(i);
                    } else {
                      next.add(i);
                    }
                    return next;
                  })
                }
                aria-expanded={openIndexes.has(i)}
                aria-controls={`faq-answer-${i}`}
              >
                <span
                  className={`text-base font-bold pr-4 ${
                    openIndexes.has(i) ? "text-brand-400" : "text-neutral-200"
                  }`}
                >
                  {faq.q}
                </span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 ${
                    openIndexes.has(i) ? "rotate-180 text-brand-400" : "text-neutral-500"
                  }`}
                />
              </button>

              {openIndexes.has(i) && (
                <div
                  id={`faq-answer-${i}`}
                  className="px-6 pb-5"
                >
                  <p className="text-sm font-semibold text-neutral-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact info & Docs Link */}
        <div className="text-center mt-10 space-y-2">
          <p className="text-sm font-semibold text-neutral-400 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>{dict.faq.stillQuestions}</span>
            <Link
              href="/contact"
              className="text-brand-400 font-bold hover:text-brand-300 transition-colors"
            >
              {dict.faq.contactSupport}
            </Link>
            <span className="text-neutral-600 hidden sm:inline">•</span>
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 text-neutral-300 font-bold hover:text-brand-400 transition-colors"
            >
              <BookOpen size={14} className="text-brand-400" />
              <span>Cerca nella documentazione</span>
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
