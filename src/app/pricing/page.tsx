import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PricingSection from "@/components/PricingSection";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";
import { getSessionUser } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const title = locale === "it" ? "Piani e prezzi" : "Pricing";
  const description =
    locale === "it"
      ? "Scegli il piano AgentCloud più adatto a te: Free, Pro, Business, Enterprise. Inizia gratis, nessuna carta richiesta."
      : "Choose the AgentCloud plan that fits you: Free, Pro, Business, Enterprise. Start free, no card required.";
  return pageSeo({ title, description, path: "/pricing", locale });
}

export default async function PricingPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const user = await getSessionUser();
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950">
      <Navbar />
      <main className="flex-1">
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
