/**
 * Sezione "Risultati" della dashboard (server component).
 *
 * Mette in primo piano cosa hanno prodotto gli agenti, non quanto hanno
 * consumato: il tempo risparmiato come frase con il numero grande, poi le
 * prossime esecuzioni (cosa succederà) e le cose da sistemare (cosa serve
 * da te). I contatori di token restano in Budget e Grafici.
 */

import Link from "next/link";
import { AlertTriangle, CalendarClock, CheckCircle2, PlugZap, ShieldCheck, ShoppingCart } from "@/components/icons";
import type { DashboardOutcomesCopy } from "@/lib/i18n/dashboard-outcomes";
import { t } from "@/lib/i18n/interpolate";
import {
  MINUTES_PER_ACTION,
  MINUTES_PER_COMPLETED_RUN,
  splitMinutes,
  type Outcomes,
} from "@/lib/dashboard-outcomes";
import type { RecoveryStats } from "@/lib/shopify/cart-recovery";

export type UpcomingRun = {
  id: string;
  name: string;
  agentName: string;
  /** Data e ora già formattate nella lingua dell'utente. */
  when: string;
  /** Giorno breve ("oggi", "lun 9") per la colonna di sinistra. */
  day: string;
  time: string;
};

export type FixRow = {
  key: string;
  tone: "approval" | "error";
  icon: "approval" | "schedule" | "integration" | "run";
  text: string;
  detail?: string | null;
  href: string;
  cta: string;
};

const ICONS = {
  approval: ShieldCheck,
  schedule: CalendarClock,
  integration: PlugZap,
  run: AlertTriangle,
};

