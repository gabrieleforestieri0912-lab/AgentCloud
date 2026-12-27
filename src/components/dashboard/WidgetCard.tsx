import type { ReactNode } from "react";

/** Forma di ogni riquadro: `@container` perché il contenuto si adatta alla larghezza scelta dall'utente. */
export const widgetShape = "@container flex h-full flex-col rounded-2xl border border-line p-5 text-[var(--ink)] sm:p-6";
export const widgetSurface = `${widgetShape} surface-raised`;

/** Riquadro della dashboard: stesso titolo e stessa superficie per tutti. */
export default function WidgetCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className={widgetSurface}>
      <div className="mb-4 flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
