import { Square } from "@/components/icons";

export const iconBtn =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] disabled:opacity-35 disabled:hover:bg-transparent";

/** Barra "l'agente sta agendo" con lo Stop sempre a portata. */
export function AgentStatusBar({ label, stopLabel, onStop }: { label: string; stopLabel: string; onStop: () => void }) {
  return (
    <div
      role="status"
      className="flex shrink-0 items-center gap-2 border-b border-line bg-[var(--brand)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand)] opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand)]" />
      </span>
      <span className="min-w-0 truncate">{label}</span>
      <button
        type="button"
        onClick={onStop}
        className="ms-auto flex h-6 shrink-0 items-center gap-1 rounded-full bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700"
      >
        <Square size={9} fill="currentColor" aria-hidden="true" />
        {stopLabel}
      </button>
    </div>
  );
}
