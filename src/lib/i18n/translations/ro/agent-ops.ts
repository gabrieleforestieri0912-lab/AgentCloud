import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 acțiune în așteptare",
    pendingMany: "Acțiuni în așteptare: {n}",
    review: "Verifică",
    hide: "Închide",
    approve: "Aprobă",
    reject: "Respinge",
    approved: "Aprobată",
    rejected: "Respinsă",
    openAll: "Deschide toate aprobările",
    error: "Decizia nu a fost salvată. Încearcă din nou.",
    thisChat: "În acest chat",
    previewLabel: "Citește textul care va fi trimis",
    proposes: "{agent} vrea să execute: {action}",
    listLabel: "Acțiuni care așteaptă aprobarea",
  },
  status: {
    runNow: "Rulează acum",
    running: "Se pornește…",
    started: "Pornită: urmărește-o în Mission Control",
    lastRun: "Ultima rulare",
    never: "nicio rulare",
    nextRun: "Următoarea",
    noSchedule: "Nicio automatizare pentru acest agent",
    createSchedule: "Creează o automatizare",
    chooseSchedule: "Ce automatizare vrei să rulezi?",
    viewRun: "Vezi detaliile",
    statusSucceeded: "reușită",
    statusFailed: "eșuată",
    statusRunning: "în execuție",
    statusWaiting: "așteaptă aprobarea",
    statusQueued: "în coadă",
    statusCancelled: "anulată",
    errorRateLimited: "Prea multe rulări manuale în ultima oră. Încearcă din nou mai târziu.",
    errorBusy: "Această automatizare rulează deja.",
    errorGeneric: "Nu a pornit. Încearcă din nou.",
  },
  schedulesEmpty: {
    title: "Ai nevoie de un agent activ",
    body: "Automatizările sunt sarcini pe care un agent le face singur, la orele alese de tine. Activează un agent din marketplace și revino aici ca să le programezi.",
    cta: "Alege un agent",
  },
};

export default copy;
