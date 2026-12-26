"use client";

import { AGENTS, localizeAgent } from "@/lib/agents";
import AgentFace from "@/components/AgentFace";
import BrandIcon from "@/components/BrandIcon";
import { BRANDS } from "@/lib/brands";
import type { Locale } from "@/lib/i18n/constants";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { AgentState } from "@/lib/command-center/mock";
import type { Integration } from "@/lib/command-center/plan";

/** Colori di stato: verde = lavora, ambra = aspetta te, indaco = in programma. */
const STATE_STYLE: Record<AgentState, string> = {
  active: "bg-[#ecfdf3] text-[#15803d] ring-[#bbf7d0]",
  waiting: "bg-[#fffbeb] text-[#b45309] ring-[#fde68a]",
  scheduled: "bg-[#eef2ff] text-[#4f46e5] ring-[#c7d2fe]",
  paused: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  error: "bg-[#fef2f2] text-[#b91c1c] ring-[#fecaca]",
};
const DOT: Record<AgentState, string> = {
  active: "bg-[#16a34a]",
  waiting: "bg-[#d97706]",
  scheduled: "bg-[#4f46e5]",
  paused: "bg-zinc-400",
  error: "bg-[#dc2626]",
};

export function StatusBadge({ state, copy }: { state: AgentState; copy: CommandCenterCopy }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${STATE_STYLE[state]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[state]} ${state === "active" ? "cc-pulse" : ""}`} aria-hidden />
      {copy.state[state]}
    </span>
  );
}

export function agentInfo(slug: string, locale: Locale) {
  const a = AGENTS.find((x) => x.slug === slug);
  return a ? localizeAgent(a, locale) : undefined;
}

/** Avatar quadrato con l'icona dell'agente: il colore lo identifica in feed, inbox e calendario. */
export const AGENT_TINT: Record<string, string> = {
  "web-store-architect": "#2f6be0",
  "cart-recovery-agent": "#0e9f6e",
  "support-agent": "#7c3aed",
  "order-shipping-manager": "#c2410c",
  "social-media-agent": "#db2777",
  "calendar-booking": "#0f766e",
  "reviews-agent": "#ca8a04",
  "lead-capture": "#2563eb",
  "quote-agent": "#4b5563",
  "whatsapp-agent": "#16a34a",
};

export function AgentAvatar({ slug, size = 28 }: { slug: string; size?: number }) {
  const a = AGENTS.find((x) => x.slug === slug);
  const tint = AGENT_TINT[slug] ?? "#52525b";
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg text-fixed-white"
      style={{ width: size, height: size, background: tint }}
      aria-hidden
    >
      {a && <AgentFace icon={a.icon} badge={size >= 24} className="" />}
    </span>
  );
}

export function AgentName({ slug, locale }: { slug: string; locale: Locale }) {
  return <>{agentInfo(slug, locale)?.name ?? slug}</>;
}

export function IntegrationIcon({ id, size = 16 }: { id: Integration; size?: number }) {
  const brand = BRANDS[id];
  return brand ? <BrandIcon brand={brand} size={size} /> : null;
}

export const INTEGRATION_LABEL: Record<Integration, string> = {
  shopify: "Shopify",
  woocommerce: "WooCommerce",
  gmail: "Gmail",
  whatsapp: "WhatsApp",
  googlecalendar: "Google Calendar",
  instagram: "Instagram",
};

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${checked ? "bg-brand-500" : "bg-zinc-300"}`}
    >
      <span className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
    </button>
  );
}

/** "2 min fa" / "3 h ago" con Intl, nella lingua dell'interfaccia. */
export function timeAgo(at: number, now: number, locale: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  const min = Math.round((at - now) / 60_000);
  if (Math.abs(min) < 1) return rtf.format(0, "minute");
  if (Math.abs(min) < 60) return rtf.format(min, "minute");
  const h = Math.round(min / 60);
  if (Math.abs(h) < 24) return rtf.format(h, "hour");
  return rtf.format(Math.round(h / 24), "day");
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-sm font-medium text-fixed-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
  brand:
    "inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-fixed-white transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
  ghost:
    "inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
};

export const panel = "rounded-xl border border-zinc-200 bg-white";
