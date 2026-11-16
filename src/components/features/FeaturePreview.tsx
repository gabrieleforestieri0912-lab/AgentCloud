"use client";

/**
 * Anteprime delle funzionalità: mini UI reali in HTML, non immagini.
 *
 * Ogni anteprima mostra il prodotto stesso in un frammento (un pezzo di
 * catalogo, i loghi delle integrazioni, una conversazione, una tabella dei
 * report, una timeline di agenti autonomi).
 *
 * I testi dentro le anteprime sono solo nomi di brand, numeri e orari:
 * restano leggibili in tutte le lingue senza traduzione. Il titolo e la
 * descrizione restano quelli del dizionario.
 */
import Image from "next/image";
import { AGENTS, localizeAgent } from "@/lib/agents";
import AgentIcon from "@/components/AgentIcon";
import { useLanguage } from "../LanguageProvider";

/** Loghi reali dei tool: mai disegnati a mano. */
const INTEGRATION_LOGOS = [
 "gmail",
 "slack",
 "googlecalendar",
 "googlesheets",
 "airtable",
 "googledocs",
];

function Panel({
 children,
 className = "",
}: {
 children: React.ReactNode;
 className?: string;
}) {
 return (
  <div
   className={`pointer-events-none select-none overflow-hidden rounded-2xl border border-line surface-veil-70 ${className}`}
  >
   {children}
  </div>
 );
}

/** 1. Catalogo: tre agenti reali con prezzo. */
function CataloguePreview() {
 const { locale } = useLanguage();
 const rows = AGENTS.slice(0, 3).map((a) => localizeAgent(a, locale));
 return (
  <Panel className="h-full p-3">
   <div className="flex h-full flex-col justify-between gap-2">
    {rows.map((agent) => (
     <div
      key={agent.slug}
      className="flex items-center gap-3 rounded-xl border border-line-hair surface-tint-quiet px-3 py-2.5"
     >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300">
       <AgentIcon icon={agent.icon} brand={agent.brand} size={14} />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-bold text-[var(--ink)]">
       {agent.name}
      </span>
      <span className="shrink-0 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold text-brand-300">
       {agent.price}
      </span>
     </div>
    ))}
   </div>
  </Panel>
 );
}

/** 2. Integrazioni: i loghi dei tool collegati. */
function IntegrationsPreview() {
 return (
  <Panel className="h-full p-3">
   <div className="grid h-full grid-cols-3 gap-2">
    {INTEGRATION_LOGOS.map((name, idx) => (
     <div
      key={name}
      className={`flex items-center justify-center rounded-xl border px-2 py-3 ${
       idx === 0
        ? "border-brand-500/40 bg-brand-500/10"
        : "border-line-hair surface-tint-quiet"
      }`}
     >
      <Image
       src={`/brand-logos/${name}.svg`}
       alt=""
       width={20}
       height={20}
       className="h-5 w-5 object-contain"
      />
     </div>
    ))}
   </div>
  </Panel>
 );
}

/** 3. Chat: due bolle e le azioni che l'agente esegue. */
function ChatPreview() {
 return (
  <Panel className="h-full p-3">
   <div className="flex h-full flex-col justify-center gap-2.5">
    <div className="max-w-[78%] rounded-2xl rounded-br-md border border-line-hair surface-tint-hair px-3 py-2.5">
     <span className="block h-2 w-24 rounded-full surface-tint-bold" />
     <span className="mt-2 block h-2 w-16 rounded-full surface-tint-soft" />
    </div>
    <div className="ms-auto max-w-[78%] rounded-2xl rounded-bl-md bg-brand-500 px-3 py-2.5">
     <span className="block h-2 w-28 rounded-full surface-white-soft" />
    </div>
    <div className="flex items-center gap-2 rounded-xl border border-line surface-raised px-2.5 py-2">
     <span className="flex h-5 w-5 items-center justify-center rounded-md surface-tint">
      <Image
       src="/brand-logos/gmail.svg"
       alt=""
       width={12}
       height={12}
       className="h-3 w-3 object-contain"
      />
     </span>
     <span className="flex h-5 w-5 items-center justify-center rounded-md surface-tint">
      <Image
       src="/brand-logos/googlesheets.svg"
       alt=""
       width={12}
       height={12}
       className="h-3 w-3 object-contain"
      />
     </span>
     <span className="h-2 w-20 rounded-full surface-tint-strong" />
    </div>
   </div>
  </Panel>
 );
}

/** 4. Dashboard: una tabella di report con numeri e barre. */
function DashboardPreview() {
 const rows = [
  { label: 128, width: "82%" },
  { label: 64, width: "54%" },
  { label: 31, width: "34%" },
 ];
 return (
  <Panel className="h-full p-3">
   <div className="flex h-full flex-col">
    <div className="flex items-center justify-between border-b border-line-hair pb-2">
     <span className="h-2 w-16 rounded-full surface-tint-strong" />
     <span className="h-2 w-10 rounded-full surface-tint-soft" />
    </div>
    <div className="flex flex-1 flex-col justify-around pt-2">
     {rows.map((row) => (
      <div key={row.label} className="flex items-center gap-3">
       <span className="w-7 text-xs font-bold text-[var(--ink-quiet)]">{row.label}</span>
       <span className="h-2 flex-1 overflow-hidden rounded-full surface-tint">
        <span
         className="block h-full rounded-full bg-brand-500/70"
         style={{ width: row.width }}
        />
       </span>
      </div>
     ))}
    </div>
   </div>
  </Panel>
 );
}

/** 5. Agenti autonomi: la timeline dei task schedulati. */
function AutonomousPreview() {
 const slots = ["09:00", "12:30", "18:00"];
 return (
  <Panel className="h-full p-3">
   <div className="flex h-full flex-col justify-center gap-3">
    {slots.map((time, idx) => (
     <div key={time} className="flex items-center gap-3">
      <span
       className={`h-2.5 w-2.5 shrink-0 rounded-full ${
        idx === 0 ? "bg-brand-400" : "surface-tint-strong"
       }`}
      />
      <span className="h-px flex-1 surface-tint-soft" />
      <span
       className={`text-xs font-bold ${
        idx === 0 ? "text-brand-300" : "text-neutral-500"
       }`}
      >
       {time}
      </span>
     </div>
    ))}
   </div>
  </Panel>
 );
}

const PREVIEWS = [
 CataloguePreview,
 IntegrationsPreview,
 ChatPreview,
 DashboardPreview,
 AutonomousPreview,
];

/**
 * L'anteprima della funzionalità all'indice `index`: l'ordine combacia con
 * `dict.features.items`.
 */
export default function FeaturePreview({ index }: { index: number }) {
 const Preview = PREVIEWS[index] ?? CataloguePreview;
 return <Preview />;
}
