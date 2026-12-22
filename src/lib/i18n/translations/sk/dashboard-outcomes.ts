import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Výsledky",
  savedLead: "Tento mesiac ti agenti ušetrili približne",
  savedTail: "práce.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone: "Tento mesiac pre teba agenti ešte nepracovali. Začni požiadavkou v chate alebo automatizáciou.",
  actionsLine: "Dokončené akcie: {actions} · požiadavky: {runs}",
  estimateNote: "Odhad: {perRun} min na dokončenú požiadavku a {perAction} min na vykonanú akciu.",
  cartsLine: "Obnovené košíky tento mesiac: {recovered} · odoslané e-maily na obnovu: {sent}",
  cartsLineOne: "Tento mesiac 1 obnovený košík · odoslané e-maily na obnovu: {sent}",
  nextTitle: "Ďalšie spustenia",
  nextEmpty: "Žiadne naplánované automatizácie.",
  nextEmptyCta: "Vytvoriť automatizáciu",
  allSchedules: "Všetky automatizácie",
  fixTitle: "Vyžaduje pozornosť",
  fixNone: "Nič netreba riešiť: automatizácie bežia a pripojenia odpovedajú.",
  fixApprovalsOne: "Na tvoje schválenie čaká 1 akcia",
  fixApprovalsMany: "Akcie čakajúce na tvoje schválenie: {n}",
  fixApprovalsCta: "Skontrolovať",
  fixScheduleLine: "„{name}“: neúspešné spustenia za sebou: {n}",
  fixScheduleCta: "Pozrieť",
  fixIntegrationLine: "Pripojenie {provider} neodpovedá",
  fixIntegrationCta: "Znova pripojiť",
  fixRunLineOne: "{agent}: jedno spustenie zlyhalo",
  fixRunLineMany: "{agent}: neúspešné spustenia: {n}",
  fixRunCta: "Zobraziť chybu",
};

export default copy;
