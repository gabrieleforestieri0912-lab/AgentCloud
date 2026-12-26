import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Creează ceva nou",
  other: "Altceva",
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
      kind: "spreadsheet",
      label: "Foaie de calcul",
      prompt:
        "Vreau să creez o foaie de calcul. Întreabă-mă ce date, coloane și totaluri sunt necesare, apoi pregătește-o ca artefact CSV.",
    },
    {
      kind: "design",
      label: "Design",
      prompt:
        "Vreau să creez un design. Întreabă-mă la ce folosește (logo, pagină de prezentare, machetă de interfață), apoi pregătește-l ca artefact.",
    },
    {
      kind: "data",
      label: "Date",
      prompt:
        "Vreau să analizez niște date. Cere-mi să le lipesc sau să le încarc și întreabă-mă la ce întrebare trebuie să răspundă, apoi pregătește un tablou de bord cu grafice.",
    },
    {
      kind: "whiteboard",
      label: "Tablă",
      prompt:
        "Vreau să folosesc o tablă. Întreabă-mă la ce lucrăm (idei, hartă mentală, proces), apoi pregătește-o ca tablă editabilă.",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "Vreau să creez o pagină în Notion-ul meu. Întreabă-mă subiectul și unde să o pui, apoi creeaz-o.",
    },
  ],
};

export default copy;
