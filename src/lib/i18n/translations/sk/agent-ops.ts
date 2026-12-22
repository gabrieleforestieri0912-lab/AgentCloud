import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "Čaká 1 akcia",
    pendingMany: "Čakajúce akcie: {n}",
    review: "Skontrolovať",
    hide: "Zavrieť",
    approve: "Schváliť",
    reject: "Zamietnuť",
    approved: "Schválené",
    rejected: "Zamietnuté",
    openAll: "Otvoriť všetky schválenia",
    error: "Rozhodnutie sa neuložilo. Skús to znova.",
    thisChat: "V tomto chate",
    previewLabel: "Prečítať text, ktorý sa odošle",
    proposes: "{agent} chce: {action}",
    listLabel: "Akcie čakajúce na schválenie",
  },
  status: {
    runNow: "Spustiť teraz",
    running: "Spúšťa sa…",
    started: "Spustené: priebeh sleduj v Mission Control",
    lastRun: "Posledné spustenie",
    never: "zatiaľ nespustené",
    nextRun: "Ďalšie",
    noSchedule: "Tento agent nemá žiadne automatizácie",
    createSchedule: "Vytvoriť automatizáciu",
    chooseSchedule: "Ktorú automatizáciu chceš spustiť?",
    viewRun: "Zobraziť podrobnosti",
    statusSucceeded: "úspešné",
    statusFailed: "neúspešné",
    statusRunning: "prebieha",
    statusWaiting: "čaká na schválenie",
    statusQueued: "v poradí",
    statusCancelled: "zrušené",
    errorRateLimited: "Za poslednú hodinu bolo príliš veľa ručných spustení. Skús to znova neskôr.",
    errorBusy: "Táto automatizácia už beží.",
    errorGeneric: "Nespustilo sa to. Skús to znova.",
  },
  schedulesEmpty: {
    title: "Potrebuješ aktívneho agenta",
    body: "Automatizácie sú úlohy, ktoré agent robí sám v čase, ktorý určíš. Aktivuj si agenta na trhu a potom ich tu naplánuj.",
    cta: "Vybrať agenta",
  },
};

export default copy;
