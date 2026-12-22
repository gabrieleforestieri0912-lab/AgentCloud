/**
 * "Crea qualcosa di nuovo" nella vista Artefatti (/chat): tre tipi, ognuno
 * apre una chat nuova con il prompt già pronto. Come per i chip della chat,
 * etichette e prompt vivono qui e non nel dizionario generale.
 */

import zh from "./translations/zh/artifact-create";
import ja from "./translations/ja/artifact-create";
import ru from "./translations/ru/artifact-create";
import fi from "./translations/fi/artifact-create";
import ro from "./translations/ro/artifact-create";
import hu from "./translations/hu/artifact-create";
import ar from "./translations/ar/artifact-create";
import sk from "./translations/sk/artifact-create";
import pl from "./translations/pl/artifact-create";
import el from "./translations/el/artifact-create";
export type ArtifactCreateKind = "document" | "presentation" | "design";

export type ArtifactCreateItem = {
  kind: ArtifactCreateKind;
  label: string;
  prompt: string;
};

export type ArtifactCreate = {
  heading: string;
  items: ArtifactCreateItem[];
};

const ARTIFACT_CREATE: Record<string, ArtifactCreate> = {
  it: {
    heading: "Crea qualcosa di nuovo",
    items: [
      {
        kind: "document",
        label: "Documenti",
        prompt:
          "Voglio creare un documento. Chiedimi argomento, destinatario e tono, poi preparalo come artefatto completo.",
      },
      {
        kind: "presentation",
        label: "Presentazioni",
        prompt:
          "Voglio creare una presentazione. Chiedimi argomento, pubblico e numero di slide, poi prepara il deck.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Voglio creare un design. Chiedimi cosa serve (logo, landing page, mockup di interfaccia), poi preparalo come artefatto.",
      },
    ],
  },
  en: {
    heading: "Create something new",
    items: [
      {
        kind: "document",
        label: "Documents",
        prompt:
          "I want to create a document. Ask me for the topic, audience and tone, then prepare it as a complete artifact.",
      },
      {
        kind: "presentation",
        label: "Presentations",
        prompt:
          "I want to create a presentation. Ask me for the topic, audience and number of slides, then prepare the deck.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "I want to create a design. Ask me what it's for (logo, landing page, UI mockup), then prepare it as an artifact.",
      },
    ],
  },
  es: {
    heading: "Crea algo nuevo",
    items: [
      {
        kind: "document",
        label: "Documentos",
        prompt:
          "Quiero crear un documento. Pregúntame tema, destinatario y tono, y luego prepáralo como artefacto completo.",
      },
      {
        kind: "presentation",
        label: "Presentaciones",
        prompt:
          "Quiero crear una presentación. Pregúntame tema, público y número de diapositivas, y luego prepara el deck.",
      },
      {
        kind: "design",
        label: "Diseño",
        prompt:
          "Quiero crear un diseño. Pregúntame qué hace falta (logo, página de aterrizaje, mockup de interfaz) y luego prepáralo como artefacto.",
      },
    ],
  },
  de: {
    heading: "Etwas Neues erstellen",
    items: [
      {
        kind: "document",
        label: "Dokumente",
        prompt:
          "Ich möchte ein Dokument erstellen. Frage mich nach Thema, Zielgruppe und Ton und erstelle es dann als vollständiges Artefakt.",
      },
      {
        kind: "presentation",
        label: "Präsentationen",
        prompt:
          "Ich möchte eine Präsentation erstellen. Frage mich nach Thema, Publikum und Folienzahl und erstelle dann das Deck.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Ich möchte ein Design erstellen. Frage mich, was gebraucht wird (Logo, Landingpage, UI-Mockup), und erstelle es dann als Artefakt.",
      },
    ],
  },
  fr: {
    heading: "Créer quelque chose de nouveau",
    items: [
      {
        kind: "document",
        label: "Documents",
        prompt:
          "Je veux créer un document. Demande-moi le sujet, le destinataire et le ton, puis prépare-le comme artefact complet.",
      },
      {
        kind: "presentation",
        label: "Présentations",
        prompt:
          "Je veux créer une présentation. Demande-moi le sujet, le public et le nombre de diapositives, puis prépare le deck.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Je veux créer un design. Demande-moi ce qu'il faut (logo, page d'atterrissage, maquette d'interface), puis prépare-le comme artefact.",
      },
    ],
  },
  zh,
  ja,
  ru,
  fi,
  ro,
  hu,
  ar,
  sk,
  pl,
  el,
};

export function artifactCreateFor(locale: string): ArtifactCreate {
  return ARTIFACT_CREATE[locale] ?? ARTIFACT_CREATE.en;
}
