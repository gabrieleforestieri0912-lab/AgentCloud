import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CapabilitiesSection from "@/components/CapabilitiesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CoreAgentsSection from "@/components/CoreAgentsSection";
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
        <HeroSection />
        <HowItWorksSection />
        <CapabilitiesSection />
        <CoreAgentsSection />
        <SecurityStrip />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
