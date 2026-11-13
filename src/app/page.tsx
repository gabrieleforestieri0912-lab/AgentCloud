import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import MarketplaceSection from "@/components/MarketplaceSection";
import FeaturesSection from "@/components/FeaturesSection";
import IntegrationsSection from "@/components/IntegrationsSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import TryAgentSection from "@/components/TryAgentSection";
import PricingSection from "@/components/PricingSection";
import Footer from "@/components/Footer";

// Homepage: landing — layer fixed con gradiente (dark-gradient-main, ha l'override
// per il tema chiaro in globals.css) + radiali azzurro/magenta + hairline.
// Due soli colori d'accento in tutta la pagina: azzurro #038bfe e magenta
// #d946ef; il resto è la scala neutra del tema.
export default function Home() {
 return (
 <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-neutral-950">
 <main
 id="main-content"
 className="relative z-content"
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
 {/* Provalo adesso: un secondo accesso alla chat, funzionante come
     quello della hero, dentro un contenitore azzurro con bordi
     arrotondati. Sta subito prima del footer. */}
 <TryAgentSection />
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
