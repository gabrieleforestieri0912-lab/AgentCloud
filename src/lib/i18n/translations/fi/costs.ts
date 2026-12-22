import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "Kulut ja käyttö",
  subtitle: "Paljonko agenttisi kuluttavat tässä kuussa ja mitä paketistasi on jäljellä.",
  planTitle: "Paketin budjetti",
  noPlan: "Ei aktiivista pakettia: käytössäsi on ilmainen kiintiö.",
  tokensOf: "{used} / {limit} tokenia",
  renews: "Uusiutuu {date}",
  manage: "Hallitse tilausta",
  byAgentTitle: "Käyttö agenteittain",
  byAgentHint: "Kuluva kuukausi. Krediitit koskevat automaattisia suorituksia (1 krediitti = 1 000 tokenia).",
  agent: "Agentti",
  runs: "Suoritukset",
  tokens: "Tokenit",
  credits: "Krediitit",
  generalAssistant: "Yleinen avustaja",
  recentTitle: "Viimeisimmät suoritukset",
  date: "Päivämäärä",
  trigger: "Lähde",
  triggers: {
    chat: "Keskustelu",
    manual: "Keskustelu tai manuaalinen",
    schedule: "Automaatio",
    delegation: "Delegointi",
  },
  status: "Tila",
  none: "Ei suorituksia tässä kuussa.",
  limitsHint: "Voit rajata agentin kulutusta määrittämällä suorituskohtaisen budjetin agentin asetuksissa.",
  open: "Avaa",
};

export default copy;
