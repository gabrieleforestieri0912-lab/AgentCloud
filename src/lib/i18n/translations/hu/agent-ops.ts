import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 művelet vár",
    pendingMany: "{n} művelet vár",
    review: "Áttekintés",
    hide: "Bezárás",
    approve: "Jóváhagyás",
    reject: "Elutasítás",
    approved: "Jóváhagyva",
    rejected: "Elutasítva",
    openAll: "Összes jóváhagyás megnyitása",
    error: "A döntést nem sikerült menteni. Próbáld újra.",
    thisChat: "Ebben a csevegésben",
    previewLabel: "Olvasd el az elküldendő szöveget",
    proposes: "{agent} ezt szeretné: {action}",
    listLabel: "Jóváhagyásra váró műveletek",
  },
  status: {
    runNow: "Futtatás most",
    running: "Indítás…",
    started: "Elindult: kövesd a Mission Controlban",
    lastRun: "Utolsó futás",
    never: "még nem futott",
    nextRun: "Következő",
    noSchedule: "Ehhez az ügynökhöz nincs automatizálás",
    createSchedule: "Automatizálás létrehozása",
    chooseSchedule: "Melyik automatizálás fusson?",
    viewRun: "Részletek megtekintése",
    statusSucceeded: "sikeres",
    statusFailed: "sikertelen",
    statusRunning: "folyamatban",
    statusWaiting: "jóváhagyásra vár",
    statusQueued: "sorban áll",
    statusCancelled: "megszakítva",
    errorRateLimited: "Túl sok kézi futtatás az elmúlt órában. Próbáld újra később.",
    errorBusy: "Ez az automatizálás már fut.",
    errorGeneric: "Nem indult el. Próbáld újra.",
  },
  schedulesEmpty: {
    title: "Aktív ügynökre van szükséged",
    body: "Az automatizálások olyan munkák, amelyeket az ügynök magától végez el az általad választott időpontokban. Aktiválj egy ügynököt a piactéren, majd térj vissza ide az ütemezéshez.",
    cta: "Ügynök választása",
  },
};

export default copy;
