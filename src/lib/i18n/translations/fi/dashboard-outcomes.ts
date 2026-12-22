import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Tulokset",
  savedLead: "Tässä kuussa agenttisi ovat säästäneet sinulta noin",
  savedTail: "työtä.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone:
    "Agenttisi eivät ole vielä tehneet töitä puolestasi tässä kuussa. Aloita pyynnöstä keskustelussa tai automaatiosta.",
  actionsLine: "Suoritettuja toimintoja: {actions} · pyyntöjä: {runs}",
  estimateNote: "Arvio: {perRun} minuuttia valmista pyyntöä kohti ja {perAction} suoritettua toimintoa kohti.",
  cartsLine: "Palautettuja ostoskoreja tässä kuussa: {recovered} · lähetettyjä palautusviestejä: {sent}",
  cartsLineOne: "1 ostoskori palautettu tässä kuussa · lähetettyjä palautusviestejä: {sent}",
  nextTitle: "Seuraavat suoritukset",
  nextEmpty: "Ei ajoitettuja automaatioita.",
  nextEmptyCta: "Luo automaatio",
  allSchedules: "Kaikki automaatiot",
  fixTitle: "Vaatii huomiota",
  fixNone: "Ei korjattavaa: automaatiot ovat käynnissä ja yhteydet vastaavat.",
  fixApprovalsOne: "1 toiminto odottaa hyväksyntääsi",
  fixApprovalsMany: "{n} toimintoa odottaa hyväksyntääsi",
  fixApprovalsCta: "Tarkista",
  fixScheduleLine: "”{name}”: peräkkäisiä epäonnistuneita suorituksia {n}",
  fixScheduleCta: "Tarkista",
  fixIntegrationLine: "Yhteys ei vastaa: {provider}",
  fixIntegrationCta: "Yhdistä uudelleen",
  fixRunLineOne: "{agent}: yksi suoritus epäonnistui",
  fixRunLineMany: "{agent}: {n} suoritusta epäonnistui",
  fixRunCta: "Näytä virhe",
};

export default copy;
