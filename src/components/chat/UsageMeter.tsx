"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { CLOUD_PATH } from "@/components/decor/CloudOutline";
import { TOKENS_PER_CREDIT } from "@/lib/billing/plan-change";
import type { UsageWindow, UsageWindows } from "@/lib/billing/usage-windows";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";

/** Risposta di /api/agent/limit, ridotta a quello che serve al pannello. */
export type UsageLimits = {
  windows: (UsageWindows & { planName: string | null }) | null;
  /** `freeResetAt`: prova finita, i numeri sono i messaggi di oggi del piano Free. */
  trial: { used: number; limit: number; endsAt: string; freeResetAt: string | null } | null;
  /** Admin e beta: i limiti si vedono ma non bloccano. */
  unenforced: boolean;
};

/** Crediti rimasti in una finestra: `level` va da 1 (pieno) a 0. */
type Tank = { left: number; limit: number; level: number };

const tank = (used: number, limit: number): Tank => {
  const left = Math.max(0, Math.floor(limit - used));
  return { left, limit, level: limit > 0 ? left / limit : 0 };
};
const windowTank = (w: UsageWindow) => tank(w.used / TOKENS_PER_CREDIT, w.limit / TOKENS_PER_CREDIT);

/** Sotto un quinto avvisa, a zero è rosso; altrimenti null = colori del marchio. */
const alertColor = (level: number) =>
  level <= 0 ? "var(--color-red-500)" : level <= 0.2 ? "var(--color-amber-500)" : null;

/** Bordo alto e altezza della nuvola nel suo disegno. */
const TOP = -4;
const HEIGHT = 172;

