import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PricingSection from "@/components/PricingSection";
import { HelpCircle } from "lucide-react";
import { getLocale } from "@/lib/i18n/locale";
import { getPricingCopy } from "@/lib/i18n/pricing";

/**
 * Pagina prezzi: il contenuto (intestazione, card dei piani, tabella di
 * confronto, CTA finale) vive in `PricingSection`, la stessa sezione
 * renderizzata nella landing con id="prezzi". Qui viene montata come pagina
 * dedicata (titolo in h1) e resta solo il blocco FAQ specifico dei piani.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getPricingCopy(await getLocale());
  return {
    title: meta.title,
    description: meta.description,
  };
}
export default function PricingPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-neutral-950 text-white">
      {/* Background glow effects */}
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

      <Navbar />

      <main className="relative z-10 flex-1 pt-16 sm:pt-24">
        <PricingSection asPage />

        {/* FAQ Section — specifica dei piani, vive solo su questa pagina */}
        <div className="mt-20 sm:mt-28 pb-24">
          <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400">
                <HelpCircle size={14} />
                Domande Frequenti
              </div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Tutto quello che vuoi sapere sui piani
              </h2>
            </div>

            <div className="mx-auto mt-10 grid max-w-4xl gap-4">
              <div className="rounded-2xl border border-white/5 bg-neutral-900/60 p-6">
                <h3 className="text-base font-bold text-white">
                  Serve una carta di credito per iniziare la prova di 14 giorni?
                </h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  No, assolutamente. Puoi avviare la prova gratuita di 14 giorni inserendo semplicemente la tua email o effettuando l&apos;accesso con Google. Al termine dei 14 giorni non ci sarà alcun addebito a sorpresa: sarai tu a decidere se attivare il piano Starter o Pro.
                </p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-neutral-900/60 p-6">
                <h3 className="text-base font-bold text-white">
                  Come funzionano i 3 agenti inclusi nel piano Starter da €9,99/mese?
                </h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  Nel piano Starter puoi scegliere e mantenere attivi contemporaneamente 3 agenti della nostra suite e-commerce (ad esempio Assistente Clienti, Controllo Ordini e Spedizioni, e Report e Insight). Puoi cambiare gli agenti selezionati ogni volta che ne hai bisogno dal tuo pannello di controllo.
                </p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-neutral-900/60 p-6">
                <h3 className="text-base font-bold text-white">
                  Posso disdire o cambiare piano in qualsiasi momento?
                </h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  Sì. Non ci sono contratti a lungo termine o vincoli. Puoi passare da Starter a Pro, oppure disdire con un solo clic dal tuo portale di fatturazione nelle Impostazioni.
                </p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-neutral-900/60 p-6">
                <h3 className="text-base font-bold text-white">
                  Cosa succede se consumo tutti i token del mio piano?
                </h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  I token inclusi coprono ampiamente l&apos;operatività media di uno store. Se dovessi esaurirli, il servizio non viene interrotto bruscamente: puoi ricaricare token aggiuntivi al costo trasparente di soli €0,30 ogni 1.000 token, oppure effettuare l&apos;upgrade al piano superiore.
                </p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-neutral-900/60 p-6">
                <h3 className="text-base font-bold text-white">
                  Quali piattaforme di e-commerce sono supportate?
                </h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  AgentCloud si integra nativamente con Shopify e WooCommerce, oltre a connettersi con corrieri di spedizione, caselle Gmail/Outlook, WhatsApp e sistemi di email marketing come Klaviyo e Mailchimp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
