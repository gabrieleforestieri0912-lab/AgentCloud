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

// Homepage: landing — sfondo sfumato con i 4 colori secondari del logo
// (blu notte → blu scuro → blu petrolio → ciano luminoso) tramite la classe
// .landing-gradient, più l'alone .page-aurora (secondari) applicato dal
// Footer. Gli accenti di interfaccia restano brand-500 (azzurro primario).
export default function Home() {
 return (
 <div className="relative flex min-h-dvh flex-col overflow-x-clip landing-gradient">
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
