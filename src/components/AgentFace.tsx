import AgentIcon from "./AgentIcon";
import type { Agent } from "@/lib/agents";

/**
 * Volto di un agente: occhi e sorriso che riempiono il riquadro colorato di
 * chi lo usa, con l'icona del mestiere in un angolo. Il colore del volto è
 * `currentColor`. `badge={false}` sotto i 24px, dove l'icona non si legge.
 */
export default function AgentFace({
  icon,
  brand,
  badge = true,
  className = "text-[var(--ink)]",
}: {
  icon: Agent["icon"];
  brand?: Agent["brand"];
  badge?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`relative block h-full w-full ${className}`}>
      <svg viewBox="0 0 40 40" className="h-full w-full" focusable="false">
        <g
          className="mascot-eyes"
          fill="currentColor"
          // Ogni mestiere batte gli occhi in un momento diverso.
          style={{ animationDelay: `-${(icon.length * 7) % 5}s` }}
        >
          <ellipse cx="14" cy="17" rx="2.6" ry="3.4" />
          <ellipse cx="26" cy="17" rx="2.6" ry="3.4" />
        </g>
        <path d="M14 25q6 5.5 12 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      {badge && (
        <span className="mascot-badge absolute -bottom-[12%] -end-[12%] flex h-[46%] w-[46%] items-center justify-center rounded-full bg-[var(--surface)] ring-1 ring-[var(--line)]">
          <AgentIcon icon={icon} brand={brand} className="h-[62%] w-[62%]" />
        </span>
      )}
    </span>
  );
}
