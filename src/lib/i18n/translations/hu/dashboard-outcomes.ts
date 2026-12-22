import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Eredmények",
  savedLead: "Az ügynökeid ebben a hónapban megtakarítottak neked körülbelül",
  savedTail: "munkaidőt.",
  hoursUnit: "óra",
  minutesUnit: "perc",
  savedNone: "Az ügynökeid ebben a hónapban még nem dolgoztak neked. Kezdd egy kéréssel a csevegésben vagy egy automatizálással.",
  actionsLine: "Elvégzett műveletek: {actions} · kérések: {runs}",
  estimateNote: "Becslés: teljesített kérésenként {perRun}, elvégzett műveletenként {perAction} perc.",
  cartsLine: "{recovered} visszaszerzett kosár {sent} emlékeztető e-mailből ebben a hónapban",
  cartsLineOne: "1 visszaszerzett kosár {sent} emlékeztető e-mailből ebben a hónapban",
  nextTitle: "Következő futások",
  nextEmpty: "Nincsenek ütemezett automatizálások.",
  nextEmptyCta: "Automatizálás létrehozása",
  allSchedules: "Összes automatizálás",
  fixTitle: "Figyelmet igényel",
  fixNone: "Nincs mit javítani: az automatizálások futnak, a kapcsolatok működnek.",
  fixApprovalsOne: "1 művelet a jóváhagyásodra vár",
  fixApprovalsMany: "{n} művelet a jóváhagyásodra vár",
  fixApprovalsCta: "Áttekintés",
  fixScheduleLine: "„{name}”: {n} egymást követő sikertelen futás",
  fixScheduleCta: "Ellenőrzés",
  fixIntegrationLine: "Ez a kapcsolat nem válaszol: {provider}",
  fixIntegrationCta: "Újracsatlakoztatás",
  fixRunLineOne: "{agent}: egy futás sikertelen",
  fixRunLineMany: "{agent}: {n} futás sikertelen",
  fixRunCta: "Hiba megtekintése",
};

export default copy;
