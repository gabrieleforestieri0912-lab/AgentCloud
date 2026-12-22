import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "Náklady a spotreba",
  subtitle: "Koľko tvoji agenti tento mesiac spotrebujú a koľko zostáva z plánu.",
  planTitle: "Rozpočet plánu",
  noPlan: "Žiadny aktívny plán: čerpáš z bezplatného objemu.",
  tokensOf: "{used} z {limit} tokenov",
  renews: "Obnoví sa {date}",
  manage: "Spravovať predplatné",
  byAgentTitle: "Spotreba podľa agenta",
  byAgentHint: "Aktuálny mesiac. Kredity sa týkajú automatických spustení (1 kredit = 1 000 tokenov).",
  agent: "Agent",
  runs: "Spustenia",
  tokens: "Tokeny",
  credits: "Kredity",
  generalAssistant: "Všeobecný asistent",
  recentTitle: "Posledné spustenia",
  date: "Dátum",
  trigger: "Zdroj",
  triggers: { chat: "Chat", manual: "Chat alebo ručne", schedule: "Automatizácia", delegation: "Delegovanie" },
  status: "Stav",
  none: "Tento mesiac žiadne spustenia.",
  limitsHint: "Ak chceš obmedziť výdavky agenta, nastav mu v jeho nastaveniach rozpočet na jedno spustenie.",
  open: "Otvoriť",
};

export default copy;
