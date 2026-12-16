import Image from "next/image";
import Link from "next/link";

/**
 * Cornice di accesso e registrazione: a sinistra un pannello cielo con il logo
 * (solo da `lg`), a destra il form su fondo chiaro. Queste due pagine restano
 * chiare anche se il resto del sito pubblico è scuro: i colori sono scritti
 * qui e nelle classi sotto, non presi dai token del tema.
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
    <main className="grid min-h-dvh bg-[#e6eefa] text-[#1c2333] [color-scheme:light] lg:grid-cols-2">
      <div
        className="relative hidden lg:block"
        style={{ background: "linear-gradient(180deg, #5f9de9 0%, #7fb3ef 45%, #a9cff5 100%)" }}
      >
        <div className="absolute left-10 top-6">{logo}</div>
      </div>
      <div
        className="flex flex-col px-5 pb-10 pt-6 lg:pt-0"
        style={{ background: "linear-gradient(180deg, #d3e3f8 0%, #eaf2fc 100%)" }}
      >
        <div className="lg:hidden">{logo}</div>
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </div>
    </main>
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
