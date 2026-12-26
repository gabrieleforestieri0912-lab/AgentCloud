/**
 * "Crea qualcosa di nuovo" nella vista Artefatti (/chat): sette tipi, ognuno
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
export type ArtifactCreateKind = "document" | "presentation" | "spreadsheet" | "design" | "data" | "whiteboard" | "notion";

export type ArtifactCreateItem = {
  kind: ArtifactCreateKind;
  label: string;
  prompt: string;
};

export type ArtifactCreate = {
  heading: string;
  /** Riquadro "+": una chat vuota. */
  other: string;
  items: ArtifactCreateItem[];
};

const ARTIFACT_CREATE: Record<string, ArtifactCreate> = {
  it: {
    heading: "Crea qualcosa di nuovo",
    other: "Qualcos'altro",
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
        kind: "spreadsheet",
        label: "Foglio di calcolo",
        prompt:
          "Voglio creare un foglio di calcolo. Chiedimi quali dati, colonne e totali servono, poi preparalo come artefatto CSV.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Voglio creare un design. Chiedimi cosa serve (logo, landing page, mockup di interfaccia), poi preparalo come artefatto.",
      },
      {
        kind: "data",
        label: "Dati",
        prompt:
          "Voglio analizzare dei dati. Chiedimi di incollarli o caricarli e quale domanda devono risolvere, poi prepara una dashboard con grafici.",
      },
      {
        kind: "whiteboard",
        label: "Lavagna",
        prompt:
          "Voglio usare una lavagna. Chiedimi su cosa lavoriamo (idee, mappa mentale, processo), poi preparala come lavagna modificabile.",
      },
      {
        kind: "notion",
        label: "Notion",
        prompt:
          "Voglio creare una pagina nel mio Notion. Chiedimi argomento e dove metterla, poi creala.",
      },
    ],
  },
  en: {
    heading: "Create something new",
    other: "Something else",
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
        kind: "spreadsheet",
        label: "Spreadsheet",
        prompt:
          "I want to create a spreadsheet. Ask me which data, columns and totals I need, then prepare it as a CSV artifact.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "I want to create a design. Ask me what it's for (logo, landing page, UI mockup), then prepare it as an artifact.",
      },
      {
        kind: "data",
        label: "Data",
        prompt:
          "I want to analyze some data. Ask me to paste or upload it and which question it should answer, then prepare a dashboard with charts.",
      },
      {
        kind: "whiteboard",
        label: "Whiteboard",
        prompt:
          "I want to use a whiteboard. Ask me what we're working on (ideas, mind map, process), then prepare it as an editable whiteboard.",
      },
      {
        kind: "notion",
        label: "Notion",
        prompt:
          "I want to create a page in my Notion. Ask me for the topic and where to put it, then create it.",
      },
    ],
  },
  es: {
    heading: "Crea algo nuevo",
    other: "Otra cosa",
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
        kind: "spreadsheet",
        label: "Hoja de cálculo",
        prompt:
          "Quiero crear una hoja de cálculo. Pregúntame qué datos, columnas y totales necesito, y luego prepárala como artefacto CSV.",
      },
      {
        kind: "design",
        label: "Diseño",
        prompt:
          "Quiero crear un diseño. Pregúntame qué hace falta (logo, página de aterrizaje, mockup de interfaz) y luego prepáralo como artefacto.",
      },
      {
        kind: "data",
        label: "Datos",
        prompt:
          "Quiero analizar unos datos. Pídeme que los pegue o los suba y qué pregunta deben responder, y luego prepara un panel con gráficos.",
      },
      {
        kind: "whiteboard",
        label: "Pizarra",
        prompt:
          "Quiero usar una pizarra. Pregúntame en qué trabajamos (ideas, mapa mental, proceso) y luego prepárala como pizarra editable.",
      },
      {
        kind: "notion",
        label: "Notion",
        prompt:
          "Quiero crear una página en mi Notion. Pregúntame el tema y dónde ponerla, y luego créala.",
      },
    ],
  },
  de: {
    heading: "Etwas Neues erstellen",
    other: "Etwas anderes",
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
        kind: "spreadsheet",
        label: "Tabelle",
        prompt:
          "Ich möchte eine Tabelle erstellen. Frage mich, welche Daten, Spalten und Summen ich brauche, und erstelle sie dann als CSV-Artefakt.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Ich möchte ein Design erstellen. Frage mich, was gebraucht wird (Logo, Landingpage, UI-Mockup), und erstelle es dann als Artefakt.",
      },
      {
        kind: "data",
        label: "Daten",
        prompt:
          "Ich möchte Daten auswerten. Bitte mich, sie einzufügen oder hochzuladen, frage nach der Fragestellung und erstelle dann ein Dashboard mit Diagrammen.",
      },
      {
        kind: "whiteboard",
        label: "Whiteboard",
        prompt:
          "Ich möchte ein Whiteboard nutzen. Frage mich, woran wir arbeiten (Ideen, Mindmap, Prozess), und erstelle es dann als bearbeitbares Whiteboard.",
      },
      {
        kind: "notion",
        label: "Notion",
        prompt:
          "Ich möchte eine Seite in meinem Notion erstellen. Frage mich nach Thema und Ablageort und lege sie dann an.",
      },
    ],
  },
  fr: {
    heading: "Créer quelque chose de nouveau",
    other: "Autre chose",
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
        kind: "spreadsheet",
        label: "Tableur",
        prompt:
          "Je veux créer une feuille de calcul. Demande-moi les données, les colonnes et les totaux nécessaires, puis prépare-la comme artefact CSV.",
      },
      {
        kind: "design",
        label: "Design",
        prompt:
          "Je veux créer un design. Demande-moi ce qu'il faut (logo, page d'atterrissage, maquette d'interface), puis prépare-le comme artefact.",
      },
      {
        kind: "data",
        label: "Données",
        prompt:
          "Je veux analyser des données. Demande-moi de les coller ou de les importer et à quelle question elles doivent répondre, puis prépare un tableau de bord avec des graphiques.",
      },
      {
        kind: "whiteboard",
        label: "Tableau blanc",
        prompt:
          "Je veux utiliser un tableau blanc. Demande-moi sur quoi nous travaillons (idées, carte mentale, processus), puis prépare-le comme tableau blanc modifiable.",
      },
      {
        kind: "notion",
        label: "Notion",
        prompt:
          "Je veux créer une page dans mon Notion. Demande-moi le sujet et où la placer, puis crée-la.",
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
