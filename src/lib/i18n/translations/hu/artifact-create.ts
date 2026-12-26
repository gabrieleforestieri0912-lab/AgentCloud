import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Hozz létre valami újat",
  other: "Valami más",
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
      kind: "spreadsheet",
      label: "Táblázat",
      prompt:
        "Táblázatot szeretnék készíteni. Kérdezd meg, milyen adatok, oszlopok és összegek kellenek, majd készítsd el CSV-artefaktumként.",
    },
    {
      kind: "design",
      label: "Design",
      prompt:
        "Szeretnék létrehozni egy designt. Kérdezd meg, mire van szükség (logó, landing page, felületterv), majd készítsd el artefaktumként.",
    },
    {
      kind: "data",
      label: "Adatok",
      prompt:
        "Adatokat szeretnék elemezni. Kérd, hogy illesszem be vagy töltsem fel őket, kérdezd meg, milyen kérdésre keresünk választ, majd készíts irányítópultot diagramokkal.",
    },
    {
      kind: "whiteboard",
      label: "Tábla",
      prompt:
        "Táblát szeretnék használni. Kérdezd meg, min dolgozunk (ötletek, gondolattérkép, folyamat), majd készítsd el szerkeszthető táblaként.",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "Oldalt szeretnék létrehozni a Notionömben. Kérdezd meg a témát és a helyét, majd hozd létre.",
    },
  ],
};

export default copy;
