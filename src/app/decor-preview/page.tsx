import {
  CardSpotlight,
  CircuitLines,
  DotGrid,
  FloatingChips,
  GlowOrb,
  Grain,
  LogoOutline,
  NodeConstellation,
  OrbitRings,
} from "@/components/decor";

/**
 * PAGINA DI PROVA dei componenti decorativi.
 *
 * Vive solo in locale (non è nel sitemap, non è linkata, e va tolta
 * prima del merge finale): serve a vedere i componenti in chiaro e
 * scuro senza toccare le sezioni reali.
 *
 * I provider (lingua, tema) arrivano dal layout radice.
 */
export default function DecorPreviewPage() {
  return (
    <main className="relative min-h-dvh overflow-x-clip bg-neutral-950">
          {/* Grana su tutta la pagina */}
          <div className="pointer-events-none fixed inset-0 z-0">
            <Grain opacity={0.03} />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl space-y-16 px-6 py-16">
            <h1 className="text-3xl font-bold text-white">
              Anteprima decorazioni
            </h1>

            {/* Hero */}
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 px-6 py-20">
              <GlowOrb
                toneClassName="text-brand-500/25"
                width="70%"
                height="70%"
                top="38%"
              />
              <GlowOrb
                toneClassName="text-secondary-500/20"
                width="50%"
                height="50%"
                top="72%"
                left="50%"
              />
              <DotGrid toneClassName="text-brand-500/20" />
              <CircuitLines toneClassName="text-brand-500/25" />
              <FloatingChips
                labels={["Shopify", "Gmail", "WooCommerce", "Ordine #1042"]}
              />
              <div className="relative z-10 text-center">
                <h2 className="text-4xl font-bold text-white">
                  Run your business with
                </h2>
                <div className="mt-6 inline-block rounded-[28px] bg-brand-500 px-6 py-2.5 text-3xl font-bold text-white">
                  AI execution
                </div>
                <div className="mx-auto mt-10 max-w-2xl rounded-[32px] border border-white/10 bg-neutral-900/60 p-6 text-left text-neutral-400">
                  Dicci cosa vorresti automatizzare…
                </div>
              </div>
            </section>

            {/* Sfondo alternato + mesh */}
            <section className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-20">
              <div className="decor-glow pointer-events-none absolute left-[20%] top-[20%] h-[50%] w-[60%] text-brand-500/15" />
              <div className="decor-glow pointer-events-none absolute bottom-[10%] right-[15%] h-[45%] w-[50%] text-secondary-500/12" />
              <h2 className="relative z-10 text-2xl font-bold text-white">
                Sfondo alternato (bg-secondary-950)
              </h2>
            </section>

            {/* Marketplace: sagoma del logo + spotlight */}
            <section className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-20">
              <LogoOutline
                toneClassName="text-brand-500/10"
                className="left-1/2 top-1/2 w-[640px] -translate-x-1/2 -translate-y-1/2"
              />
              <div className="relative z-10 grid gap-4 sm:grid-cols-3">
                {["A", "B", "C"].map((c) => (
                  <div
                    key={c}
                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 p-6"
                  >
                    <CardSpotlight />
                    <p className="relative text-white">Card {c}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Integrazioni: orbite */}
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 px-6 py-20">
              <OrbitRings toneClassName="text-brand-500/30" size="70%" />
              <div className="relative z-10 flex h-64 items-center justify-center">
                <div className="h-16 w-16 rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/40" />
              </div>
            </section>

            {/* CTA: banda scura */}
            <section className="band-cta relative overflow-hidden rounded-3xl px-6 py-20">
              <NodeConstellation toneClassName="text-secondary-500/30" />
              <div className="decor-beam pointer-events-none absolute inset-y-0 left-0 w-full text-secondary-500/25" />
              <h2 className="relative z-10 text-2xl font-bold text-fixed-white">
                Banda CTA
              </h2>
            </section>
          </div>
    </main>
  );
}
