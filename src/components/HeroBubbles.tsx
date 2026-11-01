"use client";

/**
 * Costellazione di marchi/icone: app a sinistra, agenti a destra, animazioni
 * framer-motion in float. Puramente decorativa. Tre varianti:
 * - "hero": due colonne ai lati della sezione (stato iniziale);
 * - "full": colonne a piena altezza del contenitore (pagine legali, signup);
 * - "page": UN layer assoluto a tutta pagina, con integrazioni e agenti
 *   sparse sull'intera altezza del documento da usare come sfondo della
 *   landing. A differenza delle colonne laterali non è una sovrimpressione
 *   confinata alla hero: le bolle sono ancorate alla pagina (scorrono con il
 *   contenuto), sparse su ogni sezione e attenuate (opacity + backdrop blur)
 *   così si leggono come profondezza, non come decorazione in primo piano.
 */
import { motion } from "framer-motion";
import BrandLogo from "./BrandLogo";
import { BRANDS } from "@/lib/brands";
import { useLanguage } from "./LanguageProvider";

// Gli slug dei brand referenziano il registry centrale BRANDS (src/lib/brands.ts)
// così le bolle usano gli stessi marchi ufficiali della sezione integrazioni.
const LEFT_BUBBLES = [
  { top: "12%", left: "10%", size: "w-10 h-10", brand: "google", delay: "0s", anim: "animate-float-gentle" },
  { top: "8%", left: "48%", size: "w-14 h-14", brand: "googledrive", delay: "0.4s", anim: "animate-float-reverse" },
  { top: "10%", left: "76%", size: "w-9 h-9", brand: "apple", delay: "1.3s", anim: "animate-float-gentle" },
  { top: "25%", left: "18%", size: "w-14 h-14", brand: "facebook", delay: "2.0s", anim: "animate-float-gentle" },
  { top: "22%", left: "68%", size: "w-10 h-10", brand: "github", delay: "0.7s", anim: "animate-float-reverse" },
  { top: "38%", left: "3%", size: "w-11 h-11", brand: "clickup", delay: "1.8s", anim: "animate-float-reverse" },
  { top: "40%", left: "42%", size: "w-14 h-14", brand: "instagram", delay: "1.1s", anim: "animate-float-gentle" },
  { top: "36%", left: "80%", size: "w-10 h-10", brand: "tiktok", delay: "2.5s", anim: "animate-float-gentle" },
  { top: "54%", left: "24%", size: "w-14 h-14", brand: "discord", delay: "0.3s", anim: "animate-float-reverse" },
  { top: "56%", left: "66%", size: "w-12 h-12", brand: "whatsapp", delay: "1.5s", anim: "animate-float-gentle" },
  { top: "72%", left: "8%", size: "w-11 h-11", brand: "gmail", delay: "2.2s", anim: "animate-float-gentle" },
  { top: "68%", left: "50%", size: "w-12 h-12", brand: "trello", delay: "0.9s", anim: "animate-float-reverse" },
  { top: "70%", left: "84%", size: "w-9 h-9", brand: "android", delay: "0.5s", anim: "animate-float-gentle" },
  { top: "86%", left: "18%", size: "w-13 h-13", brand: "dropbox", delay: "1.6s", anim: "animate-float-gentle" },
  { top: "84%", left: "56%", size: "w-12 h-12", brand: "hubspot", delay: "2.8s", anim: "animate-float-reverse" },
  { top: "90%", left: "35%", size: "w-13 h-13", brand: "shopify", delay: "1.9s", anim: "animate-float-gentle" },
];

