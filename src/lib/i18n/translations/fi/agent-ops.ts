import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 toiminto odottaa",
    pendingMany: "Odottavia toimintoja: {n}",
    review: "Tarkista",
    hide: "Sulje",
    approve: "Hyväksy",
    reject: "Hylkää",
    approved: "Hyväksytty",
    rejected: "Hylätty",
    openAll: "Avaa kaikki hyväksynnät",
    error: "Päätöstä ei tallennettu. Yritä uudelleen.",
    thisChat: "Tässä keskustelussa",
    previewLabel: "Lue lähetettävä teksti",
    proposes: "{agent} haluaa tehdä: {action}",
    listLabel: "Hyväksyntää odottavat toiminnot",
  },
  status: {
    runNow: "Suorita nyt",
    running: "Käynnistetään…",
    started: "Käynnistetty: seuraa Mission Controlissa",
    lastRun: "Viimeisin suoritus",
    never: "ei suoritettu",
    nextRun: "Seuraava",
    noSchedule: "Tällä agentilla ei ole automaatioita",
    createSchedule: "Luo automaatio",
    chooseSchedule: "Mikä automaatio suoritetaan?",
    viewRun: "Näytä tiedot",
    statusSucceeded: "onnistui",
    statusFailed: "epäonnistui",
    statusRunning: "käynnissä",
    statusWaiting: "odottaa hyväksyntää",
    statusQueued: "jonossa",
    statusCancelled: "peruttu",
    errorRateLimited: "Liian monta manuaalista suoritusta viimeisen tunnin aikana. Yritä myöhemmin uudelleen.",
    errorBusy: "Tämä automaatio on jo käynnissä.",
    errorGeneric: "Käynnistys epäonnistui. Yritä uudelleen.",
  },
  schedulesEmpty: {
    title: "Tarvitset aktiivisen agentin",
    body: "Automaatiot ovat töitä, jotka agentti tekee itsenäisesti valitseminasi aikoina. Aktivoi agentti markkinapaikalta ja palaa tänne ajoittamaan se.",
    cta: "Valitse agentti",
  },
};

export default copy;
