import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Vytvor niečo nové",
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
      kind: "design",
      label: "Dizajn",
      prompt:
        "Chcem vytvoriť dizajn. Opýtaj sa ma, na čo má slúžiť (logo, landing page, návrh rozhrania), a potom ho priprav ako artefakt.",
    },
  ],
};

export default copy;