// Avatar degli agenti — bolle con ruolo + iniziali che rispecchiano il lato
// destro dell'hero.
const RIGHT_BUBBLES = [
  { top: "12%", left: "48%", size: "w-14 h-14", role: "Product Manager", initials: "PM", avatarBg: "bg-blue-500", delay: "0.2s", anim: "animate-float-gentle" },
  { top: "14%", left: "76%", size: "w-10 h-10", role: "Developer", initials: "DE", avatarBg: "bg-cyan-500", delay: "1.5s", anim: "animate-float-reverse" },
  { top: "26%", left: "8%", size: "w-14 h-14", role: "Marketer", initials: "MA", avatarBg: "bg-purple-500", delay: "0.8s", anim: "animate-float-gentle" },
  { top: "24%", left: "60%", size: "w-10 h-10", role: "Sales Rep", initials: "SR", avatarBg: "bg-amber-500", delay: "2.3s", anim: "animate-float-gentle" },
  { top: "38%", left: "30%", size: "w-12 h-12", role: "Solo Founder", initials: "SF", avatarBg: "bg-orange-500", delay: "1.7s", anim: "animate-float-reverse" },
  { top: "40%", left: "76%", size: "w-10 h-10", role: "Designer", initials: "DS", avatarBg: "bg-pink-500", delay: "0.5s", anim: "animate-float-gentle" },
  { top: "52%", left: "16%", size: "w-11 h-11", role: "Data Analyst", initials: "DA", avatarBg: "bg-indigo-500", delay: "1.2s", anim: "animate-float-reverse" },
  { top: "54%", left: "52%", size: "w-12 h-12", role: "Customer Success", initials: "CS", avatarBg: "bg-emerald-500", delay: "0.4s", anim: "animate-float-gentle" },
  { top: "68%", left: "24%", size: "w-14 h-14", role: "Community Lead", initials: "CL", avatarBg: "bg-red-500", delay: "1.1s", anim: "animate-float-gentle" },
  { top: "66%", left: "72%", size: "w-10 h-10", role: "Finance Ops", initials: "FO", avatarBg: "bg-teal-500", delay: "2.8s", anim: "animate-float-reverse" },
  { top: "82%", left: "8%", size: "w-11 h-11", role: "Operations", initials: "OP", avatarBg: "bg-neutral-600", delay: "0.6s", anim: "animate-float-gentle" },
  { top: "84%", left: "48%", size: "w-14 h-14", role: "Course Creator", initials: "CC", avatarBg: "bg-blue-600", delay: "1.6s", anim: "animate-float-reverse" },
];

/**
 * Costellazione di pagina (variante "page"): le posizioni sono frazioni
 * dell'intera altezza della landing, non della viewport, e a ogni % corrisponde
 * una sezione diversa — così la costellazione accompagna tutto lo scroll.
 * Vincolo autoriale: nella banda della hero (top ≲ 15%, il titolo vive lì)
 * le bolle restano ai lati, mai dietro il testo centrale.
 */
type PageBubble = {
  top: string;
  left: string;
  size: string;
  delay: string;
  anim: "animate-float-gentle" | "animate-float-reverse";
  kind: "brand" | "agent";
  brand?: string;
  role?: string;
  initials?: string;
  avatarBg?: string;
};

