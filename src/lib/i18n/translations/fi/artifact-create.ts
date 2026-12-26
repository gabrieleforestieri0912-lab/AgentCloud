import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Luo jotain uutta",
  other: "Jotain muuta",
  items: [
    {
      kind: "document",
      label: "Dokumentit",
      prompt:
        "Haluan luoda dokumentin. Kysy minulta aihe, kohderyhmä ja sävy ja laadi se sitten valmiiksi artefaktiksi.",
    },
    {
      kind: "presentation",
      label: "Esitykset",
      prompt:
        "Haluan luoda esityksen. Kysy minulta aihe, yleisö ja diojen määrä ja laadi sitten esitys.",
    },
    {
      kind: "spreadsheet",
      label: "Taulukko",
      prompt:
        "Haluan luoda taulukon. Kysy minulta, mitä tietoja, sarakkeita ja summia tarvitaan, ja tee siitä CSV-artefakti.",
    },
    {
      kind: "design",
      label: "Design",
      prompt:
        "Haluan luoda designin. Kysy minulta, mihin se tulee (logo, laskeutumissivu, käyttöliittymän mockup), ja laadi se sitten artefaktiksi.",
    },
    {
      kind: "data",
      label: "Data",
      prompt:
        "Haluan analysoida dataa. Pyydä minua liittämään tai lataamaan se ja kysy, mihin kysymykseen sen pitää vastata, ja tee sitten koontinäyttö kaavioineen.",
    },
    {
      kind: "whiteboard",
      label: "Taulu",
      prompt:
        "Haluan käyttää piirtotaulua. Kysy minulta, mitä työstämme (ideat, miellekartta, prosessi), ja tee siitä muokattava taulu.",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "Haluan luoda sivun omaan Notioniini. Kysy minulta aihe ja sijainti ja luo se sitten.",
    },
  ],
};

export default copy;
