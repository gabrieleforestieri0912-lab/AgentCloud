import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import MarketplaceSection from "@/components/MarketplaceSection";
import FeaturesSection from "@/components/FeaturesSection";
import IntegrationsSection from "@/components/IntegrationsSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import PricingSection from "@/components/PricingSection";
import Footer from "@/components/Footer";
import LandingBackgroundIcons from "@/components/LandingBackgroundIcons";

// Homepage: landing — layer fixed con gradiente (dark-gradient-main, ha l'override
// per il tema chiaro in globals.css) + radiali azzurro/magenta + hairline.
// Due soli colori d'accento in tutta la pagina: azzurro #038bfe e magenta
// #d946ef; il resto è la scala neutra del tema.
export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950">
      {/* Sfondo landing — fixed: background scuro (base near-black) */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, rgba(3,139,254,.18), transparent 32%), radial-gradient(circle at 85% 12%, rgba(217,70,239,.14), transparent 28%), radial-gradient(circle at 50% 85%, rgba(3,139,254,.10), transparent 36%)",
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
        <FeaturesSection />
        <IntegrationsSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
        {/* "Chi siamo": la sezione dei fondatori vive ora nella pagina
            dedicata /about, entrata dal dropdown "Risorse" della navbar.
            ProblemSolution, UseCases e Apps non compongono più la landing:
            si sovrapponevano a marketplace/features e, per le app, alla
            pagina dedicata /apps. */}
      </main>
      <Footer />
    </div>
  );
}
