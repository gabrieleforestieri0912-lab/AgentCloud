"use client";

import Image from "next/image";
import Link from "next/link";
import { Check } from "@/components/icons";
import BrandLogo from "./BrandLogo";
import DesktopNavButtons from "./DesktopNavButtons";
import { useLanguage } from "./LanguageProvider";

const APPS = ["shopify", "gmail", "googlecalendar", "hubspot", "slack", "notion"];

/**
 * Cornice di accesso e registrazione: a sinistra (da `lg`) cosa fa AgentCloud,
 * con i testi della hero; a destra il form. Queste due pagine restano chiare
 * anche col tema scuro: i colori sono scritti qui e nelle classi sotto, non
 * presi dai token del tema.
 */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  const logo = (
    <Link href="/" className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]">
      <span className="relative h-9 w-9 shrink-0">
        <Image src="/agentcloud-transparent.png" alt="" fill className="object-contain" priority />
      </span>
      <span className="text-[22px] font-bold tracking-tight text-[#0f1623]">AgentCloud</span>
    </Link>
  );
  return (
    // Nell'app desktop (html[data-desktop-app], vedi layout e globals.css)
    // la parte promozionale sparisce: solo il form al centro, col logo sopra.
    <main className="auth-shell relative grid min-h-dvh bg-[#f7f9fc] text-[#1c2333] [color-scheme:light] lg:grid-cols-2">
      <div className="absolute start-4 top-4">
        <DesktopNavButtons />
      </div>
      <AuthAside logo={logo} />
      <div className="flex flex-col px-5 pb-10 pt-6 lg:pt-0">
        <div className="auth-shell-logo lg:hidden">{logo}</div>
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </div>
    </main>
  );
}

function AuthAside({ logo }: { logo: React.ReactNode }) {
  const { dict } = useLanguage();
  return (
    <aside className="auth-shell-aside relative hidden flex-col border-r border-[#e3e9f2] bg-[#ffffff] px-10 py-6 lg:flex xl:px-16">
      <div>{logo}</div>
      <div className="flex max-w-[34rem] flex-1 flex-col justify-center py-12">
        <h2 className="text-[44px] font-bold leading-[1.15] tracking-tight text-[#0f1623] xl:text-[52px]">
          {dict.hero.titleA}{" "}
          <span className="hero-title-badge mt-2 inline-block rounded-[20px] rounded-bl-sm px-5 py-2.5 leading-none text-fixed-white">
            {dict.hero.titleB}
          </span>
        </h2>
        <p className="mt-6 text-[17px] leading-7 text-[#4b5563]">{dict.hero.subtitle}</p>
        <ul className="mt-10 flex flex-wrap gap-3" aria-hidden="true">
          {APPS.map((slug) => (
            <li
              key={slug}
              className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e3e9f2] bg-[#ffffff] shadow-[0_6px_16px_rgba(15,22,35,0.06)]"
            >
              <BrandLogo slug={slug} size={28} className="h-7 w-7" />
            </li>
          ))}
        </ul>
        <p className="mt-8 flex items-center gap-2 text-[15px] font-medium text-[#374151]">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e8f5ff] text-[#1c86e0]">
            <Check size={13} strokeWidth={3} aria-hidden="true" />
          </span>
          {dict.cta.note}
        </p>
      </div>
    </aside>
  );
}

/** Classi dei controlli condivise da login e signup, nello stile chiaro della cornice. */
export const authStyles = {
  title: "mb-10 text-[32px] font-semibold tracking-tight text-[#1c2333]",
  google:
    "flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#1f2128] px-4 text-[17px] font-medium text-fixed-white shadow-[0_6px_16px_rgba(15,22,35,0.18)] transition-colors hover:bg-[#2c2f38] active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2",
  divider: "my-7 flex items-center gap-3 text-[15px] text-[#6b7280] before:h-px before:flex-1 before:bg-[#b8c4d6] after:h-px after:flex-1 after:bg-[#b8c4d6]",
  label: "mb-2 block text-[15px] font-medium text-[#374151]",
  input:
    "h-[54px] w-full rounded-xl border border-[#e3e9f2] bg-[#f3f6fa] px-4 text-[17px] text-[#1c2333] placeholder:text-[#8a94a3] outline-none transition-colors focus:border-[#2563eb] focus:bg-white focus:ring-2 focus:ring-[#2563eb]/20",
  submit:
    "inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-xl border border-[#e3e9f2] bg-white px-5 text-[17px] font-medium text-[#111827] shadow-[0_1px_2px_rgba(15,22,35,0.06),0_2px_6px_rgba(15,22,35,0.05)] transition-colors hover:bg-[#f8fafc] active:scale-[0.99] disabled:cursor-not-allowed disabled:text-[#6b7280] disabled:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]",
  prompt: "mt-8 text-center text-[17px] text-[#4b5563]",
  promptLink: "font-semibold text-[#1d4ed8] hover:text-[#1e40af] hover:underline",
  legal: "mt-10 text-center text-[13px] leading-relaxed text-[#4b5563]",
  legalLink: "text-[#1f2937] underline decoration-[#6b7280] underline-offset-2 hover:text-[#1d4ed8] hover:decoration-[#1d4ed8]",
  lastUsed:
    "pointer-events-none absolute -top-2.5 end-3 z-10 rounded-full border border-[#bfdbfe] bg-white px-2 py-0.5 text-[10px] font-semibold leading-none text-[#1d4ed8] shadow-sm",
  error: "mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700",
  success: "mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800",
  warning: "rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800",
  info: "flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm leading-relaxed font-medium text-blue-800",
};
