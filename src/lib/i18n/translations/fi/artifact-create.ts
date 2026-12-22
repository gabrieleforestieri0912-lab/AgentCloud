import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Luo jotain uutta",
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
      kind: "design",
      label: "Design",
      prompt:
        "Haluan luoda designin. Kysy minulta, mihin se tulee (logo, laskeutumissivu, käyttöliittymän mockup), ja laadi se sitten artefaktiksi.",
    },
  ],
};

export default copy;
