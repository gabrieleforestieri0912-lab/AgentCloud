import { ChartColumn, FileText, Palette, Presentation, Shapes, Table2 } from "@/components/icons";
import BrandLogo from "@/components/BrandLogo";
import type { ArtifactCreateKind } from "@/lib/i18n/artifact-create";

/**
 * Colore, icona e schizzi a gessetto di ogni tipo di artefatto. Gli schizzi
 * dicono cosa si fa con quel tipo: righe scritte, celle sommate, curve, assi.
 */
const KINDS: Record<ArtifactCreateKind, { color: string; Icon: typeof FileText | null; chalk: string }> = {
  document: {
    color: "#2f68c5",
    Icon: FileText,
    chalk:
      "M8 18c6-5 9 5 15 0s9 5 15 0 8 4 14 1M8 32c5-4 8 4 13 0s8 4 13 0M148 86c6-5 9 5 15 0s9 5 15 0 8 4 14 0M154 100c5-4 8 4 13 0s8 4 13 0M160 14l22 22-7 7-22-22zM153 21l-4 26M14 78c14-9 26 8 14 14s-20-6-8-10 24 6 30 2M10 108h38",
  },
  presentation: {
    color: "#a55c26",
    Icon: Presentation,
    chalk:
      "M10 16c0-5 4-7 9-7h24c6 0 9 3 9 8v8c0 6-3 8-9 8H27l-9 9 1-9c-6 0-9-2-9-8zM20 18h22M20 25h14M150 92l12-14 11 9 18-23M181 63l11 1-1 11M14 92l8-12 8 12zM36 92l8-12 8 12M156 12l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z",
  },
  spreadsheet: {
    color: "#2b7a4b",
    Icon: Table2,
    chalk:
      "M8 12h46M7 24h48M8 36h46M9 48h45M20 10v40M34 11v40M48 10v41M178 16h-20l11 13-11 13h21M150 72h42M151 84h40M150 96h42M151 108h40M164 70v40M178 71v40M12 78h12M18 72v12M32 78h12M12 100l9-9M12 91l9 9M32 92h12M32 98h12",
  },
  design: {
    color: "#6f4cc0",
    Icon: Palette,
    chalk:
      "M8 44C18 4 38 60 56 14M5 41h6v6H5zM53 11h6v6h-6zM8 44l20-32M168 30a14 14 0 1 0 0 .1M168 30a24 24 0 0 1 24-22M150 104c10-34 26 10 42-22M22 84c12-12 28 2 18 14s-26 4-20-6 16-6 14 2-8 4-7 0M10 108l6-10 6 10z",
  },
  data: {
    color: "#b5413d",
    Icon: ChartColumn,
    chalk:
      "M10 10v36h46M14 40l10-12 9 6 16-20M22 26a2 2 0 1 0 4 0 2 2 0 1 0-4 0M170 24a17 17 0 1 0 1 0M170 41V24M170 41l14 9M150 108V94M159 108V84M168 108V90M177 108V76M186 108V68M146 109h48M10 92c8-16 14-16 22 0s14 16 22 0M10 80v28",
  },
  whiteboard: {
    color: "#a33c8b",
    Icon: Shapes,
    chalk:
      "M9 12h26v20H9zM36 22c10 0 12 4 18 12M54 34l-8-1M54 34l0-9M44 44a10 8 0 1 0 20 0 10 8 0 1 0-20 0M158 12h28v18h-28zM172 31v14M172 45l-5-6M172 45l5-6M150 98c0-12 20-16 24-4s-14 16-14 6 14-14 30-8M12 82l14-8 14 8-14 8zM26 91v14M12 106h30",
  },
  notion: {
    color: "#4b4f59",
    Icon: null,
    chalk:
      "M10 12h9v9h-9zM12 16l3 3 7-9M27 17h26M10 30h9v9h-9zM27 35h20M154 14h34v30h-34zM154 23h34M160 31h14M160 37h20M12 80h34l8 8v22H12zM46 80v8h8M20 94h22M20 102h14M156 82l6 6-6 6M168 88h22M168 102h16",
  },
};

export default function ArtifactKindCard({ kind, label, onClick }: { kind: ArtifactCreateKind; label: string; onClick: () => void }) {
  const { color, Icon, chalk } = KINDS[kind];
  return (
    <button type="button" onClick={onClick} className="group min-w-0 text-start focus-visible:outline-none">
      <span
        className="relative flex aspect-[3/2] items-center justify-center overflow-hidden rounded-2xl text-white/90 transition-[filter] group-hover:brightness-110 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-brand-500"
        style={{ backgroundColor: color }}
      >
        <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="none" className="absolute inset-0 h-full w-full text-white/20" aria-hidden>
          {/* Bordo irregolare: il tratto sembra gesso, non un vettore. */}
          <filter id={`chalk-${kind}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
          <path d={chalk} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" filter={`url(#chalk-${kind})`} />
        </svg>
        {Icon ? (
          <Icon size={42} strokeWidth={1.4} className="relative" aria-hidden />
        ) : (
          <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-white">
            <BrandLogo slug="notion" size={30} />
          </span>
        )}
      </span>
      <span className="mt-2 block truncate text-sm font-semibold text-[var(--ink)]">{label}</span>
    </button>
  );
}