export default function DashboardOutcomes({
  copy,
  outcomes,
  carts,
  upcoming,
  fixes,
  daily,
  dailyLabel,
  numberLocale,
}: {
  copy: DashboardOutcomesCopy;
  outcomes: Outcomes;
  /** Recupero carrelli del mese; null se non è stata inviata nessuna email. */
  carts?: RecoveryStats | null;
  upcoming: UpcomingRun[];
  fixes: FixRow[];
  /** Esecuzioni degli ultimi 7 giorni, dalla più vecchia a oggi. */
  daily: { date: string; label: string; runs: number }[];
  dailyLabel: string;
  numberLocale: string;
}) {
  const { hours, minutes } = splitMinutes(outcomes.minutesSaved);
  const fmt = new Intl.NumberFormat(numberLocale);
  const hasWork = outcomes.completedRuns > 0;
  const maxRuns = Math.max(0, ...daily.map((d) => d.runs));

  return (
    <section aria-label={copy.sectionLabel} className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Il numero che conta: tempo restituito all'utente. */}
      <div className={`flex flex-col justify-between rounded-2xl border border-line-hair surface-tint-faint p-6 sm:p-7 ${hasWork ? "outcome-hero" : ""}`}>
        {hasWork ? (
          <div>
            <p className="max-w-md text-base leading-7 text-[var(--ink-muted)]">{copy.savedLead}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3 font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {hours > 0 && (
                <span>
                  <span className="text-6xl leading-none sm:text-7xl">{fmt.format(hours)}</span>
                  <span className="ms-1 text-2xl text-[var(--ink-muted)]">{copy.hoursUnit}</span>
                </span>
              )}
              {(minutes > 0 || hours === 0) && (
                <span>
                  <span className="text-6xl leading-none sm:text-7xl">{fmt.format(minutes)}</span>
                  <span className="ms-1 text-2xl text-[var(--ink-muted)]">{copy.minutesUnit}</span>
                </span>
              )}
            </p>
            <p className="mt-2 text-base text-[var(--ink-muted)]">{copy.savedTail}</p>
          </div>
        ) : (
          <p className="max-w-md text-base leading-7 text-[var(--ink-muted)]">{copy.savedNone}</p>
        )}
        {hasWork && maxRuns > 0 && (
          <figure className="mt-8">
            <ol className="flex h-36 gap-2 sm:gap-3">
              {daily.map((d, i) => (
                <li key={d.date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <span className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="font-semibold tabular-nums text-[var(--ink)]">{fmt.format(d.runs)}</span>
                    <span
                      aria-hidden
                      className={`w-full rounded-t-md bg-[var(--ink)] ${i === daily.length - 1 ? "" : "opacity-35"}`}
                      style={{ height: `${(d.runs / maxRuns) * 78}%`, minHeight: 2 }}
                    />
                  </span>
                  <span className="max-w-full truncate">{d.label}</span>
                </li>
              ))}
            </ol>
            <figcaption className="mt-3 text-xs text-[var(--ink-faint)]">{dailyLabel}</figcaption>
          </figure>
        )}
        {/* Senza lavoro svolto "0 azioni su 0 richieste" non dice nulla. */}
        {(hasWork || carts) && (
        <div className="mt-6 border-t border-line-hair pt-4">
          {hasWork && (
          <>
          <p className="text-sm font-semibold text-[var(--ink)]">
            {t(copy.actionsLine, {
              actions: fmt.format(outcomes.actions),
              runs: fmt.format(outcomes.completedRuns),
            })}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-faint)]">
            {t(copy.estimateNote, { perRun: MINUTES_PER_COMPLETED_RUN, perAction: MINUTES_PER_ACTION })}
          </p>
          </>
          )}
          {carts && (
            <p className="mt-3 flex items-start gap-2 text-sm font-semibold text-[var(--ink)]">
              <ShoppingCart size={16} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
              <span>
                {t(carts.recovered === 1 ? copy.cartsLineOne : copy.cartsLine, {
                  recovered: fmt.format(carts.recovered),
                  sent: fmt.format(carts.sent),
                })}
                {carts.recovered > 0 && carts.revenue > 0 && (
                  <span className="font-normal text-[var(--ink-muted)]">
                    {" · "}
                    {new Intl.NumberFormat(numberLocale, {
                      style: "currency",
                      currency: carts.currency || "EUR",
                    }).format(carts.revenue)}
                  </span>
                )}
              </span>
            </p>
          )}
        </div>
        )}
      </div>

      <div className="grid gap-4">
        {/* Cosa succederà */}
        <div className="rounded-2xl border border-line-hair surface-tint-faint p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">{copy.nextTitle}</h2>
            <Link href="/dashboard/schedules" className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
              {copy.allSchedules}
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)]">
              {copy.nextEmpty}{" "}
              <Link href="/dashboard/schedules" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                {copy.nextEmptyCta}
              </Link>
            </p>
          ) : (
            <ul className="space-y-2.5">
              {upcoming.map((u) => (
                <li key={u.id} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 text-end leading-tight tabular-nums" title={u.when}>
                    <span className="block text-sm font-bold text-[var(--ink)]">{u.time}</span>
                    <span className="block text-[11px] text-[var(--ink-faint)]">{u.day}</span>
                  </span>
                  <span aria-hidden className="h-8 shrink-0 border-s border-line-hair" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[var(--ink)]">{u.name}</span>
                    <span className="block truncate text-xs text-[var(--ink-faint)]">{u.agentName}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Cosa serve da te */}
        <div className="rounded-2xl border border-line-hair surface-tint-faint p-5">
          <h2 className="mb-3 text-sm font-bold text-[var(--ink)]">{copy.fixTitle}</h2>
          {fixes.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-[var(--ink-muted)]">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
              {copy.fixNone}
            </p>
          ) : (
            <ul className="space-y-2">
              {fixes.map((f) => {
                const Icon = ICONS[f.icon];
                return (
                  <li key={f.key} className="flex items-center gap-3">
                    <Icon
                      size={16}
                      aria-hidden
                      className={`shrink-0 ${f.tone === "approval" ? "text-amber-400" : "text-red-400"}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[var(--ink)]">{f.text}</span>
                      {f.detail && <span className="block truncate text-xs text-[var(--ink-faint)]">{f.detail}</span>}
                    </span>
                    <Link
                      href={f.href}
                      className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
                    >
                      {f.cta}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
