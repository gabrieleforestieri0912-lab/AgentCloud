/**
 * Chip di interfaccia sfumate che galleggiano di lato alla hero.
 *
 * Non contengono testo: sono pillole di vetro con un pallino e due barre, cioè
 * la sagoma di una chip senza dire nulla. Così restano decorazione pura —
 * nessuna stringa da tradurre, niente che sembri contenuto e che il lettore
 * di schermo dovrebbe annunciare (`aria-hidden` sull'intero strato).
 *
 * Si muovono con `decor-anim-drift` (solo `transform`), non esistono sotto
 * `lg` e non intercettano click.
 */
const CHIPS = [
  { insetInlineStart: "4%", top: "26%", bar: 46, delay: "0s" },
  { insetInlineStart: "7%", top: "57%", bar: 34, delay: "-3.5s" },
  { insetInlineStart: "11%", top: "79%", bar: 28, delay: "-6.5s" },
  { insetInlineStart: "83%", top: "21%", bar: 38, delay: "-5.5s" },
  { insetInlineStart: "79%", top: "60%", bar: 44, delay: "-8s" },
  { insetInlineStart: "86%", top: "82%", bar: 30, delay: "-2s" },
];

export default function ChipField({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 hidden lg:block ${className}`}
    >
      {CHIPS.map((chip) => (
        <span
          key={`${chip.insetInlineStart}-${chip.top}`}
          className="decor-anim-drift absolute flex items-center gap-2 rounded-full border border-white/10 surface-glass-50 px-2.5 py-1.5 backdrop-blur-md"
          style={{ insetInlineStart: chip.insetInlineStart, top: chip.top, animationDelay: chip.delay }}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400/60" />
          <span
            className="h-1.5 rounded-full surface-tint-strong"
            style={{ width: chip.bar }}
          />
          <span className="h-1.5 w-2.5 rounded-full surface-tint-soft" />
        </span>
      ))}
    </div>
  );
}
