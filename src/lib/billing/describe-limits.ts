/**
 * Limiti dell'utente pronti da mostrare (puro): stesse righe e stesso titolo
 * per la nuvola accanto all'account e per la pagina dei consumi.
 */

import { TOKENS_PER_CREDIT } from "@/lib/billing/plan-change";
import type { UsageWindow, UsageWindows } from "@/lib/billing/usage-windows";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";

export type UsageLimits = {
  windows: (UsageWindows & { planName: string | null }) | null;
  /** `freeResetAt`: prova finita, i numeri sono i crediti di oggi del piano Free. */
  trial: { used: number; limit: number; endsAt: string; freeResetAt: string | null } | null;
  /** Admin e beta: i limiti si vedono ma non bloccano. */
  unenforced: boolean;
};

/** Una riga: `level` va da 1 (pieno) a 0. */
export type LimitRow = { label: string; amount: string; detail: string; left: number; level: number };

export function describeLimits(
  { windows, trial, unenforced }: UsageLimits,
  locale: Locale,
  /** Budget del mese: solo nella pagina dei consumi. */
  month?: { label: string; window: UsageWindow },
): { rows: LimitRow[]; level: number; headline: string; subline: string } {
  const copy = usageMeterCopy(locale);
  const dateLocale = DATE_LOCALES[locale];
  const number = (value: number) => Math.floor(value).toLocaleString(dateLocale);
  const date = (template: string, iso: string, options: Intl.DateTimeFormatOptions) =>
    template.replace("{date}", new Date(iso).toLocaleString(dateLocale, options));
  const time = { hour: "2-digit", minute: "2-digit" } as const;

  const row = (label: string, used: number, limit: number, detail: string): LimitRow => {
    const left = Math.max(0, Math.floor(limit - used));
    return {
      label,
      detail,
      left,
      level: limit > 0 ? left / limit : 0,
      amount: copy.amount.replace("{left}", number(left)).replace("{limit}", number(limit)),
    };
  };
  const windowRow = (label: string, w: UsageWindow, detail: string) =>
    row(label, w.used / TOKENS_PER_CREDIT, w.limit / TOKENS_PER_CREDIT, detail);

  const rows: LimitRow[] = [];
  if (windows) {
    const { session, weekly } = windows;
    rows.push(
      windowRow(copy.session, session, session.resetAt ? date(copy.refillsAt, session.resetAt, time) : copy.notStarted),
      windowRow(copy.weekly, weekly, weekly.resetAt ? date(copy.refillsOn, weekly.resetAt, { weekday: "long", ...time }) : ""),
    );
    if (month) {
      const { window } = month;
      rows.push(
        windowRow(month.label, window, window.resetAt ? date(copy.refillsOn, window.resetAt, { day: "numeric", month: "long" }) : ""),
      );
    }
  } else if (trial) {
    rows.push(
      row(
        trial.freeResetAt ? copy.today : copy.trialCredits,
        trial.used,
        trial.limit,
        trial.freeResetAt
          ? date(copy.refillsAt, trial.freeResetAt, time)
          : date(copy.trialEnds, trial.endsAt, { day: "numeric", month: "long" }),
      ),
    );
  }
  // Conta la riga che finisce prima: a parità di crediti, quella che si ricarica più tardi.
  const current = rows.reduce<LimitRow | null>((min, r) => (min && min.left < r.left ? min : r), null);

  return {
    rows,
    level: current ? current.level : 1,
    headline: !current ? copy.unlimited : current.left > 0 ? copy.left.replace("{count}", number(current.left)) : copy.empty,
    subline: unenforced
      ? copy.unenforced
      : !windows && trial?.freeResetAt
        ? copy.plan.replace("{name}", "Free")
        : current && current.left <= 0
          ? current.detail
          : windows
            ? windows.planName
              ? copy.plan.replace("{name}", windows.planName)
              : copy.subscription
            : copy.trial,
  };
}
