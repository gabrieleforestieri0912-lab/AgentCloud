import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TrustedBySection from "@/components/TrustedBySection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CoreAgentsSection from "@/components/CoreAgentsSection";
import TrustProofSection from "@/components/TrustProofSection";
import SecurityStrip from "@/components/SecurityStrip";
import FeaturesSection from "@/components/FeaturesSection";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import { getEnabledAgentSlugs } from "@/lib/agents";

// La landing usa sempre il tema chiaro; gli accenti restano limitati alla palette del brand.
export default function Home() {
  return (
    <div className="landing-page relative flex min-h-dvh flex-col overflow-x-clip surface-base">
      <main id="main-content" className="relative z-content">
        <Navbar />
        <HeroSection />
        <TrustedBySection />
        <HowItWorksSection />
        {/* Disponibilità agenti calcolata qui (lato server): i feature flag sono
            env var solo server, quindi è l'unico posto dove valgono davvero. */}
        <CoreAgentsSection availableSlugs={getEnabledAgentSlugs()} />
        <TrustProofSection />
        <SecurityStrip />
        <FeaturesSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
