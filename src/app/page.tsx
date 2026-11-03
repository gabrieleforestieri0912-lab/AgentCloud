import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import MarketplaceSection from "@/components/MarketplaceSection";
import ProblemSolutionSection from "@/components/ProblemSolutionSection";
import FeaturesSection from "@/components/FeaturesSection";
import IntegrationsSection from "@/components/IntegrationsSection";
import UseCasesSection from "@/components/UseCasesSection";
import AppsSection from "@/components/AppsSection";
import SecuritySection from "@/components/SecuritySection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import LandingBackgroundIcons from "@/components/LandingBackgroundIcons";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";

// Homepage: landing — layer fixed con gradiente (dark-gradient-main, ha l'override
// per il tema chiaro in globals.css) + radiali + hairline, coerente con palette Ink/Paper.
export default async function Home() {
  const dict = getDictionary(await getLocale());
  const w = dict.waitlist;
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950">
      {/* Sfondo landing — fixed: background scuro (base near-black) */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, rgba(3,139,254,.18), transparent 32%), radial-gradient(circle at 85% 12%, rgba(234,67,53,.14), transparent 28%), radial-gradient(circle at 50% 85%, rgba(168,85,247,.12), transparent 36%)",
          }}
        />
      </div>
      {/* Icone fluttuanti di integrazioni e agenti nel background della landing */}
      <LandingBackgroundIcons />
      <main
        id="main-content"
        className="relative z-10"
      >
        <Navbar />
        <HeroSection />
        <HowItWorksSection />
        <MarketplaceSection />
        <ProblemSolutionSection />
        <FeaturesSection />
        <IntegrationsSection />
        <AppsSection />
        <UseCasesSection />
        <PricingSection />
        <SecuritySection />
        <FAQSection />
        <CTASection />
        {/* "Chi siamo" — la stessa sezione dei fondatori della waitlist, qui
            sotto la CTA: è il punto in cui l'utente legge chi ha costruito
            AgentCloud prima di decidere. Ancorata con id="chi-siamo". */}
        <AboutSection
          labels={{
            badge: w.chiSiamoBadge,
            title: w.chiSiamoTitle,
            sub: w.chiSiamoSub,
            gabRole: w.foundersGabRole,
            alleRole: w.foundersAlleRole,
            matteoRole: w.foundersMatteoRole,
            photosNote: w.teamPhotosNote,
            photosLink: w.teamPhotosLink,
          }}
        />
      </main>
      <Footer />
    </div>
  );
}
