import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Stwórz coś nowego",
  other: "Coś innego",
  items: [
    {
      kind: "document",
      label: "Dokumenty",
      prompt:
        "Chcę stworzyć dokument. Zapytaj mnie o temat, odbiorców i ton, a potem przygotuj go jako kompletny artefakt.",
    },
    {
      kind: "presentation",
      label: "Prezentacje",
      prompt:
        "Chcę stworzyć prezentację. Zapytaj mnie o temat, odbiorców i liczbę slajdów, a potem ją przygotuj.",
    },
    {
      kind: "spreadsheet",
      label: "Arkusz kalkulacyjny",
      prompt:
        "Chcę utworzyć arkusz kalkulacyjny. Zapytaj mnie o potrzebne dane, kolumny i sumy, a potem przygotuj go jako artefakt CSV.",
    },
    {
      kind: "design",
      label: "Projekty graficzne",
      prompt:
        "Chcę stworzyć projekt graficzny. Zapytaj mnie, do czego ma służyć (logo, landing page, makieta interfejsu), a potem przygotuj go jako artefakt.",
    },
    {
      kind: "data",
      label: "Dane",
      prompt:
        "Chcę przeanalizować dane. Poproś mnie o ich wklejenie lub przesłanie i zapytaj, na jakie pytanie mają odpowiedzieć, a potem przygotuj pulpit z wykresami.",
    },
    {
      kind: "whiteboard",
      label: "Tablica",
      prompt:
        "Chcę użyć tablicy. Zapytaj mnie, nad czym pracujemy (pomysły, mapa myśli, proces), a potem przygotuj ją jako edytowalną tablicę.",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "Chcę utworzyć stronę w moim Notion. Zapytaj mnie o temat i miejsce, a potem ją utwórz.",
    },
  ],
};

export default copy;
