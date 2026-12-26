/**
 * Bozza di una pianificazione lato client: preset di frequenza → cron.
 *
 * Usata sia dalla pagina Pianificazione sia dal dialogo "Nuova automazione"
 * della chat, così le due interfacce producono la stessa cron per lo stesso
 * preset. La validazione vera (frequenza minima, fuso orario) resta sul
 * server in `./cron.ts`.
 */

export type SchedulePreset = "hourly" | "daily" | "weekdays" | "weekly" | "custom";

export type ScheduleTiming = {
  preset: SchedulePreset;
  /** HH:MM */
  time: string;
  /** 0 = domenica … 6 = sabato (come la cron). */
  weekday: number;
  /** Solo per il preset "custom". */
  cron: string;
};

export const SCHEDULE_TIMEZONES = [
  "Europe/Rome",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Madrid",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "UTC",
] as const;

export function cronFromTiming(d: ScheduleTiming): string {
  if (d.preset === "custom") return d.cron.trim();
  const [hh, mm] = (d.time || "08:00").split(":");
  const hour = String(Math.min(23, Math.max(0, Number(hh) || 0)));
  const minute = String(Math.min(59, Math.max(0, Number(mm) || 0)));
  if (d.preset === "hourly") return `${minute} * * * *`;
  if (d.preset === "daily") return `${minute} ${hour} * * *`;
  if (d.preset === "weekdays") return `${minute} ${hour} * * 1-5`;
  const weekday = Math.min(6, Math.max(0, Math.trunc(d.weekday) || 0));
  return `${minute} ${hour} * * ${weekday}`;
}

/** Fuso del browser se è tra quelli offerti, altrimenti Europe/Rome. */
/** Fuso orario del browser; `undefined` se il browser non lo dice. */
export function browserTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

export function defaultScheduleTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if ((SCHEDULE_TIMEZONES as readonly string[]).includes(tz)) return tz;
  } catch {
    // Intl non disponibile: si usa il default.
  }
  return "Europe/Rome";
}

/**
 * Nomi dei giorni nella lingua dell'utente, indice 0 = domenica.
 * 4 gennaio 1970 era una domenica: basta aggiungere i giorni.
 */
export function weekdayNames(locale: string): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
  return Array.from({ length: 7 }, (_, i) => {
    const name = format.format(new Date(Date.UTC(1970, 0, 4 + i)));
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  });
}

const INSTRUCTIONS_MAX = 8_000;

/**
 * Istruzioni di un'automazione ricavate da una conversazione: le richieste
 * dell'utente, in ordine, senza le risposte. Sono le richieste a dire cosa
 * va ripetuto; le risposte sono il risultato di un'esecuzione e cambiano.
 * Tiene le ultime richieste se il testo supera il limite accettato dal server.
 */
export function instructionsFromConversation(
  messages: { role: string; content: string }[],
): string {
  const requests = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content.trim())
    .filter(Boolean);
  if (requests.length === 0) return "";
  if (requests.length === 1) return requests[0].slice(0, INSTRUCTIONS_MAX);

  const kept: string[] = [];
  let length = 0;
  for (let i = requests.length - 1; i >= 0; i--) {
    const item = `- ${requests[i]}`;
    if (length + item.length + 1 > INSTRUCTIONS_MAX) break;
    kept.unshift(item);
    length += item.length + 1;
  }
  return kept.join("\n");
}
