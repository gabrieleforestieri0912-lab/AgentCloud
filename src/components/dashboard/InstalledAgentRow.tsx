/**
 * Riga di un agente installato nella dashboard.
 *
 * Si adatta allo spazio del pannello che la contiene (container query
 * `@container` sul pannello), non alla larghezza dello schermo: su un
 * laptop da 13" il pannello è stretto anche se lo schermo è "lg".
 * - Molto stretto (telefono): tutto in colonna, stato sotto il nome.
 * - Stretto: nome e stato in alto, numeri su una riga, azioni sotto.
 * - Largo (pannello da 72rem): tabella a colonne allineate.
 * Nessuna colonna ha larghezza minima fissa sommata oltre lo spazio
 * disponibile, quindi la riga non può far scorrere la pagina di lato.
 */

import Link from "next/link";
import type { ComponentProps } from "react";
import { Clock3 } from "lucide-react";
import AgentIcon from "@/components/AgentIcon";

type IconProps = ComponentProps<typeof AgentIcon>;

const TONES = {
  active: "bg-purple-500/20 text-purple-300",
  cancelling: "bg-amber-500/20 text-amber-300",
  other: "surface-sunken text-neutral-400",
} as const;

const secondaryAction =
  "inline-flex items-center gap-1.5 rounded-full border border-line surface-tint px-3.5 py-1.5 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

export default function InstalledAgentRow({
  slug,
  name,
  category,
  accent,
  icon,
  tone,
  statusLabel,
  runsLabel,
  tokensLabel,
  lastRunLabel,
  labels,
}: {
  slug: string;
  name: string;
  category: string;
  accent: string;
  icon: { icon: IconProps["icon"]; brand?: IconProps["brand"] } | null;
  tone: keyof typeof TONES;
  statusLabel: string;
  runsLabel: string;
  tokensLabel: string;
  lastRunLabel: string;
  labels: { openInChat: string; settings: string; manage: string };
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-x-4 gap-y-3 p-5 @md:grid-cols-[minmax(0,1fr)_auto] @6xl:grid-cols-[minmax(12rem,1fr)_auto_5.5rem_6.5rem_6.5rem_auto] max-md:rounded-lg max-md:border max-md:border-line-hair max-md:surface-tint-faint">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accent}`}>
          {icon ? (
            <AgentIcon icon={icon.icon} brand={icon.brand} size={21} className="text-[var(--ink)]" />
          ) : (
            <span className="text-sm font-bold text-[var(--ink)]">{slug.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0">
          <Link
            href={`/agents/${slug}`}
            className="block truncate font-bold text-[var(--ink)] transition-colors hover:text-brand-400"
          >
            {name}
          </Link>
          <p className="truncate text-sm text-[var(--ink-faint)]">{category}</p>
        </div>
      </div>

      <span
        className={`w-fit justify-self-start whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold @md:justify-self-end @6xl:justify-self-start ${TONES[tone]}`}
      >
        {statusLabel}
      </span>

      {/* Numeri: una riga sola quando stretto, tre colonne quando largo. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm @md:col-span-2 @6xl:contents">
        <p className="font-bold text-[var(--ink)]">{runsLabel}</p>
        <p className="font-bold text-[var(--ink)]">{tokensLabel}</p>
        <p className="flex items-center gap-1.5 text-[var(--ink-muted)]">
          <Clock3 size={15} aria-hidden />
          {lastRunLabel}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 @md:col-span-2 @6xl:col-span-1 @6xl:flex-nowrap @6xl:justify-end">
        <Link
          href={`/chat?agent=${slug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          {labels.openInChat}
        </Link>
        <Link href={`/agents/${slug}/settings`} className={secondaryAction}>
          {labels.settings}
        </Link>
        <Link href="/dashboard/subscriptions" className={secondaryAction}>
          {labels.manage}
        </Link>
      </div>
    </div>
  );
}
