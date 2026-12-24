import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";

// Pagina "Chi siamo": Server Component che genera metadati localizzati e
// dati strutturati JSON-LD (AboutPage) e compone i contenuti di marketing
// dal dizionario i18n della lingua attiva.

import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSiteUrl } from "@/lib/site-url";
import { localeAlternates, pageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const { about } = getDictionary(locale);
 return pageSeo({ title: about.metaTitle, description: about.metaDescription, path: "/about", locale });
}

export default async function AboutPage() {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 const about = dict.about;
 const BASE_URL = getSiteUrl();

 const aboutJsonLd = {
 "@context": "https://schema.org",
 "@type": "AboutPage",
 name: about.jsonLdName,
 description: about.subtitle,
 url: localeAlternates("/about", locale).canonical,
 mainEntity: { "@id": `${BASE_URL}/#organization` },
 isPartOf: { "@id": `${BASE_URL}/#website` },
 };

 return (
 <main className="min-h-dvh surface-base">
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
 />
 <Navbar />
 <section className="relative overflow-hidden px-4 pb-24 pt-28 sm:px-6 lg:px-8">
 <div className="pointer-events-none absolute inset-0 select-none page-aurora" />
 {/* Torna alla home: allineato al bordo sinistro della pagina, non
 alla colonna del contenuto. */}
 <Link
 href="/"
 className="mb-8 inline-flex text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
 >
 &larr; {about.backHome}
 </Link>
 <div className="relative mx-auto max-w-4xl">
 <span className="inline-block rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1 text-xs font-bold text-brand-300">
 {about.badge}
 </span>
 <PageTitle title={`${about.titleA} `} className="mt-5">
 <span className="text-brand-400">
 {about.titleB}
 </span>
 </PageTitle>
 <p className="mt-5 max-w-2xl text-lg font-semibold text-[var(--ink-quiet)]">
 {about.subtitle}
 </p>

 {/* Missione */}
 <Card className="mt-14 surface-tint-faint sm:p-8">
 <h2 className="text-xl font-bold text-[var(--ink)]">
 {about.missionTitle}
 </h2>
 <p className="mt-3 text-[var(--ink-muted)]">{about.missionText}</p>
 </Card>

 {/* Valori */}
 <div className="mt-16">
 <h2 className="text-2xl font-bold text-[var(--ink)]">
 {about.valuesTitle}
 </h2>
 <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
 {about.values.map((value) => (
 <Card key={value.title} className="surface-tint-faint">
 <h3 className="text-base font-bold text-[var(--ink)]">
 {value.title}
 </h3>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">{value.text}</p>
 </Card>
 ))}
 </div>
 </div>

 {/* Invito all'azione */}
 <div className="mt-16 rounded-2xl border border-brand-500/20 bg-brand-500/[0.04] p-6 sm:p-8 text-center">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{about.ctaTitle}</h2>
 <p className="mx-auto mt-3 max-w-xl text-[var(--ink-muted)]">
 {about.ctaText}
 </p>
 <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
  <Button href="/contact" size="lg">
   {about.ctaContact}
  </Button>
 </div>
 </div>

 <div className="mt-12 flex flex-wrap gap-4 text-sm font-semibold text-[var(--ink-muted)]">
 <Link href="/agents" className="hover:text-brand-300">
 AgentCloud → {dict.navbar.marketplace}
 </Link>
 </div>
 </div>
 </section>
 <Footer />
 </main>
 );
}