const PAGE_BUBBLES: PageBubble[] = [
  // ── banda hero: solo ai lati ──
  { top: "4%", left: "5%", size: "w-10 h-10", brand: "google", delay: "0.6s", anim: "animate-float-gentle", kind: "brand" },
  { top: "7%", left: "90%", size: "w-10 h-10", brand: "shopify", delay: "0s", anim: "animate-float-gentle", kind: "brand" },
  { top: "5%", left: "78%", size: "w-10 h-10", initials: "PM", role: "Product Manager", avatarBg: "bg-blue-500", delay: "0.2s", anim: "animate-float-gentle", kind: "agent" },
  { top: "9%", left: "18%", size: "w-10 h-10", initials: "MA", role: "Marketer", avatarBg: "bg-purple-500", delay: "1.5s", anim: "animate-float-reverse", kind: "agent" },
  { top: "12%", left: "8%", size: "w-10 h-10", brand: "discord", delay: "1.4s", anim: "animate-float-gentle", kind: "brand" },
  { top: "15%", left: "86%", size: "w-10 h-10", brand: "github", delay: "1.2s", anim: "animate-float-reverse", kind: "brand" },

  // ── HowItWorks ──
  { top: "23%", left: "3%", size: "w-9 h-9", brand: "calendly", delay: "1.1s", anim: "animate-float-reverse", kind: "brand" },
  { top: "19%", left: "92%", size: "w-9 h-9", initials: "SR", role: "Sales Rep", avatarBg: "bg-amber-500", delay: "0.8s", anim: "animate-float-gentle", kind: "agent" },

  // ── Marketplace ──
  { top: "27%", left: "94%", size: "w-10 h-10", brand: "mailchimp", delay: "0.3s", anim: "animate-float-gentle", kind: "brand" },
  { top: "20%", left: "7%", size: "w-10 h-10", initials: "SF", role: "Solo Founder", avatarBg: "bg-orange-500", delay: "2.3s", anim: "animate-float-gentle", kind: "agent" },
  { top: "31%", left: "89%", size: "w-10 h-10", initials: "DA", role: "Data Analyst", avatarBg: "bg-indigo-500", delay: "0.5s", anim: "animate-float-reverse", kind: "agent" },
  { top: "35%", left: "8%", size: "w-10 h-10", brand: "notion", delay: "0.9s", anim: "animate-float-gentle", kind: "brand" },

  // ── ProblemSolution ──
  { top: "38%", left: "84%", size: "w-10 h-10", brand: "instagram", delay: "1.5s", anim: "animate-float-reverse", kind: "brand" },
  { top: "33%", left: "16%", size: "w-9 h-9", initials: "CS", role: "Customer Success", avatarBg: "bg-emerald-500", delay: "1.1s", anim: "animate-float-gentle", kind: "agent" },
  { top: "43%", left: "24%", size: "w-9 h-9", initials: "DS", role: "Designer", avatarBg: "bg-pink-500", delay: "0.5s", anim: "animate-float-gentle", kind: "agent" },

  // ── Dashboard ──
  { top: "47%", left: "4%", size: "w-9 h-9", brand: "whatsapp", delay: "0.4s", anim: "animate-float-reverse", kind: "brand" },
  { top: "44%", left: "86%", size: "w-10 h-10", initials: "FO", role: "Finance Ops", avatarBg: "bg-teal-500", delay: "1.6s", anim: "animate-float-reverse", kind: "agent" },
  { top: "49%", left: "80%", size: "w-10 h-10", brand: "googledrive", delay: "1.8s", anim: "animate-float-gentle", kind: "brand" },

  // ── Features ──
  { top: "56%", left: "12%", size: "w-10 h-10", brand: "hubspot", delay: "0.7s", anim: "animate-float-gentle", kind: "brand" },
  { top: "54%", left: "84%", size: "w-10 h-10", initials: "CC", role: "Course Creator", avatarBg: "bg-blue-600", delay: "0.4s", anim: "animate-float-gentle", kind: "agent" },
  { top: "58%", left: "46%", size: "w-9 h-9", initials: "OP", role: "Operations", avatarBg: "bg-neutral-600", delay: "0.9s", anim: "animate-float-gentle", kind: "agent" },

  // ── Integrations ──
  { top: "61%", left: "88%", size: "w-9 h-9", brand: "trello", delay: "1.0s", anim: "animate-float-reverse", kind: "brand" },
  { top: "59%", left: "24%", size: "w-10 h-10", initials: "CL", role: "Community Lead", avatarBg: "bg-red-500", delay: "1.9s", anim: "animate-float-reverse", kind: "agent" },
  { top: "66%", left: "6%", size: "w-10 h-10", brand: "facebook", delay: "2.0s", anim: "animate-float-gentle", kind: "brand" },

  // ── Apps / UseCases ──
  { top: "68%", left: "82%", size: "w-9 h-9", initials: "DE", role: "Developer", avatarBg: "bg-cyan-500", delay: "0.6s", anim: "animate-float-gentle", kind: "agent" },
  { top: "70%", left: "90%", size: "w-10 h-10", brand: "clickup", delay: "0.5s", anim: "animate-float-reverse", kind: "brand" },
  { top: "73%", left: "14%", size: "w-10 h-10", brand: "clickup", delay: "1.3s", anim: "animate-float-gentle", kind: "brand" },

  // ── Security / FAQ ──
  { top: "78%", left: "88%", size: "w-10 h-10", brand: "android", delay: "1.7s", anim: "animate-float-reverse", kind: "brand" },
  { top: "80%", left: "10%", size: "w-9 h-9", brand: "gmail", delay: "1.3s", anim: "animate-float-gentle", kind: "brand" },
  { top: "82%", left: "76%", size: "w-10 h-10", brand: "dropbox", delay: "0.8s", anim: "animate-float-gentle", kind: "brand" },

  // ── CTA ──
  { top: "87%", left: "8%", size: "w-10 h-10", brand: "tiktok", delay: "2.6s", anim: "animate-float-reverse", kind: "brand" },
  { top: "89%", left: "90%", size: "w-10 h-10", brand: "apple", delay: "1.0s", anim: "animate-float-gentle", kind: "brand" },
];

/**
 * Costellazioni fluttuanti della hero — variante "hero"/"full": marchi delle
 * app a sinistra, avatar degli agenti a destra. Posizionate in assoluto: il
 * genitore deve essere `relative`; nascoste sotto `lg`. I keyframe di float
 * vivono in globals.css.
 *
 * Variante "page": layer assoluto a tutta pagina da mettere come figlio
 * diretto del root della pagina (il root deve essere `relative`); le bolle
 * scorrono col documento, sotto il contenuto (`z-0` vs main `z-10`).
 */
