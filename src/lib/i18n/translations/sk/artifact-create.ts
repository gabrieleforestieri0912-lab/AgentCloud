import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Vytvor niečo nové",
  other: "Niečo iné",
  items: [
    {
      kind: "document",
      label: "Dokumenty",
      prompt:
        "Chcem vytvoriť dokument. Opýtaj sa ma na tému, cieľovú skupinu a tón a potom ho priprav ako kompletný artefakt.",
    },
    {
      kind: "presentation",
      label: "Prezentácie",
      prompt:
        "Chcem vytvoriť prezentáciu. Opýtaj sa ma na tému, publikum a počet snímok a potom ju priprav.",
    },
    {
      kind: "spreadsheet",
      label: "Tabuľka",
      prompt:
        "Chcem vytvoriť tabuľku. Opýtaj sa ma, aké údaje, stĺpce a súčty potrebujem, a potom ju priprav ako artefakt CSV.",
    },
    {
      kind: "design",
      label: "Dizajn",
      prompt:
        "Chcem vytvoriť dizajn. Opýtaj sa ma, na čo má slúžiť (logo, landing page, návrh rozhrania), a potom ho priprav ako artefakt.",
    },
    {
      kind: "data",
      label: "Dáta",
      prompt:
        "Chcem analyzovať dáta. Požiadaj ma, aby som ich vložil alebo nahral, opýtaj sa, na akú otázku majú odpovedať, a potom priprav prehľad s grafmi.",
    },
    {
      kind: "whiteboard",
      label: "Tabuľa",
      prompt:
        "Chcem použiť tabuľu. Opýtaj sa ma, na čom pracujeme (nápady, myšlienková mapa, proces), a potom ju priprav ako upraviteľnú tabuľu.",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "Chcem vytvoriť stránku vo svojom Notione. Opýtaj sa ma na tému a umiestnenie a potom ju vytvor.",
    },
  ],
};

export default copy;
