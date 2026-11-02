"use client";

/**
 * GlassBackground — sfondo condiviso tra Chat e Dashboard.
 *
 * Supporta due modalità visive (configurabili dal menù account):
 * - "nuvole": Gradiente azzurro/cielo con nuvole soffuse e icone galleggianti
 *   (Shopify, Google, WhatsApp, agenti, ecc.).
 * - "semplice": Sfondo minimale pulito senza icone fluttuanti.
 *
 * I componenti sopra di esso mantengono lo stile glassmorphic
 * (bg-white/70 backdrop-blur-xl border-white/80).
 */

import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";
import AgentIcon from "./AgentIcon";

type Bubble = {
  top: string;
  left: string;
  size: number; // px
  delay: string;
  anim: "animate-float-gentle" | "animate-float-reverse";
} & (
  | { kind: "brand"; brand: string }
  | { kind: "agent"; icon: string; accent: string }
);

const BUBBLES: Bubble[] = [
  { kind: "brand", brand: "shopify",   top: "6%",  left: "3%",  size: 52, delay: "0s",    anim: "animate-float-gentle" },
  { kind: "brand", brand: "google",    top: "14%", left: "92%", size: 48, delay: "1.2s",  anim: "animate-float-reverse" },
  { kind: "brand", brand: "whatsapp",  top: "52%", left: "2%",  size: 44, delay: "0.6s",  anim: "animate-float-reverse" },
  { kind: "brand", brand: "instagram", top: "75%", left: "93%", size: 48, delay: "2.1s",  anim: "animate-float-gentle" },
  { kind: "brand", brand: "gmail",     top: "35%", left: "95%", size: 42, delay: "0.9s",  anim: "animate-float-gentle" },
  { kind: "brand", brand: "slack",     top: "84%", left: "5%",  size: 46, delay: "1.8s",  anim: "animate-float-reverse" },
  { kind: "brand", brand: "stripe",    top: "88%", left: "82%", size: 44, delay: "0.4s",  anim: "animate-float-gentle" },
  { kind: "brand", brand: "openai",    top: "4%",  left: "48%", size: 40, delay: "1.5s",  anim: "animate-float-reverse" },
  { kind: "agent", icon: "shopping-cart", accent: "bg-emerald-500", top: "25%", left: "5%",  size: 46, delay: "0.3s",  anim: "animate-float-gentle" },
  { kind: "agent", icon: "package",       accent: "bg-blue-500",    top: "62%", left: "90%", size: 44, delay: "1.1s",  anim: "animate-float-reverse" },
  { kind: "agent", icon: "bar-chart-2",   accent: "bg-violet-500",  top: "42%", left: "1%",  size: 42, delay: "2.2s",  anim: "animate-float-gentle" },
  { kind: "agent", icon: "bot",           accent: "bg-amber-500",   top: "93%", left: "45%", size: 40, delay: "1.7s",  anim: "animate-float-reverse" },
];

export default function GlassBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  const [bgStyle, setBgStyle] = useState<"nuvole" | "semplice">("nuvole");

  useEffect(() => {
    const read = () => {
      const stored = localStorage.getItem("agentcloud_bg_style");
      if (stored === "semplice" || stored === "nuvole") {
        setBgStyle(stored);
      }
    };
    read();
    window.addEventListener("agentcloud_bg_style_change", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("agentcloud_bg_style_change", read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const isNuvole = bgStyle === "nuvole";

  return (
    <div
      className="relative flex h-dvh w-full overflow-hidden transition-all duration-500"
      style={{
        background: isNuvole
          ? "linear-gradient(135deg, #b8d8f8 0%, #d4e7fc 30%, #eef5fe 65%, #cce4fc 100%)"
          : "linear-gradient(135deg, #e2e8f0 0%, #edf2f7 50%, #f7fafc 100%)",
      }}
    >
      {/* Sfumature e nuvole di luce se in modalità Nuvole */}
      {isNuvole && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 select-none animate-fadeIn transition-opacity duration-500"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 65% 50% at 20% 25%, rgba(255, 255, 255, 0.75) 0%, transparent 70%), radial-gradient(ellipse 70% 55% at 75% 70%, rgba(255, 255, 255, 0.65) 0%, transparent 70%), radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.4) 0%, transparent 60%)",
          }}
        />
      )}

      {/* Bolle fluttuanti con icone e loghi (solo modalità Nuvole) */}
      {isNuvole && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 hidden lg:block select-none"
        >
          {BUBBLES.map((b, i) => (
            <div
              key={i}
              className={`absolute flex items-center justify-center rounded-full border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_8px_20px_rgba(3,139,254,0.12)] transition-transform ${b.anim}`}
              style={{
                top: b.top,
                left: b.left,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
              }}
            >
              {b.kind === "brand" ? (
                <BrandLogo slug={b.brand} size={Math.round(b.size * 0.48)} />
              ) : (
                <span
                  className={`flex items-center justify-center rounded-full ${b.accent} shadow-sm`}
                  style={{
                    width: Math.round(b.size * 0.65),
                    height: Math.round(b.size * 0.65),
                  }}
                >
                  <AgentIcon
                    icon={b.icon as Parameters<typeof AgentIcon>[0]["icon"]}
                    size={Math.round(b.size * 0.36)}
                    className="text-white"
                  />
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Contenuto principale — componenti glassmorphic posti sopra al background */}
      <div className="relative z-10 flex flex-1 min-w-0 h-dvh w-full">
        {children}
      </div>
    </div>
  );
}
