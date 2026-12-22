import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 działanie czeka",
    pendingMany: "Oczekujące działania: {n}",
    review: "Sprawdź",
    hide: "Zamknij",
    approve: "Zatwierdź",
    reject: "Odrzuć",
    approved: "Zatwierdzono",
    rejected: "Odrzucono",
    openAll: "Otwórz wszystkie zatwierdzenia",
    error: "Decyzja nie została zapisana. Spróbuj ponownie.",
    thisChat: "W tym czacie",
    previewLabel: "Przeczytaj tekst, który zostanie wysłany",
    proposes: "{agent} chce wykonać: {action}",
    listLabel: "Działania czekające na zatwierdzenie",
  },
  status: {
    runNow: "Uruchom teraz",
    running: "Uruchamianie…",
    started: "Uruchomiono: śledź przebieg w Mission Control",
    lastRun: "Ostatnie uruchomienie",
    never: "jeszcze nie uruchomiono",
    nextRun: "Następne",
    noSchedule: "Ten agent nie ma automatyzacji",
    createSchedule: "Utwórz automatyzację",
    chooseSchedule: "Którą automatyzację uruchomić?",
    viewRun: "Zobacz szczegóły",
    statusSucceeded: "zakończono",
    statusFailed: "niepowodzenie",
    statusRunning: "w toku",
    statusWaiting: "czeka na zatwierdzenie",
    statusQueued: "w kolejce",
    statusCancelled: "anulowano",
    errorRateLimited: "Zbyt wiele ręcznych uruchomień w ciągu ostatniej godziny. Spróbuj ponownie później.",
    errorBusy: "Ta automatyzacja jest już uruchomiona.",
    errorGeneric: "Nie udało się uruchomić. Spróbuj ponownie.",
  },
  schedulesEmpty: {
    title: "Potrzebujesz aktywnego agenta",
    body: "Automatyzacje to zadania, które agent wykonuje samodzielnie o wybranych przez Ciebie porach. Aktywuj agenta w marketplace i wróć tutaj, aby je zaplanować.",
    cta: "Wybierz agenta",
  },
};

export default copy;
