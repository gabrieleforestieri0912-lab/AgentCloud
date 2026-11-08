import Navbar from "@/components/Navbar";
import LandingHero from "@/components/landing/LandingHero";
import LogoStrip from "@/components/landing/LogoStrip";
import HowItWorks from "@/components/landing/HowItWorks";
import FeaturedAgents from "@/components/landing/FeaturedAgents";
import PricingHome from "@/components/landing/PricingHome";
import FaqHome from "@/components/landing/FaqHome";
import FinalCta from "@/components/landing/FinalCta";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Agenti AI che gestiscono ordini, clienti e magazzino del tuo store",
  description: "Scegli un agente, collega i tuoi strumenti e delega il lavoro in chat.",
};

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950">
      <main id="main-content" className="relative z-10">
        <Navbar />
        <LandingHero />
        <LogoStrip />
        <HowItWorks />
        <FeaturedAgents />
        <PricingHome />
        <FaqHome />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}