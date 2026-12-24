import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";

// Pagina Termini di servizio: contenuto legale statico localizzato via
// dizionario i18n, con metadati generati per lingua.

import Footer from "@/components/Footer";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLegalDocument } from "@/lib/i18n/legal";
import { pageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 // Il titolo del documento: il template del layout aggiunge " | AgentCloud".
 const legal = getLegalDocument(locale, "terms");
 const description = (legal.sections[0]?.paragraphs[0] ?? legal.title).slice(0, 160);
 return pageSeo({
 title: legal.title,
 description,
 path: "/terms",
 locale,
 });
}

export default async function TermsPage() {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 // Documento localizzato: it/en dal dizionario, es/de/fr tradotti in legal.ts.
 const legal = getLegalDocument(locale, "terms");

 return (
 <main className="relative min-h-dvh overflow-x-hidden dark-gradient-main">
 {/* Sfondo decorativo — stesso linguaggio visivo dell'hero */}
 <div className="absolute inset-0 opacity-[0.35] pointer-events-none select-none page-aurora" />

 <Navbar />
 <section className="relative z-content px-4 pb-20 pt-28 sm:px-6 lg:px-8">
 {/* Torna alla home: allineato al bordo sinistro della pagina, non
 alla colonna del testo. */}
 <Link
 href="/"
 className="mb-8 inline-flex py-1 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
 >
 &larr; {legal.backHome}
 </Link>
 <div className="mx-auto max-w-3xl">
 <h1 className="mb-8 text-4xl font-bold tracking-tight text-[var(--ink)]">
 {legal.title}
 </h1>
 <div className="prose prose-invert max-w-none space-y-6 text-[var(--ink-muted)]">
 <p>{legal.lastUpdated}</p>

 {legal.sections.map((section) => (
 <div key={section.heading}>
 <h2 className="text-xl font-bold text-[var(--ink)]">
 {section.heading}
 </h2>
 {section.paragraphs.map((paragraph, i) => (
 <p key={i}>{paragraph}</p>
 ))}
 </div>
 ))}

 {/* Rimandi incrociati: i tre documenti legali si completano a vicenda. */}
 <p className="flex flex-wrap gap-x-6 gap-y-2">
 <Link
 href="/refunds"
 className="font-semibold text-brand-400 hover:text-brand-300"
 >
 {dict.legal.seeRefunds}
 </Link>
 <Link
 href="/privacy"
 className="font-semibold text-brand-400 hover:text-brand-300"
 >
 {dict.legal.seePrivacy}
 </Link>
 </p>
 </div>
 </div>
 </section>
 <Footer />
 </main>
 );
}
