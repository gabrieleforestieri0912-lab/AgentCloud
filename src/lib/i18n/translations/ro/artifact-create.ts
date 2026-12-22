import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Creează ceva nou",
  items: [
    {
      kind: "document",
      label: "Documente",
      prompt:
        "Vreau să creez un document. Întreabă-mă despre subiect, public și ton, apoi pregătește-l ca artefact complet.",
    },
    {
      kind: "presentation",
      label: "Prezentări",
      prompt:
        "Vreau să creez o prezentare. Întreabă-mă despre subiect, public și numărul de slide-uri, apoi pregătește prezentarea.",
    },
    {
      kind: "design",
      label: "Design",
      prompt:
        "Vreau să creez un design. Întreabă-mă la ce folosește (logo, pagină de prezentare, machetă de interfață), apoi pregătește-l ca artefact.",
    },
  ],
};

export default copy;
