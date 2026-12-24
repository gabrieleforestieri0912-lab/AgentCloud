import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HomeHero from "@/components/HomeHero";
import HowItWorksSection from "@/components/HowItWorksSection";
import CoreAgentsSection from "@/components/CoreAgentsSection";
import IntegrationStepsSection from "@/components/IntegrationStepsSection";
import SecurityStrip from "@/components/SecurityStrip";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import { getLocale } from "@/lib/i18n/locale";
import { localeAlternates } from "@/lib/seo";

// Gli hreflang stanno qui e non nel layout: le altre pagine li erediterebbero.
export async function generateMetadata(): Promise<Metadata> {
  return { alternates: localeAlternates("/", await getLocale()) };
}

// La landing usa i token del tema: chiara o scura secondo la scelta dell'utente (vedi theme-script).
export default function Home() {
  return (
    <div className="landing-page relative flex min-h-dvh flex-col overflow-x-clip surface-base">
      <main id="main-content" className="relative z-content">
        <Navbar />
        <HomeHero />
        <HowItWorksSection />
        <CoreAgentsSection />
        <IntegrationStepsSection />
        <SecurityStrip />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
