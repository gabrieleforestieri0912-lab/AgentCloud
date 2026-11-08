"use client";
import { useState } from "react";
import VideoModal from "./VideoModal";

export default function LandingHero() {
  const [videoOpen, setVideoOpen] = useState(false);
  return (
    <section className="mx-auto max-w-6xl px-6 pt-20 pb-16">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Agenti AI che gestiscono ordini, clienti e magazzino del tuo store
          </h1>
          <p className="mt-5 text-lg text-neutral-300">
            Scegli un agente, collega i tuoi strumenti e delega il lavoro in chat.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="/signup"
              className="rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-500/20 hover:bg-brand-600"
            >
              Inizia gratis
            </a>
            <button
              onClick={() => setVideoOpen(true)}
              className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-white hover:bg-white/5"
            >
              Guarda il video
            </button>
          </div>
          <p className="mt-4 text-sm text-neutral-400">
            Nessuna carta richiesta · Disdici quando vuoi
          </p>
        </div>
        <div className="relative">
          <div className="rounded-2xl border border-white/10 bg-neutral-900 p-2 shadow-2xl shadow-brand-500/10">
            <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2">
              <span className="h-3 w-3 rounded-full bg-red-500/70" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
              <span className="h-3 w-3 rounded-full bg-green-500/70" />
              <span className="ml-2 text-xs text-neutral-500">agentcloud.agency/dashboard</span>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-white/5 p-3">
                  <p className="text-xs text-neutral-400">Ordini oggi</p>
                  <p className="text-xl font-bold text-white">42</p>
                </div>
                <div className="rounded-lg bg-white/5 p-3">
                  <p className="text-xs text-neutral-400">Agenti attivi</p>
                  <p className="text-xl font-bold text-white">3</p>
                </div>
                <div className="rounded-lg bg-white/5 p-3">
                  <p className="text-xs text-neutral-400">Task completati</p>
                  <p className="text-xl font-bold text-white">128</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {["#1042 spedito", "#1041 in lavorazione", "#1040 consegnato"].map((t) => (
                  <div key={t} className="rounded-lg bg-white/5 px-3 py-2 text-sm text-neutral-300">
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </section>
  );
}