/** La nuvola come serbatoio: si svuota man mano che si usano crediti. */
function CloudTank({ level, className }: { level: number; className: string }) {
  const id = useId();
  const alert = alertColor(level);
  return (
    <svg viewBox="44 -14 324 192" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor={alert ?? "var(--accent-from)"} />
          <stop offset="1" stopColor={alert ?? "var(--accent-to)"} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={CLOUD_PATH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect
          x="44"
          y={TOP + HEIGHT * (1 - level)}
          width="324"
          height={HEIGHT * level}
          fill={`url(#${id}g)`}
          fillOpacity="0.5"
          className="transition-[translate] duration-500 ease-out [transform-box:fill-box] starting:translate-y-full motion-reduce:transition-none"
        />
      </g>
      <path d={CLOUD_PATH} stroke={`url(#${id}g)`} strokeWidth="16" strokeLinejoin="round" />
    </svg>
  );
}

/** Riga di una finestra: la traccia con il nodo in punta è quella del logo. */
function TankRow({ label, amount, detail, level }: { label: string; amount: string; detail: string; level: number }) {
  const color = alertColor(level) ?? "var(--accent-from)";
  const percent = Math.round(level * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="font-semibold text-[var(--ink)]">{label}</span>
        <span className="tabular-nums text-[var(--ink-quiet)]">{amount}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={amount}
        className="relative my-2 me-2 h-0.5 rounded-full bg-[var(--line-strong)]"
      >
        <span className="absolute inset-y-0 start-0 rounded-full" style={{ width: `${percent}%`, background: color }} />
        <span
          className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border-2 bg-[var(--card)]"
          style={{ insetInlineStart: `${percent}%`, borderColor: color }}
        />
      </div>
      <p className="text-xs text-[var(--ink-muted)]">{detail}</p>
    </div>
  );
}

/** Nuvola accanto all'account: quanti crediti restano adesso e quando si ricaricano. */
export default function UsageMeter({
  limits,
  onOpen,
  sidebarWidth,
}: {
  limits: UsageLimits | null;
  onOpen: () => void;
  /** Solo desktop: il pannello si apre di fianco alla sidebar, come il menu account. */
  sidebarWidth?: number;
}) {
  const { locale } = useLanguage();
  const copy = usageMeterCopy(locale);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Ospiti: nessun account, nessun credito da mostrare qui.
  if (!limits || (!limits.windows && !limits.trial && !limits.unenforced)) return null;
  const { windows, trial, unenforced } = limits;

  const dateLocale = DATE_LOCALES[locale];
  const number = (value: number) => Math.floor(value).toLocaleString(dateLocale);
  const date = (template: string, iso: string, options: Intl.DateTimeFormatOptions) =>
    template.replace("{date}", new Date(iso).toLocaleString(dateLocale, options));
  const amount = (t: Tank) => copy.amount.replace("{left}", number(t.left)).replace("{limit}", number(t.limit));
  const time = { hour: "2-digit", minute: "2-digit" } as const;

  const rows: { label: string; detail: string; tank: Tank }[] = [];
  if (windows) {
    const { session, weekly } = windows;
    rows.push(
      {
        label: copy.session,
        tank: windowTank(session),
        detail: session.resetAt ? date(copy.refillsAt, session.resetAt, time) : copy.notStarted,
      },
      {
        label: copy.weekly,
        tank: windowTank(weekly),
        detail: weekly.resetAt ? date(copy.refillsOn, weekly.resetAt, { weekday: "long", ...time }) : "",
      },
    );
  } else if (trial) {
    rows.push({
      label: trial.freeResetAt ? copy.today : copy.trialCredits,
      tank: tank(trial.used, trial.limit),
      detail: trial.freeResetAt
        ? date(copy.refillsAt, trial.freeResetAt, time)
        : date(copy.trialEnds, trial.endsAt, { day: "numeric", month: "long" }),
    });
  }
  // Conta la finestra che finisce prima: a parità di crediti, quella che si ricarica più tardi.
  const current = rows.reduce<(typeof rows)[number] | null>(
    (min, row) => (min && min.tank.left < row.tank.left ? min : row),
    null,
  );

  const onFreePlan = Boolean(!windows && trial?.freeResetAt);
  const level = current ? current.tank.level : 1;
  const headline = !current
    ? copy.unlimited
    : current.tank.left > 0
      ? copy.left.replace("{count}", number(current.tank.left))
      : copy.empty;
  const subline = unenforced
    ? copy.unenforced
    : onFreePlan
      ? copy.plan.replace("{name}", "Free")
      : current && current.tank.left <= 0
        ? current.detail
        : windows
          ? windows.planName
            ? copy.plan.replace("{name}", windows.planName)
            : copy.subscription
          : copy.trial;

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => {
          if (!open) onOpen();
          setOpen(!open);
        }}
        aria-label={headline}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={headline}
        className={`touch-target flex h-9 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:surface-tint-muted-hover ${open ? "surface-tint-muted" : ""}`}
      >
        <CloudTank level={level} className="w-6" />
      </button>
      {open &&
        createPortal(
          <>
            <div className="fixed inset-0 z-header" onClick={() => setOpen(false)} />
            <div
              role="dialog"
              aria-label={headline}
              style={sidebarWidth ? { insetInlineStart: sidebarWidth + 12 } : undefined}
              className="o3d-panel fixed bottom-4 z-modal w-[310px] rounded-3xl border p-5 max-lg:inset-x-4 max-lg:bottom-24 max-lg:w-auto"
            >
              <div className="flex items-center gap-4">
                <CloudTank level={level} className="w-16 shrink-0" />
                <div className="min-w-0">
                  <p className="text-base font-bold leading-snug text-[var(--ink)]">{headline}</p>
                  <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">{subline}</p>
                </div>
              </div>
              {rows.length > 0 && (
                <div className="mt-5 space-y-4">
                  {rows.map((row) => (
                    <TankRow
                      key={row.label}
                      label={row.label}
                      amount={amount(row.tank)}
                      detail={row.detail}
                      level={row.tank.level}
                    />
                  ))}
                </div>
              )}
              <Link
                href={onFreePlan ? "/plans" : "/dashboard/costs"}
                className="mt-5 flex h-10 items-center justify-center rounded-xl surface-tint text-[13px] font-semibold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover"
              >
                {onFreePlan ? copy.plans : copy.usage}
              </Link>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
