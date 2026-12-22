import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Hozz létre valami újat",
  items: [
    {
      kind: "document",
      label: "Dokumentumok",
      prompt:
        "Szeretnék létrehozni egy dokumentumot. Kérdezd meg a témát, a célközönséget és a hangnemet, majd készítsd el teljes artefaktumként.",
    },
    {
      kind: "presentation",
      label: "Prezentációk",
      prompt:
        "Szeretnék létrehozni egy prezentációt. Kérdezd meg a témát, a közönséget és a diák számát, majd készítsd el a diasort.",
    },
    {
      kind: "design",
      label: "Design",
      prompt:
        "Szeretnék létrehozni egy designt. Kérdezd meg, mire van szükség (logó, landing page, felületterv), majd készítsd el artefaktumként.",
    },
  ],
};

export default copy;
