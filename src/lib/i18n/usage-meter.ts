/**
 * Testi del pannello dei limiti accanto all'account nella chat.
 * shortcut: solo it/en, le altre lingue ricadono sull'inglese; tradurre insieme a Visitatori e Crea.
 */
const it = {
  title: "Limiti di utilizzo del piano",
  trialTitle: "Prova gratuita",
  seeAll: "Vedi tutti",
  session: "Limite di 5 ore",
  weekly: "Settimanale · tutti gli agenti",
  trialCredits: "Crediti della prova",
  resetsAt: "Si azzera alle {date}",
  resetsOn: "Si azzera {date}",
  notStarted: "Parte dal prossimo messaggio",
  trialEnds: "Scade il {date}",
  trialEnded: "Prova terminata",
  unenforced: "Il tuo account non ha limiti: non viene bloccato.",
  button: "Limiti di utilizzo: {percent}%",
};

export type UsageMeterCopy = typeof it;

const en: UsageMeterCopy = {
  title: "Plan usage limits",
  trialTitle: "Free trial",
  seeAll: "View all",
  session: "5-hour limit",
  weekly: "Weekly · all agents",
  trialCredits: "Trial credits",
  resetsAt: "Resets at {date}",
  resetsOn: "Resets {date}",
  notStarted: "Starts with your next message",
  trialEnds: "Ends {date}",
  trialEnded: "Trial ended",
  unenforced: "Your account has no limits: it is never blocked.",
  button: "Usage limits: {percent}%",
};

export function usageMeterCopy(locale: string): UsageMeterCopy {
  return locale === "it" ? it : en;
}
