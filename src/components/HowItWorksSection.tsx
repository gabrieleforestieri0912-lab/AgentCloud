"use client";
/**
 * Come funziona — 4 passi per il cliente.
 * Visual: timeline bar che si completa dopo aver visto i quattro passaggi,
 * con hover che approfondisce il punto e cursore illuminato dal colore secondario.
 */
import { useEffect, useRef, useState } from "react";
import { reveal } from "@/lib/motion";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, PlugZap, MessageSquare, LayoutDashboard, Check } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { AGENTS, formatAgentPriceRange } from "@/lib/agents";

const STEP_ICONS = [Bot, PlugZap, MessageSquare, LayoutDashboard];
const STEP_NUMBERS = ["01", "02", "03", "04"];
// Colori secondari alternati (azzurro brand / magenta fuchsia).
const STEP_COLORS = [
  { ring: "bg-brand-400", glow: "rgba(3,139,254,0.35)", text: "text-brand-300", border: "border-brand-400/40" },
  { ring: "bg-fuchsia-400", glow: "rgba(217,70,239,0.35)", text: "text-fuchsia-300", border: "border-fuchsia-400/40" },
  { ring: "bg-brand-400", glow: "rgba(3,139,254,0.35)", text: "text-brand-300", border: "border-brand-400/40" },
  { ring: "bg-fuchsia-400", glow: "rgba(217,70,239,0.35)", text: "text-fuchsia-300", border: "border-fuchsia-400/40" },
];

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const categories = new Set(AGENTS.map((a) => a.category)).size;

  const [seen, setSeen] = useState<boolean[]>([false, false, false, false]);
  const [active, setActive] = useState<number | null>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.idx);
            setSeen((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
          }
        });
      },
      { threshold: 0.4 }
    );
    cardRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const seenCount = seen.filter(Boolean).length;
  const progress = (seenCount / 4) * 100;

  return (
    <section id="come-funziona" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          {...reveal(20, 0.6)}
        >
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {hw.titleA} {hw.titleB}
          </h2>
        </motion.div>

        {/* Timeline bar */}
        <div className="mx-auto mt-10 max-w-5xl">
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-400 to-fuchsia-400"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs font-bold text-neutral-500">
            <span>{seenCount}/4</span>
            <span>{seenCount === 4 ? "Completato" : "Scorri per completare"}</span>
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hw.steps.map((s, idx) => {
            const Icon = STEP_ICONS[idx] ?? Bot;
            const desc =
              idx === 0
                ? t(s.desc, {
                    count: AGENTS.length,
                    cats: categories,
                    price: formatAgentPriceRange(locale),
                  })
                : s.desc;
            const color = STEP_COLORS[idx];
            const isSeen = seen[idx];
            const isActive = active === idx;
            return (
              <motion.div
                key={s.title}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-idx={idx}
                className={`relative rounded-2xl border p-5 transition-colors duration-300 ${
                  isActive ? color.border : "border-white/5"
                } bg-neutral-900 overflow-hidden`}
                {...reveal(12, 0.4)}
                onMouseEnter={() => setActive(idx)}
                onMouseLeave={() => setActive(null)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                }}
              >
                {/* Cursor glow */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      className="pointer-events-none absolute rounded-full blur-2xl"
                      style={{
                        width: 160,
                        height: 160,
                        left: mouse.x - 80,
                        top: mouse.y - 80,
                        background: color.glow,
                      }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </AnimatePresence>

                <div className="relative z-10">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold tracking-widest ${color.text}`}>
                      {STEP_NUMBERS[idx]}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-brand-300">
                      <Icon size={14} />
                    </span>
                    {isSeen && (
                      <span className={`ml-auto h-2 w-2 rounded-full ${color.ring}`} />
                    )}
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">{s.title}</p>
                  <p className="mt-1.5 text-xs font-semibold leading-5 text-neutral-400">
                    {desc}
                  </p>
                  <AnimatePresence>
                    {isActive && (
                      <motion.p
                        className={`mt-3 text-xs font-medium leading-5 ${color.text}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        {hw.steps[idx]?.title} — approfondimento: {desc}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Visual — esempio concreto */}
        <motion.div
          className="mx-auto mt-8 max-w-5xl rounded-2xl border border-white/5 bg-neutral-900 p-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <span className="h-2 w-2 rounded-full bg-brand-400" />
            <span className="text-xs font-bold text-neutral-400">{hw.demoTitle}</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col rounded-xl border border-white/5 bg-neutral-950 p-3">
              <p className="text-xs font-bold text-neutral-500">{hw.demoStep1}</p>
              <div className="mt-2 flex min-h-14 flex-1 items-center gap-2 rounded-lg border border-white/5 bg-neutral-900 p-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/15">
                  <BrandLogo slug="shopify" size={20} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">{hw.demoAgentName}</p>
                  <p className="truncate text-xs text-neutral-500">{hw.demoAgentPrice} • {hw.demoAgentReady}</p>
                </div>
                <Check size={12} className="ml-auto shrink-0 text-brand-400" />
              </div>
            </div>
            <div className="flex flex-col rounded-xl border border-white/5 bg-neutral-950 p-3">
              <p className="text-xs font-bold text-neutral-500">{hw.demoStep2}</p>
              <div className="mt-2 flex min-h-14 flex-1 items-center gap-2 rounded-lg border border-white/5 bg-neutral-900 p-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-400">
                  <PlugZap size={15} />
                </span>
                <p className="min-w-0 text-xs font-bold text-white">{hw.demoConnected}</p>
              </div>
            </div>
            <div className="flex flex-col rounded-xl border border-white/5 bg-neutral-950 p-3">
              <p className="text-xs font-bold text-neutral-500">{hw.demoStep3}</p>
              <div className="mt-2 flex min-h-14 flex-1 items-center gap-2 rounded-lg border border-white/5 bg-neutral-900 p-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-brand-300">
                  <MessageSquare size={15} />
                </span>
                <p className="min-w-0 text-xs font-bold text-white">{hw.demoResult}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}