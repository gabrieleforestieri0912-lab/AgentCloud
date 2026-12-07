import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PricingPlans } from "@/components/PricingSection";
import { getLocale } from "@/lib/i18n/locale";
import { pricingCopy } from "@/lib/i18n/pricing";
import { pageSeo } from "@/lib/seo";

/**
 * Pagina prezzi dedicata: le stesse card della landing, più il confronto
 * completo per sezioni e le domande frequenti sui piani. La landing mostra
 * solo le card e rimanda qui per il dettaglio.
 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = pricingCopy(locale);
  return pageSeo({
    title: copy.pageTitle,
    description: copy.pageSubtitle,
    path: "/plans",
    locale,
  });
}

export default async function PricingPage() {
  const locale = await getLocale();
  const copy = pricingCopy(locale);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="landing-page relative min-h-dvh overflow-x-clip surface-base">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div className="absolute inset-0 opacity-[0.35] page-aurora" />
      </div>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="relative z-content pb-20 pt-28 sm:pt-32">
        <PricingPlans heading="h1" includeComparison includeFaq />
      </div>
      <Footer />
    </main>
  );
}
