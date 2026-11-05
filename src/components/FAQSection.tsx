"use client";

/**
 * Sezione FAQ della landing: domande in accordion.
 * Sono aperte simultaneamente (non si chiudono a vicenda)
 * e non hanno animazione.
 */
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, BookOpen } from "lucide-react";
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
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            {dict.faq.titleA} {dict.faq.titleB}
          </h2>
        </div>

        {/* FAQ: lista editoriale con divideri, niente card-box */}
        <div className="divide-y divide-white/5">
          {allFaqs.map((faq, i) => {
            const open = openIndexes.has(i);
            return (
              <div key={i}>
                <button
                  type="button"
                  className="group w-full flex items-center justify-between gap-4 px-2 sm:px-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-2xl"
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
                  aria-expanded={open}
                  aria-controls={`faq-answer-${i}`}
                >
                  <span
                    className={`text-base font-semibold pr-4 transition-colors sm:text-lg ${
                      open ? "text-white" : "text-neutral-200 group-hover:text-white"
                    }`}
                  >
                    {faq.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-neutral-400 transition-transform duration-300 ${
                      open ? "rotate-180 text-brand-500" : "group-hover:text-neutral-200"
                    }`}
                  />
                </button>

                {open && (
                  <div id={`faq-answer-${i}`} className="px-2 pb-5 sm:px-6">
                    <p className="text-sm font-medium leading-relaxed text-neutral-400">
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact info & Docs Link */}
        <div className="text-center mt-10 space-y-2">
          <p className="text-sm font-medium text-neutral-400 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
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
