"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/ThemeProvider";
import {
  CircuitLines,
  CloudOutline,
  DotGrid,
  GlowOrb,
  Grain,
  NodeConstellation,
  OrbitRings,
  Spotlight,
  StepConnector,
  trackSpotlight,
  useDecorInView,
} from "@/components/decor";

/** Il tema attivo è una classe su `<html>`, non uno stato React. */
function readThemeClass(): "light" | "dark" {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function subscribeTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function Panel({
  title,
  note,
  children,
  className = "",
}: {
  title: string;
  note: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
        <p className="text-xs text-[var(--ink-faint)]">{note}</p>
      </div>
      <div
        className={`relative isolate overflow-hidden rounded-2xl border border-line surface-base ${className}`}
      >
        {children}
      </div>
    </section>
  );
}

export default function DecorPreviewClient() {
  const { setTheme } = useTheme();
  // Lo stato "attivo" letto dall'`<html>` invece che dallo stato React: così il
  // primo render del client coincide con quello del server (che non può
  // conoscere localStorage) e non si genera un mismatch di idratazione.
  const activeTheme = useSyncExternalStore(
    subscribeTheme,
    readThemeClass,
    () => "light" as const,
  );
  const { ref: orbitsRef, inView: orbitsInView } = useDecorInView<HTMLDivElement>({
    rootMargin: "80px",
  });

  return (
    <div className="min-h-dvh surface-base px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Decorazioni di background
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-[var(--ink-muted)]">
              Banco di prova locale (404 in produzione). Ogni riquadro monta un
              componente di <code>components/decor/</code>; il tema cambia
              dall&apos;interruttore e resta salvato in localStorage.
            </p>
          </div>
          <div className="flex gap-2">
            {(["light", "dark"] as const).map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setTheme(theme)}
                aria-pressed={activeTheme === theme}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  activeTheme === theme
                    ? "bg-brand-500 text-white"
                    : "border border-line surface-tint text-white hover:surface-tint-soft-hover"
                }`}
              >
                {theme === "light" ? "Chiaro" : "Scuro"}
              </button>
            ))}
          </div>
        </header>

        <Panel
          title="Hero — alone, griglia, circuito, chip, grana"
          note="GlowOrb + DotGrid + CircuitLines + Grain + chip con drift"
          className="min-h-[420px]"
        >
          <GlowOrb className="start-1/2 top-1/3 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2" />
          <GlowOrb
            tone="cyan"
            className="start-[16%] top-[70%] h-64 w-64 -translate-x-1/2"
          />
          <DotGrid gap={22} />
          <CircuitLines className="-start-[18%] -top-[6%] h-[112%] w-[136%]" />
          <Grain />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
          >
            {[
              { label: "Shopify", x: "6%", y: "24%", delay: "0s" },
              { label: "Gmail", x: "9%", y: "62%", delay: "-3s" },
              { label: "Ordine #1042", x: "76%", y: "20%", delay: "-5s" },
              { label: "Carrello recuperato", x: "72%", y: "66%", delay: "-7s" },
            ].map((chip) => (
              <span
                key={chip.label}
                className="decor-anim-drift absolute rounded-full border border-line surface-glass-80 px-3 py-1.5 text-[11px] font-semibold text-[var(--ink-quiet)] backdrop-blur-sm"
                style={{ insetInlineStart: chip.x, top: chip.y, animationDelay: chip.delay }}
              >
                {chip.label}
              </span>
            ))}
          </div>

          <div className="relative z-content flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">
              Anteprima
            </p>
            <p className="mt-3 max-w-md text-3xl font-bold leading-tight text-[var(--ink)]">
              La rete di nodi e linee, dietro il contenuto
            </p>
            <div className="mt-8 w-full max-w-md rounded-[28px] border border-line surface-glass-60 px-5 py-4 text-start text-sm text-[var(--ink-muted)] backdrop-blur-2xl">
              Dicci cosa vorresti automatizzare…
            </div>
          </div>
        </Panel>

        <Panel
          title="Come funziona - circuito dei 4 passi"
          note="StepConnector: nodo e tratto per passo, accesi fino al passo attivo"
          className="p-6 sm:p-8"
        >
          <ol className="relative ms-6 space-y-6">
            {[
              "Scegli l'agente",
              "Collega i tuoi tool",
              "Scrivi cosa vuoi",
              "Guarda i risultati",
            ].map((step, index) => (
              <li key={step} className="relative">
                <StepConnector
                  lit={index <= 1}
                  isLast={index === 3}
                  nodeCenter={10}
                  className="-start-6"
                />
                <p className="text-sm font-semibold text-[var(--ink)]">{step}</p>
                <p className="mt-1 text-xs text-[var(--ink-faint)]">
                  Passo {index + 1} di 4
                </p>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          title="Marketplace — nuvola in outline + spotlight"
          note="CloudOutline dietro la fila; Spotlight segue il cursore (solo hover)"
          className="p-6 sm:p-8"
        >
          <CloudOutline className="start-1/2 top-6 h-[220px] w-[520px] -translate-x-1/2" />
          <div className="relative grid gap-4 sm:grid-cols-3">
            {["Supporto", "Ordini", "Recupero carrello"].map((name) => (
              <div
                key={name}
                onPointerMove={trackSpotlight}
                className="decor-spot-group relative overflow-hidden rounded-xl border border-line-hair surface-raised p-4 transition-colors hover:border-brand-500/20"
              >
                <Spotlight />
                <p className="relative text-sm font-bold text-[var(--ink)]">{name}</p>
                <p className="relative mt-1 text-xs leading-5 text-[var(--ink-muted)]">
                  Card di esempio: il bagliore compare solo col puntatore.
                </p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Funzionalità — sfondo alternato"
          note=".decor-mesh: due gradienti morbidi sopra la superficie di sezione"
          className="p-6 sm:p-8"
        >
          <div aria-hidden="true" className="decor-mesh absolute inset-0" />
          <Grain />
          <p className="relative z-content text-sm font-semibold text-[var(--ink)]">
            Banda alternata: rompe il bianco continuo (o il nero, in scuro).
          </p>
        </Panel>

        <Panel
          title="Integrazioni — orbite"
          note="OrbitRings: tre orbite, loghi contro-ruotati, pausa fuori viewport"
          className="h-[520px]"
        >
          <div
            ref={orbitsRef}
            data-decor-paused={!orbitsInView}
            className="absolute inset-0"
          >
            <OrbitRings
              animate
              logoSize={38}
              className="start-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2"
              center={
                <span className="grid h-16 w-16 place-items-center rounded-2xl border border-brand-500/40 bg-brand-500/10">
                  <Image
                    src="/agentcloud-transparent.png"
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 object-contain"
                  />
                </span>
              }
            />
          </div>
        </Panel>

        <Panel
          title="CTA finale — banda scura e costellazione"
          note=".decor-band + NodeConstellation + Grain (resta scura in entrambi i temi)"
        >
          <div aria-hidden="true" className="decor-band absolute inset-0" />
          <NodeConstellation className="inset-0 h-full w-full" />
          <Grain />
          <div className="relative z-content flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
            <p className="max-w-md text-3xl font-bold leading-tight text-[var(--ink)]">
              La banda scura resta scura anche in chiaro
            </p>
            <p className="mt-3 max-w-sm text-sm text-[var(--ink-muted)]">
              Testo bianco, fascio ciano dall&apos;alto, nodi collegati.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-xs font-bold text-brand-400">
              14 giorni di prova gratuita
            </span>
          </div>
        </Panel>

        <Panel
          title="Grana"
          note="Grain: rumore SVG statico, 2-3% di opacità"
          className="h-40"
        >
          <div className="absolute inset-0 surface-raised" />
          <Grain />
          <p className="relative z-content flex h-full items-center justify-center text-xs font-semibold text-[var(--ink-muted)]">
            Grana al 3,2% (scuro) / 2,2% (chiaro)
          </p>
        </Panel>
      </div>
    </div>
  );
}
