import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PRICING_TIERS } from "@/lib/billing/pricing";
import {
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  ArrowRight,
  Bot,
  Store,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Prezzi e Piani · AgentCloud",
  description:
    "Piani semplici e trasparenti per il tuo e-commerce. Prova gratuita di 14 giorni senza carta di credito. Starter da €9,99/mese e Pro da €99/mese.",
};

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

      <main className="relative z-10 flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
              <Sparkles size={14} />
              Piani e Prezzi Trasparenti
            </div>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Il tuo e-commerce.{" "}
              <span className="bg-linear-to-r from-brand-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
                Un team AI al tuo fianco.
              </span>
            </h1>
            <p className="mt-5 text-lg leading-8 text-neutral-400">
              Inizia subito con la prova completa di 14 giorni: zero vincoli, nessuna carta di credito.
              Passa a Starter per automatizzare i flussi chiave o attiva Pro per l&apos;intera squadra.
            </p>

            {/* Quick trust pill */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-neutral-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-emerald-400" />
                14 giorni gratis senza carta
              </span>
              <span className="flex items-center gap-1.5">
                <Store size={16} className="text-brand-400" />
                Shopify &amp; WooCommerce compatibile
              </span>
              <span className="flex items-center gap-1.5">
                <Zap size={16} className="text-amber-400" />
                Setup in 2 minuti
              </span>
            </div>
          </div>

          {/* Pricing cards grid */}
          <div className="mt-14 grid gap-8 lg:grid-cols-3 lg:items-stretch">
            {PRICING_TIERS.map((tier) => {
              const isStarter = tier.id === "starter";
              const isPro = tier.id === "pro";
              const isTrial = tier.id === "trial";

              return (
                <div
                  key={tier.id}
                  className={`relative flex flex-col justify-between rounded-3xl p-8 transition-all duration-300 ${
                    tier.highlight
                      ? "border-2 border-brand-500 bg-neutral-900/90 shadow-2xl shadow-brand-500/20 lg:-translate-y-2"
                      : "border border-white/10 bg-neutral-900/60 hover:border-white/20 hover:bg-neutral-900/80"
                  }`}
                >
                  {/* Popular badge */}
                  {tier.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                          tier.highlight
                            ? "bg-brand-500 text-white shadow-lg shadow-brand-500/40"
                            : "border border-white/10 bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {tier.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    {/* Tier Title & Agent Count */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">{tier.name}</h2>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-brand-400">
                          <Bot size={14} />
                          {tier.agentLimitDisplay}
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-neutral-400">
                      {tier.description}
                    </p>

                    {/* Price display */}
                    <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                      <span className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                        {tier.priceDisplay}
                      </span>
                      <span className="text-sm font-semibold text-neutral-400">
                        {tier.billingPeriod}
                      </span>
                    </div>

                    {/* Feature list */}
                    <div className="mt-6 space-y-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                        Cosa include:
                      </p>
                      <ul className="space-y-2.5 text-sm">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-neutral-300">
                            <Check
                              size={16}
                              className={`mt-0.5 shrink-0 ${
                                tier.highlight ? "text-brand-400" : "text-emerald-400"
                              }`}
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* CTA button */}
                  <div className="mt-8 pt-4">
                    <Link
                      href={tier.ctaHref}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition-all duration-200 ${
                        tier.highlight
                          ? "bg-brand-500 text-white shadow-xl shadow-brand-500/30 hover:bg-brand-400 hover:shadow-brand-500/50 hover:-translate-y-0.5 active:scale-[0.98]"
                          : isPro
                          ? "border border-brand-500/50 bg-brand-500/10 text-brand-300 hover:bg-brand-500/20 hover:border-brand-500"
                          : "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20"
                      }`}
                    >
                      {tier.cta}
                      <ArrowRight size={16} />
                    </Link>
                    <p className="mt-2.5 text-center text-xs text-neutral-500">
                      {isTrial
                        ? "Nessuna carta richiesta • 14 giorni pieni"
                        : isStarter
                        ? "Disdici online in 1 click in ogni momento"
                        : "Fatturazione aziendale con SLA incluso"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparison Table */}
          <div className="mt-20 sm:mt-28">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Confronta i dettagli dei piani
              </h2>
              <p className="mt-3 text-base text-neutral-400">
                Tutto ciò che serve per scegliere la configurazione giusta per il tuo volume di vendite.
              </p>
            </div>

            <div className="mt-10 overflow-x-auto rounded-3xl border border-white/10 bg-neutral-900/50 p-4 sm:p-6">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-400">
                    <th className="py-4 font-bold text-white">Funzionalità e Agenti</th>
                    <th className="py-4 text-center font-bold text-neutral-300">Trial (14 gg)</th>
                    <th className="py-4 text-center font-bold text-brand-400">Starter</th>
                    <th className="py-4 text-center font-bold text-purple-400">Pro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-neutral-300">
                  <tr>
                    <td className="py-3.5 font-medium">Prezzo mensile</td>
                    <td className="py-3.5 text-center font-bold text-white">€0</td>
                    <td className="py-3.5 text-center font-bold text-white">€9,99/mese</td>
                    <td className="py-3.5 text-center font-bold text-white">€99/mese</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Numero agenti contemporanei</td>
                    <td className="py-3.5 text-center">5 (in prova)</td>
                    <td className="py-3.5 text-center font-semibold text-brand-400">3 agenti a scelta</td>
                    <td className="py-3.5 text-center font-semibold text-purple-400">Tutti i 5 agenti</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Token inclusi al mese</td>
                    <td className="py-3.5 text-center">50.000</td>
                    <td className="py-3.5 text-center">300.000</td>
                    <td className="py-3.5 text-center font-semibold text-white">1.500.000</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Assistente Clienti (support-agent)</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Controllo Ordini &amp; Spedizioni (order-shipping-manager)</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Report &amp; Insight Vendite (business-manager)</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-emerald-400">Avanzato + Predittivo</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Gestione Magazzino &amp; Scorte (inventory-logistics)</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-neutral-400">Opzione nei 3 agenti</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso con alert</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Marketing Assistant &amp; Carrelli (cart-recovery-agent)</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso</td>
                    <td className="py-3.5 text-center text-neutral-400">Opzione nei 3 agenti</td>
                    <td className="py-3.5 text-center text-emerald-400">Incluso (Email &amp; WhatsApp)</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Integrazione Shopify &amp; WooCommerce</td>
                    <td className="py-3.5 text-center text-emerald-400">Inclusa</td>
                    <td className="py-3.5 text-center text-emerald-400">Inclusa</td>
                    <td className="py-3.5 text-center text-emerald-400">Inclusa</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Canali di messaggistica</td>
                    <td className="py-3.5 text-center">Web Chat</td>
                    <td className="py-3.5 text-center">Web Chat + Email</td>
                    <td className="py-3.5 text-center font-semibold text-white">Web + Email + WhatsApp</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-medium">Supporto e assistenza</td>
                    <td className="py-3.5 text-center">Email standard</td>
                    <td className="py-3.5 text-center">Email prioritaria entro 24h</td>
                    <td className="py-3.5 text-center font-semibold text-purple-400">Dedicato 7/7 con SLA</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-20 sm:mt-28">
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

          {/* Bottom CTA Card */}
          <div className="mt-20 overflow-hidden rounded-3xl border border-brand-500/30 bg-linear-to-r from-brand-950 via-neutral-900 to-purple-950/40 p-8 text-center sm:p-12">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Pronto a moltiplicare l&apos;efficienza del tuo e-commerce?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-neutral-300">
              Collega il tuo store in 2 minuti e lascia che i tuoi agenti AI gestiscano clienti, tracking e magazzino.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-500/30 hover:bg-brand-400"
              >
                Inizia la prova gratuita di 14 giorni
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-neutral-300 hover:bg-white/10 hover:text-white"
              >
                Parla con un esperto
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

