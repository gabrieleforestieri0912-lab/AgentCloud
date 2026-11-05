"use client";

/**
 * Sezione FAQ della landing.
 *
 * Impostazione editoriale a due colonne: il titolo apre la sezione a sinistra
 * (resta appeso mentre si scorre la lista), le domande vivono in una colonna
 * a destra divisa da hairline. Nessuna card e nessun badge: il "+" ruota in
 * "×" all'apertura e la risposta si apre con un'altezza animata.
 */
import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export default function FAQSection() {
  const { dict } = useLanguage();
  // Più domande possono restare aperte insieme.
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

  function toggle(i: number) {
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(i)) {
        next.delete(i);
      } else {
        next.add(i);
      }
      return next;
    });
  }

  return (
    <section id="faq" className="py-20 sm:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Titolo e rimandi: colonna sinistra, appesa durante lo scroll */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <h2 className="max-w-sm text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {dict.faq.titleA} {dict.faq.titleB}
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-neutral-400">
              {dict.faq.stillQuestions}
            </p>
            <div className="mt-3 flex flex-col items-start gap-2">
              <Link
                href="/contact"
                className="text-sm font-semibold text-neutral-200 underline decoration-white/15 underline-offset-4 transition-colors hover:text-white hover:decoration-brand-400"
              >
                {dict.faq.contactSupport}
              </Link>
              <Link
                href="/docs"
                className="text-sm font-semibold text-neutral-200 underline decoration-white/15 underline-offset-4 transition-colors hover:text-white hover:decoration-brand-400"
              >
                {dict.faq.docsSearch}
              </Link>
            </div>
          </div>

          {/* Domande: lista a hairline, nessuna card */}
          <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
            {allFaqs.map((faq, i) => {
              const open = openIndexes.has(i);
              return (
                <div key={i}>
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={open}
                    aria-controls={`faq-answer-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:py-6"
                  >
                    <span className="text-base font-semibold text-neutral-100 transition-colors group-hover:text-white sm:text-lg">
                      {faq.q}
                    </span>
                    <Plus
                      size={20}
                      aria-hidden
                      className={`shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                        open
                          ? "rotate-45 text-brand-400"
                          : "text-neutral-500 group-hover:text-white"
                      }`}
                    />
                  </button>

                  <div
                    id={`faq-answer-${i}`}
                    aria-hidden={!open}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 pr-8 text-sm leading-relaxed text-neutral-400 sm:text-[15px]">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
