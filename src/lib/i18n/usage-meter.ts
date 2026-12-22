/**
 * Testi del serbatoio dei crediti accanto all'account nella chat.
 * shortcut: solo it/en, le altre lingue ricadono sull'inglese; tradurre insieme a Visitatori e Crea.
 */
const it = {
  left: "Ti restano {count} crediti",
  empty: "Crediti finiti per ora",
  unlimited: "Crediti senza limiti",
  plan: "Piano {name}",
  subscription: "Il tuo abbonamento",
  unenforced: "Il tuo account non viene mai bloccato.",
  session: "In queste 5 ore",
  weekly: "In questa settimana",
  amount: "{left} di {limit}",
  refillsAt: "Ricarica alle {date}",
  refillsOn: "Ricarica {date}",
  notStarted: "Le 5 ore partono dal prossimo messaggio",
  trial: "Prova gratuita",
  trialCredits: "Crediti della prova",
  trialEnds: "Scade il {date}",
  trialEnded: "Prova terminata",
  trialEndedHint: "Scegli un piano per continuare a scrivere agli agenti.",
  usage: "Vedi i consumi",
  plans: "Scegli un piano",
};

export type UsageMeterCopy = typeof it;

const en: UsageMeterCopy = {
  left: "{count} credits left",
  empty: "Out of credits for now",
  unlimited: "Unlimited credits",
  plan: "{name} plan",
  subscription: "Your subscription",
  unenforced: "Your account is never blocked.",
  session: "In these 5 hours",
  weekly: "This week",
  amount: "{left} of {limit}",
  refillsAt: "Refills at {date}",
  refillsOn: "Refills {date}",
  notStarted: "The 5 hours start with your next message",
  trial: "Free trial",
  trialCredits: "Trial credits",
  trialEnds: "Ends {date}",
  trialEnded: "Trial ended",
  trialEndedHint: "Choose a plan to keep messaging your agents.",
  usage: "See usage",
  plans: "Choose a plan",
};

export function usageMeterCopy(locale: string): UsageMeterCopy {
  return locale === "it" ? it : en;
}
