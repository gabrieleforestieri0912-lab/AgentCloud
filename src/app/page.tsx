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
import { Grain } from "@/components/decor";

// Homepage: landing. Il fondo è il nero del tema (o la carta in tema
// chiaro) e le sezioni ci mettono sopra le proprie decorazioni; in
// mezzo a tutto c'è la grana, che toglie l'effetto "plastica" dei
// gradienti lisci.
export default function Home() {
 return (
 <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-neutral-950">
 {/* Grana sugli sfondi: sta sotto `main` (z-10), quindi si vede solo
     dove il fondo è scoperto e non passa mai sopra il testo. */}
 <div className="pointer-events-none fixed inset-0 z-0">
  <Grain opacity={0.025} />
 </div>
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
