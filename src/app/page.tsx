import Navbar from "@/components/Navbar";
import HomeHero from "@/components/HomeHero";
import CapabilitiesSection from "@/components/CapabilitiesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CoreAgentsSection from "@/components/CoreAgentsSection";
import IntegrationStepsSection from "@/components/IntegrationStepsSection";
import SecurityStrip from "@/components/SecurityStrip";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
// Il sito pubblico è sempre chiaro (vedi theme-script): la landing usa i token del tema.
export default function Home() {
  return (
    <div className="landing-page relative flex min-h-dvh flex-col overflow-x-clip surface-base">
      <main id="main-content" className="relative z-content">
        <Navbar />
        <HomeHero />
        <HowItWorksSection />
        <CapabilitiesSection />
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
