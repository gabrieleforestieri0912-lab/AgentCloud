import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Wyniki",
  savedLead: "W tym miesiącu dzięki agentom oszczędzasz około",
  savedTail: "pracy.",
  hoursUnit: "godz.",
  minutesUnit: "min",
  savedNone: "W tym miesiącu agenci jeszcze dla Ciebie nie pracowali. Zacznij od prośby na czacie lub automatyzacji.",
  actionsLine: "Wykonane działania: {actions} · prośby: {runs}",
  estimateNote: "Szacunek: {perRun} min na zrealizowaną prośbę i {perAction} min na wykonane działanie.",
  cartsLine: "Odzyskane koszyki w tym miesiącu: {recovered} (wysłane e-maile przypominające: {sent})",
  cartsLineOne: "1 odzyskany koszyk w tym miesiącu (wysłane e-maile przypominające: {sent})",
  nextTitle: "Następne uruchomienia",
  nextEmpty: "Brak zaplanowanych automatyzacji.",
  nextEmptyCta: "Utwórz automatyzację",
  allSchedules: "Wszystkie automatyzacje",
  fixTitle: "Wymaga uwagi",
  fixNone: "Nic do naprawy: automatyzacje działają, a połączenia odpowiadają.",
  fixApprovalsOne: "1 działanie czeka na Twoje zatwierdzenie",
  fixApprovalsMany: "Działania czekające na Twoje zatwierdzenie: {n}",
  fixApprovalsCta: "Przejrzyj",
  fixScheduleLine: "„{name}”: nieudane uruchomienia z rzędu: {n}",
  fixScheduleCta: "Sprawdź",
  fixIntegrationLine: "Połączenie z {provider} nie odpowiada",
  fixIntegrationCta: "Połącz ponownie",
  fixRunLineOne: "{agent}: jedno nieudane uruchomienie",
  fixRunLineMany: "{agent}: nieudane uruchomienia: {n}",
  fixRunCta: "Zobacz błąd",
};

export default copy;