export default function HeroBubbles({ variant = "hero" }: { variant?: "hero" | "full" | "page" }) {
  const { dict } = useLanguage();
  const roles = dict.hero.roles;
  const isFull = variant === "full";

  if (variant === "page") {
    // Sfondo, non sovrimpressione: leggerezza data da opacity del layer +
    // blur delle bolle; la maschera verticale sfuma la costellazione a inizio
    // e fine pagina così non collide con navbar e footer.
    return (
      <div
        className="hidden lg:block absolute inset-0 z-0 pointer-events-none select-none opacity-50"
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 95%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 95%, transparent 100%)",
        }}
      >
        {PAGE_BUBBLES.map((b, idx) => {
          // Sfondo: stessa bolla usata dal layer fixed della waitlist —
          // trasparente sotto, blur dietro, brand ufficiale dentro.
          if (b.kind === "brand" && (!b.brand || !BRANDS[b.brand])) return null;
          const bubblePx = Number(b.size.match(/\d+/)?.[0] ?? 12) * 4;
          const iconSize = Math.round(bubblePx * 0.42);
          return (
            <div
              key={idx}
              className={`absolute rounded-full border border-white/10 bg-neutral-900/80 backdrop-blur-sm flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.3)] ${b.size} ${b.anim}`}
              style={{ top: b.top, left: b.left, animationDelay: b.delay }}
            >
              {b.kind === "brand" ? (
                <BrandLogo slug={b.brand!} size={iconSize} />
              ) : (
                <div
                  className={`w-full h-full rounded-full ${b.avatarBg} flex items-center justify-center scale-95 border-2 border-white/20 shadow-inner`}
                >
                  <span className="text-[11px] font-bold text-white leading-none tracking-tight select-none">
                    {b.initials}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {/* COSTELLAZIONE FLUTTUANTE SINISTRA (app) */}
      <motion.div
        className={`hidden lg:block absolute left-0 pointer-events-none select-none z-0 overflow-hidden ${isFull ? "top-0 h-full w-56 xl:w-72 2xl:w-80" : "top-1/2 -translate-y-1/2 w-56 xl:w-72 2xl:w-80 h-150"}`}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.05,
              delayChildren: 0.1,
            },
          },
        }}
        aria-hidden="true"
      >
        {LEFT_BUBBLES.map((b, idx) => {
          if (!BRANDS[b.brand]) return null;
          // Icona scalata alla dimensione della bolla (es. w-12 = 48px → 20px).
          // La cifra in `w-12` è un indice di spaziatura Tailwind: px = indice × 4.
          const bubblePx = Number(b.size.match(/\d+/)?.[0] ?? 12) * 4;
          const iconSize = Math.round(bubblePx * 0.42);
          return (
            <motion.div
              key={idx}
              className={`absolute rounded-full border border-white/10 bg-neutral-900 flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.3)] transition-all ${b.size} ${b.anim}`}
              style={{
                top: b.top,
                left: b.left,
                animationDelay: b.delay,
              }}
              variants={{
                hidden: { opacity: 0, scale: 0 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  transition: { type: "spring", stiffness: 80, damping: 12 },
                },
              }}
            >
              <BrandLogo slug={b.brand} size={iconSize} />
            </motion.div>
          );
        })}
      </motion.div>

      {/* COSTELLAZIONE FLUTTUANTE DESTRA (agenti) */}
      <motion.div
        className={`hidden lg:block absolute right-0 pointer-events-none select-none z-0 overflow-hidden ${isFull ? "top-0 h-full w-56 xl:w-72 2xl:w-80" : "top-1/2 -translate-y-1/2 w-56 xl:w-72 2xl:w-80 h-150"}`}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.05,
              delayChildren: 0.15,
            },
          },
        }}
        aria-hidden="true"
      >
        {RIGHT_BUBBLES.map((b, idx) => (
          <motion.div
            key={idx}
            className={`absolute flex flex-col items-center ${b.anim}`}
            style={{
              top: b.top,
              left: b.left,
              animationDelay: b.delay,
            }}
            variants={{
              hidden: { opacity: 0, scale: 0 },
              visible: {
                opacity: 1,
                scale: 1,
                transition: { type: "spring", stiffness: 80, damping: 12 },
              },
            }}
          >
            <span className="text-[9px] font-bold text-white/70 uppercase tracking-wider whitespace-nowrap mb-1.5 bg-black/40 backdrop-blur-sm rounded-full px-2 py-0.5 leading-none pointer-events-auto">
              {roles[idx] ?? b.role}
            </span>
            <div
              className={`rounded-full border border-white/10 bg-neutral-900 flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.3)] ${b.size}`}
            >
              <div
                className={`w-full h-full rounded-full ${b.avatarBg} flex items-center justify-center scale-95 border-2 border-white/20 shadow-inner`}
              >
                <span className="text-[11px] font-bold text-white leading-none tracking-tight select-none">
                  {b.initials}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}
