/**
 * Testi della pagina Crea (`CreateStudio`): chat a sinistra, tela a destra.
 * Modulo a parte come ./integration-steps: testi usati da un solo componente.
 */

import es from "./translations/es/create";
import de from "./translations/de/create";
import fr from "./translations/fr/create";
import zh from "./translations/zh/create";
import ja from "./translations/ja/create";
import ru from "./translations/ru/create";
import fi from "./translations/fi/create";
import ro from "./translations/ro/create";
import hu from "./translations/hu/create";
import ar from "./translations/ar/create";
import sk from "./translations/sk/create";
import pl from "./translations/pl/create";
import el from "./translations/el/create";
export type CreateCopy = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  agentName: string;
  greeting: string;
  greetingSub: string;
  suggestions: [string, string, string];
  placeholder: string;
  send: string;
  stop: string;
  closeChat: string;
  openChat: string;
  addedToCanvas: string;
  creatingFile: string;
  incomplete: string;
  close: string;
  refsAttached: string;
  editing: string;
  confirmTitle: string;
  confirm: string;
  cancel: string;
  thinking: string;
  genericError: string;
  importLabel: string;
  yourWork: string;
  emptyWork: string;
  emptyCanvas: string;
  emptyCanvasSub: string;
  select: string;
  hand: string;
  references: string;
  reference: string;
  arrange: string;
  undo: string;
  redo: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  open: string;
  more: string;
  download: string;
  remove: string;
  tooLarge: string;
  storageFull: string;
  kinds: Record<"html" | "svg" | "markdown" | "code" | "text" | "image", string>;
  publish: {
    action: string;
    title: string;
    intro: string;
    nameLabel: string;
    submit: string;
    update: string;
    working: string;
    loading: string;
    live: string;
    copy: string;
    copied: string;
    openSite: string;
    used: string;
    errors: Record<"taken" | "limit" | "password_field" | "too_large" | "invalid_slug" | "not_configured" | "generic", string>;
  };
};

const it: CreateCopy = {
  metaTitle: "Crea",
  metaDescription: "Descrivi cosa ti serve: l'agente lo crea e lo mette sulla tua tela.",
  title: "Crea",
  agentName: "Assistente AgentCloud",
  greeting: "Dimmi cosa creare…",
  greetingSub: "Pagine, documenti, grafiche e codice finiscono sulla tela a destra.",
  suggestions: [
    "Una landing page per il mio negozio",
    "Un listino prezzi in Markdown",
    "Un logo SVG minimale",
  ],
  placeholder: "Descrivi cosa vuoi creare…",
  send: "Invia",
  stop: "Ferma",
  closeChat: "Chiudi chat",
  openChat: "Apri chat",
  addedToCanvas: "Aggiunto alla tela",
  creatingFile: "Sto creando {name}…",
  incomplete: "Incompleto",
  close: "Chiudi",
  refsAttached: "{n} riferimenti allegati",
  editing: "Sto modificando: {name}",
  confirmTitle: "L'agente chiede conferma per: {tool}",
  confirm: "Conferma",
  cancel: "Annulla",
  thinking: "Sto creando…",
  genericError: "Qualcosa è andato storto. Riprova.",
  importLabel: "Importa",
  yourWork: "Il tuo lavoro",
  emptyWork: "Ancora niente sulla tela.",
  emptyCanvas: "La tela è vuota",
  emptyCanvasSub: "Chiedi qualcosa in chat o importa un file.",
  select: "Seleziona (V)",
  hand: "Mano (H)",
  references: "Riferimenti",
  reference: "Riferimento",
  arrange: "Riordina",
  undo: "Annulla (Ctrl+Z)",
  redo: "Ripeti (Ctrl+Shift+Z)",
  zoomIn: "Ingrandisci",
  zoomOut: "Riduci",
  resetZoom: "Zoom al 100%",
  open: "Apri",
  more: "Altre azioni",
  download: "Scarica",
  remove: "Elimina",
  tooLarge: "File troppo grande (max 2 MB).",
  storageFull: "Spazio del browser pieno: la tela non è stata salvata.",
  kinds: { html: "Sito", svg: "Grafica", markdown: "Documento", code: "Codice", text: "Testo", image: "Immagine" },
  publish: {
    action: "Pubblica",
    title: "Pubblica il sito",
    intro: "Gratis, su un indirizzo di prova. Puoi aggiornarlo quando vuoi.",
    nameLabel: "Indirizzo del sito",
    submit: "Pubblica",
    update: "Aggiorna il sito",
    working: "Pubblico…",
    loading: "Un attimo…",
    live: "Il sito è online",
    copy: "Copia link",
    copied: "Copiato",
    openSite: "Apri il sito",
    used: "{n} di {limit} siti gratuiti usati",
    errors: {
      taken: "Questo indirizzo è già preso: scegline un altro.",
      limit: "Hai già {limit} siti pubblicati: è il massimo gratuito.",
      password_field: "Per sicurezza non pubblichiamo pagine con campi password.",
      too_large: "Il sito è troppo grande (max 2 MB).",
      invalid_slug: "Da 3 a 32 caratteri: lettere minuscole, numeri e trattini.",
      not_configured: "La pubblicazione non è ancora attiva. Riprova più tardi.",
      generic: "Pubblicazione non riuscita. Riprova.",
    },
  },
};

