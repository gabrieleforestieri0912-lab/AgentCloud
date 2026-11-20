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
import LandingCursorGlow from "@/components/LandingCursorGlow";
import { getEnabledAgentSlugs } from "@/lib/agents";

// Homepage: landing — layer fixed con gradiente e radiali azzurro/magenta.
// Due soli colori d'accento in tutta la pagina: azzurro #038bfe e magenta
// #d946ef; il resto è la scala neutra del tema.
export default function Home() {
 return (
 <div className="landing-page relative flex min-h-dvh flex-col overflow-x-clip surface-base">
 {/* Glow azzurro che segue il cursore: solo nella landing, sopra le
     sezioni ma sotto header e modal, mai abbastanza da coprire i testi. */}
 <LandingCursorGlow />
 <main
 id="main-content"
 className="relative z-content"
 >
 <Navbar />
 <HeroSection />
 <HowItWorksSection />
 {/* Disponibilità agenti calcolata qui (lato server): i feature flag sono
     env var solo server, quindi è l'unico posto dove valgono davvero. */}
 <MarketplaceSection availableSlugs={getEnabledAgentSlugs()} />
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
