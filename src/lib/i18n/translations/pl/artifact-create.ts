import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Stwórz coś nowego",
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
      kind: "design",
      label: "Projekty graficzne",
      prompt:
        "Chcę stworzyć projekt graficzny. Zapytaj mnie, do czego ma służyć (logo, landing page, makieta interfejsu), a potem przygotuj go jako artefakt.",
    },
  ],
};

export default copy;
