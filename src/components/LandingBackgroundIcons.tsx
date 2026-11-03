"use client";

import BrandLogo from "./BrandLogo";
import AgentIcon from "./AgentIcon";

type FloatingIcon = {
  top: string;
  left?: string;
  right?: string;
  size: number;
  delay: string;
  anim: "animate-float-gentle" | "animate-float-reverse";
  glow?: string;
} & (
  | { kind: "brand"; brand: string }
  | { kind: "agent"; icon: string; accent: string; label: string }
);

const FLOATING_ICONS: FloatingIcon[] = [
  // Zona Hero / Top (in alto ai lati)
  {
    kind: "brand",
    brand: "shopify",
    top: "8%",
    left: "4%",
    size: 52,
    delay: "0s",
    anim: "animate-float-gentle",
    glow: "rgba(149, 191, 71, 0.2)",
  },
  {
    kind: "brand",
    brand: "google",
    top: "12%",
    right: "5%",
    size: 50,
    delay: "1.2s",
    anim: "animate-float-reverse",
    glow: "rgba(66, 133, 244, 0.2)",
  },
  {
    kind: "agent",
    icon: "shopping-cart",
    accent: "bg-emerald-500",
    label: "E-Commerce",
    top: "18%",
    left: "7%",
    size: 46,
    delay: "0.6s",
    anim: "animate-float-reverse",
    glow: "rgba(16, 185, 129, 0.25)",
  },
  {
    kind: "brand",
    brand: "openai",
    top: "22%",
    right: "8%",
    size: 48,
    delay: "2.1s",
    anim: "animate-float-gentle",
    glow: "rgba(16, 163, 127, 0.2)",
  },

  // Zona How It Works / Marketplace (fianchi intermedi)
  {
    kind: "brand",
    brand: "whatsapp",
    top: "34%",
    left: "3%",
    size: 48,
    delay: "0.9s",
    anim: "animate-float-reverse",
    glow: "rgba(37, 211, 102, 0.2)",
  },
  {
    kind: "agent",
    icon: "bot",
    accent: "bg-amber-500",
    label: "Support Bot",
    top: "38%",
    right: "4%",
    size: 46,
    delay: "1.8s",
    anim: "animate-float-gentle",
    glow: "rgba(245, 158, 11, 0.25)",
  },
  {
    kind: "brand",
    brand: "gmail",
    top: "46%",
    left: "6%",
    size: 44,
    delay: "1.5s",
    anim: "animate-float-gentle",
    glow: "rgba(234, 67, 53, 0.2)",
  },
  {
    kind: "agent",
    icon: "bar-chart-2",
    accent: "bg-violet-500",
    label: "Analytics",
    top: "50%",
    right: "6%",
    size: 46,
    delay: "2.4s",
    anim: "animate-float-reverse",
    glow: "rgba(139, 92, 246, 0.25)",
  },

  // Zona Features / Integrations (fianchi inferiori)
  {
    kind: "brand",
    brand: "stripe",
    top: "62%",
    left: "4%",
    size: 48,
    delay: "0.4s",
    anim: "animate-float-reverse",
    glow: "rgba(99, 91, 255, 0.2)",
  },
  {
    kind: "agent",
    icon: "package",
    accent: "bg-blue-500",
    label: "Inventory",
    top: "66%",
    right: "5%",
    size: 44,
    delay: "1.7s",
    anim: "animate-float-gentle",
    glow: "rgba(59, 130, 246, 0.25)",
  },
  {
    kind: "brand",
    brand: "slack",
    top: "76%",
    left: "5%",
    size: 46,
    delay: "2.0s",
    anim: "animate-float-gentle",
    glow: "rgba(224, 30, 90, 0.2)",
  },
  {
    kind: "brand",
    brand: "instagram",
    top: "82%",
    right: "6%",
    size: 46,
    delay: "1.1s",
    anim: "animate-float-reverse",
    glow: "rgba(225, 48, 108, 0.2)",
  },
  {
    kind: "agent",
    icon: "sparkles",
    accent: "bg-pink-500",
    label: "Creative AI",
    top: "89%",
    left: "3%",
    size: 44,
    delay: "0.8s",
    anim: "animate-float-reverse",
    glow: "rgba(236, 72, 153, 0.25)",
  },
  {
    kind: "brand",
    brand: "hubspot",
    top: "93%",
    right: "4%",
    size: 44,
    delay: "1.9s",
    anim: "animate-float-gentle",
    glow: "rgba(255, 122, 89, 0.2)",
  },
];

export default function LandingBackgroundIcons({
  showOnMobile = false,
}: {
  /** Nella landing resta nascosto su viewport piccoli; a schermo pieno
   *  (pagina di caricamento) viene mostrato su ogni breakpoint. */
  showOnMobile?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${
        showOnMobile ? "" : "hidden md:block"
      }`}
    >
      {FLOATING_ICONS.map((item, idx) => {
        const style: React.CSSProperties = {
          top: item.top,
          ...(item.left ? { left: item.left } : {}),
          ...(item.right ? { right: item.right } : {}),
          width: item.size,
          height: item.size,
          animationDelay: item.delay,
          boxShadow: item.glow
            ? `0 0 25px ${item.glow}, inset 0 0 15px rgba(255, 255, 255, 0.05)`
            : "0 8px 30px rgba(0, 0, 0, 0.5)",
        };

        return (
          <div
            key={idx}
            className={`absolute flex items-center justify-center rounded-2xl border border-white/[0.12] bg-[#0c101a]/70 backdrop-blur-md transition-transform duration-700 hover:scale-110 ${item.anim}`}
            style={style}
          >
            {item.kind === "brand" ? (
              <BrandLogo
                slug={item.brand}
                size={Math.round(item.size * 0.52)}
              />
            ) : (
              <span
                className={`flex items-center justify-center rounded-xl ${item.accent} text-white shadow-sm`}
                style={{
                  width: Math.round(item.size * 0.64),
                  height: Math.round(item.size * 0.64),
                }}
              >
                <AgentIcon
                  icon={item.icon as Parameters<typeof AgentIcon>[0]["icon"]}
                  size={Math.round(item.size * 0.36)}
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