const en: CreateCopy = {
  metaTitle: "Create",
  metaDescription: "Describe what you need: the agent makes it and puts it on your canvas.",
  title: "Create",
  agentName: "AgentCloud Assistant",
  greeting: "Tell me what to create…",
  greetingSub: "Pages, documents, graphics and code land on the canvas on the right.",
  suggestions: [
    "A landing page for my store",
    "A price list in Markdown",
    "A minimal SVG logo",
  ],
  placeholder: "Describe what you want to create…",
  send: "Send",
  stop: "Stop",
  closeChat: "Close chat",
  openChat: "Open chat",
  addedToCanvas: "Added to canvas",
  creatingFile: "Creating {name}…",
  incomplete: "Incomplete",
  close: "Close",
  refsAttached: "{n} references attached",
  editing: "Editing: {name}",
  confirmTitle: "The agent asks to confirm: {tool}",
  confirm: "Confirm",
  cancel: "Cancel",
  thinking: "Creating…",
  genericError: "Something went wrong. Try again.",
  importLabel: "Import",
  yourWork: "Your work",
  emptyWork: "Nothing on the canvas yet.",
  emptyCanvas: "The canvas is empty",
  emptyCanvasSub: "Ask for something in the chat or import a file.",
  select: "Select (V)",
  hand: "Hand (H)",
  references: "References",
  reference: "Reference",
  arrange: "Tidy up",
  undo: "Undo (Ctrl+Z)",
  redo: "Redo (Ctrl+Shift+Z)",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetZoom: "Zoom to 100%",
  open: "Open",
  more: "More actions",
  download: "Download",
  remove: "Delete",
  tooLarge: "File too large (max 2 MB).",
  storageFull: "Browser storage is full: the canvas was not saved.",
  kinds: { html: "Site", svg: "Graphic", markdown: "Document", code: "Code", text: "Text", image: "Image" },
  publish: {
    action: "Publish",
    title: "Publish the site",
    intro: "Free, on a test address. You can update it any time.",
    nameLabel: "Site address",
    submit: "Publish",
    update: "Update the site",
    working: "Publishing…",
    loading: "One moment…",
    live: "The site is live",
    copy: "Copy link",
    copied: "Copied",
    openSite: "Open the site",
    used: "{n} of {limit} free sites used",
    errors: {
      taken: "This address is taken: pick another one.",
      limit: "You already have {limit} published sites: that's the free maximum.",
      password_field: "For safety we don't publish pages with password fields.",
      too_large: "The site is too large (max 2 MB).",
      invalid_slug: "3 to 32 characters: lowercase letters, numbers and hyphens.",
      not_configured: "Publishing isn't available yet. Try again later.",
      generic: "Publishing failed. Try again.",
    },
  },
};

// shortcut: es/de/fr ricadono sull'inglese, tradurre quando la pagina va nel menu.
const COPY: Record<string, CreateCopy> = {
  it,
  en,
  es,
  de,
  fr,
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

export function createCopy(locale: string): CreateCopy {
  return COPY[locale] ?? en;
}
