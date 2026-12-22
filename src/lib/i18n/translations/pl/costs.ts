import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "Koszty i zużycie",
  subtitle: "Ile zużywają Twoi agenci w tym miesiącu i ile zostało w Twoim planie.",
  planTitle: "Budżet planu",
  noPlan: "Brak aktywnego planu: korzystasz z bezpłatnego limitu.",
  tokensOf: "{used} z {limit} tokenów",
  renews: "Odnowienie {date}",
  manage: "Zarządzaj subskrypcją",
  byAgentTitle: "Zużycie według agentów",
  byAgentHint: "Bieżący miesiąc. Kredyty dotyczą automatycznych uruchomień (1 kredyt = 1000 tokenów).",
  agent: "Agent",
  runs: "Uruchomienia",
  tokens: "Tokeny",
  credits: "Kredyty",
  generalAssistant: "Asystent ogólny",
  recentTitle: "Ostatnie uruchomienia",
  date: "Data",
  trigger: "Źródło",
  triggers: { chat: "Czat", manual: "Czat lub ręcznie", schedule: "Automatyzacja", delegation: "Delegowanie" },
  status: "Status",
  none: "Brak uruchomień w tym miesiącu.",
  limitsHint: "Aby ograniczyć wydatki agenta, ustaw budżet na uruchomienie w jego ustawieniach.",
  open: "Otwórz",
};

export default copy;
