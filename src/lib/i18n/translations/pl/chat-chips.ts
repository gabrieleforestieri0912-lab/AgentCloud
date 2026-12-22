import type { ChatChip } from "../../chat-chips";

const copy: ChatChip[] = [
  {
    label: "Stwórz moją stronę",
    prompt:
      "Stwórz landing page dla mojej firmy: [czym się zajmujesz, dla kogo, miasto lub online]. Chcę sekcję z usługami, orientacyjne ceny i formularz kontaktowy.",
  },
  {
    label: "Oceń moją stronę",
    prompt:
      "Oceń moją stronę internetową [adres strony]: powiedz, co jest niejasne dla kogoś, kto trafia na nią pierwszy raz, czego brakuje, żeby ludzie się ze mną kontaktowali, i jakie 5 zmian najbardziej opłaca się wprowadzić teraz.",
  },
  {
    label: "Pomysły dla mojej firmy",
    prompt:
      "Prowadzę [rodzaj działalności], głównie online. Podaj mi 5 konkretnych pomysłów na zdobycie nowych klientów w tym miesiącu, a przy każdym pierwszy krok.",
  },
  {
    label: "Odpowiedz klientom",
    prompt:
      "Pomóż mi szybciej odpowiadać klientom: napisz odpowiedzi na 5 pytań, które najczęściej dostaję o [Twoja firma], w przyjaznym i konkretnym tonie.",
  },
  {
    label: "Plan marketingowy na 30 dni",
    prompt:
      "Przygotuj 30-dniowy plan marketingowy dla [Twoja firma]: kanały, cele na każdy tydzień i orientacyjny budżet.",
  },
];

export default copy;
