import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "Asystent",
  intro: "Jak asystent działa na czacie: z kim zaczynasz, jak pisze, w jakim języku i kiedy najpierw pyta.",
  defaultAgentTitle: "Domyślny agent",
  defaultAgentHint: "W nowych czatach ten agent jest od razu wybrany.",
  defaultAgentNone: "Brak: asystent ogólny",
  toneTitle: "Ton odpowiedzi",
  toneHint: "Dotyczy wszystkich czatów i agentów. W tekstach dla klientów nadal obowiązuje głos marki z Business Brain.",
  tones: {
    auto: { name: "Automatyczny", desc: "Asystent dobiera ton do prośby.", sample: "Oto podsumowanie wczorajszych zamówień i dwie rzeczy do sprawdzenia." },
    professional: { name: "Profesjonalny", desc: "Jasno i rzeczowo, bez emoji.", sample: "Poniżej podsumowanie wczorajszych zamówień. Dwa zamówienia wymagają sprawdzenia." },
    friendly: { name: "Przyjazny", desc: "Ciepło i bezpośrednio, jak kolega z pracy.", sample: "Zobacz, jak poszło wczoraj! Tylko dwa zamówienia do wspólnego przejrzenia." },
    concise: { name: "Zwięzły", desc: "Najpierw odpowiedź, bez wstępów.", sample: "Wczoraj: 42 zamówienia, 2 do sprawdzenia (#1081, #1094)." },
    formal: { name: "Formalny", desc: "Uprzejmie i oficjalnie.", sample: "Przekazuję podsumowanie wczorajszych zamówień. Dwa z nich wymagają Państwa weryfikacji." },
  },
  languageTitle: "Język odpowiedzi",
  languageHint: "Niezależny od języka interfejsu.",
  languageAuto: "Język, w którym piszę",
  confirmTitle: "Potwierdzenie przed działaniem",
  confirmHint: "Na czacie to Ty prosisz o działanie. Tutaj wybierasz, kiedy asystent ma się zatrzymać i zapytać „Wykonać?”.",
  confirms: {
    default: { name: "Tylko przy edycji i wrażliwych wysyłkach", desc: "Pyta przed zmianą istniejących dokumentów, wysłaniem kampanii lub pisaniem kodu." },
    external: { name: "Przed każdym działaniem poza AgentCloud", desc: "Także e-maile, zamówienia i produkty w sklepie, kalendarz, faktury i posty w mediach społecznościowych. Pliki nadal powstają od razu." },
    always: { name: "Przed każdym działaniem", desc: "Zatrzymuje się także przed tworzeniem plików i dokumentów." },
  },
  contextTitle: "Kontekst firmy",
  contextHint: "Marka, oferta i klienci: asystent pamięta o nich w każdym czacie.",
  contextEmpty: "Jeszcze nieuzupełniony. Dwie minuty i odpowiedzi będą dopasowane do Twojej firmy.",
  contextEdit: "Otwórz Business Brain",
  contextSet: "Ustawiono dla marki {brand}",
  saved: "Zapisano",
  saveError: "Nie zapisano: sprawdź połączenie i spróbuj ponownie.",
  signInHint: "Zaloguj się, aby zapisać te preferencje na swoim koncie.",
};

export default copy;
