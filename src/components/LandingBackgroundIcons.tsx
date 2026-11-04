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
  /** Icona della fascia INTERNA (più vicina al contenuto): più piccola e più
   *  trasparente, così resta percepita come sfondo e non compete con il testo. */
  dim?: boolean;
} & (
  | { kind: "brand"; brand: string }
  | { kind: "agent"; icon: string; accent: string; label: string }
);

/**
 * Griglia fluttuante sullo sfondo della landing: due fasce per lato.
 *   - fascia ESTERNA (left/right ~3-7%): icone piene, ai margini veri;
 *   - fascia INTERNA (left/right ~12-16%): più piccole e con `dim`, così
 *     restano uno sfondo e non si confondono con gli elementi in primo piano
 *     (il layer è comunque sotto `main` con z-10 e `pointer-events-none`).
 * Tutte le posizioni sono alternate left/right e scaglionate in `top` per
 * coprire l'intera altezza della pagina senza sovrapposizioni.
 */
const FLOATING_ICONS: FloatingIcon[] = [
  // ── FASCIA ESTERNA SINISTRA ───────────────────────────────────────────
  {
    kind: "brand",
    brand: "shopify",
    top: "3%",
    left: "3%",
    size: 48,
    delay: "0s",
    anim: "animate-float-gentle",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "agent",
    icon: "shopping-cart",
    accent: "bg-fuchsia-500",
    label: "E-Commerce",
    top: "15%",
    left: "6%",
    size: 44,
    delay: "0.6s",
    anim: "animate-float-reverse",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "whatsapp",
    top: "27%",
    left: "3%",
    size: 46,
    delay: "0.9s",
    anim: "animate-float-reverse",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "brand",
    brand: "gmail",
    top: "38%",
    left: "6%",
    size: 44,
    delay: "1.5s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "stripe",
    top: "49%",
    left: "3%",
    size: 46,
    delay: "0.4s",
    anim: "animate-float-reverse",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "brand",
    brand: "airtable",
    top: "60%",
    left: "6%",
    size: 42,
    delay: "2.2s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "hubspot",
    top: "71%",
    left: "4%",
    size: 44,
    delay: "1.9s",
    anim: "animate-float-gentle",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "brand",
    brand: "instagram",
    top: "82%",
    left: "6%",
    size: 44,
    delay: "1.1s",
    anim: "animate-float-reverse",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "linkedin",
    top: "93%",
    left: "3%",
    size: 44,
    delay: "2.6s",
    anim: "animate-float-gentle",
    glow: "rgba(217, 70, 239, 0.20)",
  },

  // ── FASCIA INTERNA SINISTRA (dim) ─────────────────────────────────────
  {
    kind: "brand",
    brand: "github",
    top: "8%",
    left: "15%",
    size: 32,
    delay: "1.3s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "agent",
    icon: "users",
    accent: "bg-brand-500",
    label: "CRM",
    top: "21%",
    left: "13%",
    size: 34,
    delay: "2.8s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "brand",
    brand: "trello",
    top: "32%",
    left: "16%",
    size: 32,
    delay: "0.2s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "agent",
    icon: "database",
    accent: "bg-fuchsia-500",
    label: "Data",
    top: "44%",
    left: "13%",
    size: 34,
    delay: "1.6s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "brand",
    brand: "mailchimp",
    top: "55%",
    left: "15%",
    size: 34,
    delay: "2.4s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "agent",
    icon: "palette",
    accent: "bg-brand-500",
    label: "Creative AI",
    top: "67%",
    left: "13%",
    size: 34,
    delay: "0.7s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "brand",
    brand: "discord",
    top: "78%",
    left: "16%",
    size: 32,
    delay: "2.0s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "agent",
    icon: "calendar",
    accent: "bg-fuchsia-500",
    label: "Scheduler",
    top: "89%",
    left: "13%",
    size: 34,
    delay: "1.4s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "agent",
    icon: "message-square",
    accent: "bg-brand-500",
    label: "Support",
    top: "97%",
    left: "15%",
    size: 32,
    delay: "3.0s",
    anim: "animate-float-gentle",
    dim: true,
  },

  // ── FASCIA ESTERNA DESTRA ─────────────────────────────────────────────
  {
    kind: "brand",
    brand: "google",
    top: "6%",
    right: "5%",
    size: 46,
    delay: "1.2s",
    anim: "animate-float-reverse",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "openai",
    top: "18%",
    right: "8%",
    size: 46,
    delay: "2.1s",
    anim: "animate-float-gentle",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "agent",
    icon: "bot",
    accent: "bg-fuchsia-500",
    label: "Support Bot",
    top: "30%",
    right: "4%",
    size: 44,
    delay: "1.8s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "agent",
    icon: "bar-chart",
    accent: "bg-brand-500",
    label: "Analytics",
    top: "41%",
    right: "6%",
    size: 44,
    delay: "2.4s",
    anim: "animate-float-reverse",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "agent",
    icon: "package",
    accent: "bg-fuchsia-500",
    label: "Inventory",
    top: "53%",
    right: "5%",
    size: 44,
    delay: "1.7s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "facebook",
    top: "64%",
    right: "4%",
    size: 42,
    delay: "0.5s",
    anim: "animate-float-reverse",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "brand",
    brand: "youtube",
    top: "76%",
    right: "6%",
    size: 44,
    delay: "2.7s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },
  {
    kind: "brand",
    brand: "woocommerce",
    top: "88%",
    right: "4%",
    size: 44,
    delay: "1.0s",
    anim: "animate-float-reverse",
    glow: "rgba(217, 70, 239, 0.20)",
  },
  {
    kind: "brand",
    brand: "paypal",
    top: "96%",
    right: "7%",
    size: 42,
    delay: "2.9s",
    anim: "animate-float-gentle",
    glow: "rgba(3, 139, 254, 0.22)",
  },

  // ── FASCIA INTERNA DESTRA (dim) ───────────────────────────────────────
  {
    kind: "brand",
    brand: "figma",
    top: "11%",
    right: "15%",
    size: 32,
    delay: "0.3s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "agent",
    icon: "search",
    accent: "bg-brand-500",
    label: "SEO",
    top: "24%",
    right: "13%",
    size: 34,
    delay: "2.5s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "brand",
    brand: "notion",
    top: "35%",
    right: "16%",
    size: 32,
    delay: "1.4s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "brand",
    brand: "dropbox",
    top: "47%",
    right: "13%",
    size: 34,
    delay: "0.8s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "agent",
    icon: "megaphone",
    accent: "bg-fuchsia-500",
    label: "Marketing",
    top: "58%",
    right: "15%",
    size: 34,
    delay: "2.2s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "brand",
    brand: "clickup",
    top: "70%",
    right: "16%",
    size: 32,
    delay: "1.9s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "agent",
    icon: "headphones",
    accent: "bg-brand-500",
    label: "Helpdesk",
    top: "81%",
    right: "13%",
    size: 34,
    delay: "0.1s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "brand",
    brand: "tiktok",
    top: "92%",
    right: "15%",
    size: 32,
    delay: "2.3s",
    anim: "animate-float-reverse",
    dim: true,
  },

  // ── BORDO PAGINA (dim, quasi al margine) ──────────────────────────────
  {
    kind: "brand",
    brand: "linear",
    top: "24%",
    left: "0.5%",
    size: 28,
    delay: "1.1s",
    anim: "animate-float-gentle",
    dim: true,
  },
  {
    kind: "agent",
    icon: "wrench",
    accent: "bg-fuchsia-500",
    label: "Ops",
    top: "52%",
    left: "0.5%",
    size: 28,
    delay: "2.6s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "brand",
    brand: "jira",
    top: "45%",
    right: "0.5%",
    size: 28,
    delay: "0.9s",
    anim: "animate-float-reverse",
    dim: true,
  },
  {
    kind: "agent",
    icon: "pen-tool",
    accent: "bg-brand-500",
    label: "Design",
    top: "86%",
    right: "0.5%",
    size: 28,
    delay: "1.7s",
    anim: "animate-float-gentle",
    dim: true,
  },
];

export default function LandingBackgroundIcons({
  showOnMobile = false,
  fullSpread = false,
}: {
  /** Nella landing resta nascosto su viewport piccoli; a schermo pieno
   *  (pagina di caricamento) viene mostrato su ogni breakpoint. */
  showOnMobile?: boolean;
  /** Invece delle due fasce laterali, distribuisce le icone su tutta la
   *  superficie del viewport (usato dalla schermata di caricamento). */
  fullSpread?: boolean;
}) {
  // Posizioni orizzontali della griglia a tutto schermo: 5 colonne che
  // coprono il viewport senza finire fuori dai bordi anche su schermi piccoli.
  const FULL_SPREAD_COLUMNS = ["6%", "26%", "46%", "66%", "86%"];
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${
        showOnMobile ? "" : "hidden md:block"
      }`}
    >
      {FLOATING_ICONS.map((item, idx) => {
        const col = idx % FULL_SPREAD_COLUMNS.length;
        const row = Math.floor(idx / FULL_SPREAD_COLUMNS.length);
        const base: React.CSSProperties = fullSpread
          ? {
              top: `${4 + row * 12.5}%`,
              left: FULL_SPREAD_COLUMNS[col],
              width: item.size,
              height: item.size,
              animationDelay: item.delay,
            }
          : {
              top: item.top,
              ...(item.left ? { left: item.left } : {}),
              ...(item.right ? { right: item.right } : {}),
              width: item.size,
              height: item.size,
              animationDelay: item.delay,
            };
        // Ombra e bagliore non sono inline: vivono in globals.css
        // (.landing-icon-tile) dove il tema chiaro li ridipinge. Qui passa
        // solo il bagliore colorato, come variabile CSS.
        const style = {
          ...base,
          "--tile-glow": item.glow ?? "transparent",
        } as React.CSSProperties;
        const shadow = item.glow
          ? "landing-icon-tile--glow"
          : item.dim
            ? "landing-icon-tile--dim"
            : "";

        return (
          <div
            key={idx}
            className={`landing-icon-tile ${shadow} absolute flex items-center justify-center rounded-2xl border border-white/[0.12] bg-[#0c101a]/70 backdrop-blur-md transition-transform duration-700 hover:scale-110 ${item.anim} ${
              item.dim ? "opacity-55" : "opacity-90"
            }`}
            style={style}
          >
            {item.kind === "brand" ? (
              <BrandLogo
                slug={item.brand}
                size={Math.round(item.size * 0.52)}
                className="grayscale opacity-70"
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
