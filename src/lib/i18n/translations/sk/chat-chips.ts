import type { ChatChip } from "../../chat-chips";

const copy: ChatChip[] = [
  {
    label: "Vytvor mi web",
    prompt:
      "Vytvor mi landing page pre moju firmu: [čo robíš, pre koho, mesto alebo online]. Chcem sekciu so službami, orientačné ceny a kontaktný formulár.",
  },
  {
    label: "Skontroluj môj web",
    prompt:
      "Skontroluj môj web [adresa webu]: povedz mi, čo je nejasné pre niekoho, kto naň príde prvýkrát, čo chýba, aby ma ľudia kontaktovali, a ktorých 5 zmien sa oplatí urobiť hneď.",
  },
  {
    label: "Nápady pre moju firmu",
    prompt:
      "Mám [typ firmy], podnikám najmä online. Daj mi 5 konkrétnych nápadov, ako tento mesiac získať nových zákazníkov, a ku každému prvý krok.",
  },
  {
    label: "Odpovede zákazníkom",
    prompt:
      "Pomôž mi rýchlejšie odpovedať zákazníkom: napíš odpovede na 5 otázok, ktoré dostávam najčastejšie o [tvoja firma], priateľským a priamym tónom.",
  },
  {
    label: "Marketingový plán na 30 dní",
    prompt:
      "Vytvor marketingový plán na 30 dní pre [tvoja firma] s kanálmi, týždennými cieľmi a orientačným rozpočtom.",
  },
];

export default copy;
