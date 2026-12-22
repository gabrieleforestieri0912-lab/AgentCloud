/**
 * Testi della pagina Business Brain. Lingue core complete, le altre in inglese.
 */

import zh from "./translations/zh/brain";
import ja from "./translations/ja/brain";
import ru from "./translations/ru/brain";
import fi from "./translations/fi/brain";
import ro from "./translations/ro/brain";
import hu from "./translations/hu/brain";
import ar from "./translations/ar/brain";
import sk from "./translations/sk/brain";
import pl from "./translations/pl/brain";
import el from "./translations/el/brain";

export type BrainCopy = {
  title: string;
  subtitle: string;
  usedBy: string;
  projectNote: string;
  brand: string;
  brandPlaceholder: string;
  tone: string;
  tonePlaceholder: string;
  offer: string;
  offerPlaceholder: string;
  target: string;
  targetPlaceholder: string;
  decisions: string;
  decisionsHint: string;
  decisionsPlaceholder: string;
  save: string;
  saving: string;
  saved: string;
  savedLocal: string;
  loading: string;
};

const it: BrainCopy = {
  title: "Business Brain",
  subtitle: "Quello che ogni agente deve sapere della tua attività. Scrivilo una volta, vale ovunque.",
  usedBy: "Gli agenti lo leggono in ogni chat e in ogni automazione, così scrivono con il tuo tono e conoscono la tua offerta.",
  projectNote: "Stai modificando il contesto del progetto «{project}»: vale per le chat di quel progetto.",
  brand: "Nome del brand",
  brandPlaceholder: "es. Bottega Rossi",
  tone: "Tono di voce",
  tonePlaceholder: "es. Cordiale e diretto, dai del tu, niente gergo tecnico",
  offer: "Cosa vendi",
  offerPlaceholder: "Prodotti o servizi principali, prezzi indicativi, cosa ti distingue",
  target: "Clienti tipo",
  targetPlaceholder: "Chi compra da te, cosa cerca, quali obiezioni ha",
  decisions: "Regole e decisioni",
  decisionsHint: "Una per riga. Gli agenti le rispettano sempre.",
  decisionsPlaceholder: "Spedizione gratuita sopra i 50 €\nNon offrire sconti oltre il 15%\nRispondi ai reclami entro 24 ore",
  save: "Salva",
  saving: "Salvataggio…",
  saved: "Salvato: gli agenti useranno queste informazioni da ora.",
  savedLocal: "Salvato su questo dispositivo. Non è stato possibile salvarlo sull'account: riprova più tardi.",
  loading: "Caricamento…",
};

const en: BrainCopy = {
  title: "Business Brain",
  subtitle: "What every agent needs to know about your business. Write it once, it applies everywhere.",
  usedBy: "Agents read it in every chat and every automation, so they write in your tone and know your offer.",
  projectNote: "You're editing the context of the “{project}” project: it applies to that project's chats.",
  brand: "Brand name",
  brandPlaceholder: "e.g. Rossi Workshop",
  tone: "Tone of voice",
  tonePlaceholder: "e.g. Friendly and direct, no technical jargon",
  offer: "What you sell",
  offerPlaceholder: "Main products or services, typical prices, what sets you apart",
  target: "Typical customers",
  targetPlaceholder: "Who buys from you, what they look for, which objections they raise",
  decisions: "Rules and decisions",
  decisionsHint: "One per line. Agents always follow them.",
  decisionsPlaceholder: "Free shipping over €50\nNo discounts above 15%\nReply to complaints within 24 hours",
  save: "Save",
  saving: "Saving…",
  saved: "Saved: agents will use this information from now on.",
  savedLocal: "Saved on this device. It couldn't be saved to your account: please try again later.",
  loading: "Loading…",
};

const es: BrainCopy = {
  title: "Business Brain",
  subtitle: "Lo que todo agente debe saber de tu negocio. Escríbelo una vez y vale en todas partes.",
  usedBy: "Los agentes lo leen en cada chat y en cada automatización, así escriben con tu tono y conocen tu oferta.",
  projectNote: "Estás editando el contexto del proyecto «{project}»: se aplica a los chats de ese proyecto.",
  brand: "Nombre de la marca",
  brandPlaceholder: "p. ej. Taller Rossi",
  tone: "Tono de voz",
  tonePlaceholder: "p. ej. Cercano y directo, sin jerga técnica",
  offer: "Qué vendes",
  offerPlaceholder: "Productos o servicios principales, precios orientativos, qué te diferencia",
  target: "Clientes tipo",
  targetPlaceholder: "Quién te compra, qué busca, qué objeciones tiene",
  decisions: "Reglas y decisiones",
  decisionsHint: "Una por línea. Los agentes siempre las respetan.",
  decisionsPlaceholder: "Envío gratis a partir de 50 €\nSin descuentos superiores al 15 %\nResponder a las quejas en 24 horas",
  save: "Guardar",
  saving: "Guardando…",
  saved: "Guardado: los agentes usarán esta información a partir de ahora.",
  savedLocal: "Guardado en este dispositivo. No se pudo guardar en tu cuenta: inténtalo más tarde.",
  loading: "Cargando…",
};

const de: BrainCopy = {
  title: "Business Brain",
  subtitle: "Was jeder Agent über dein Unternehmen wissen muss. Einmal schreiben, überall gültig.",
  usedBy: "Die Agenten lesen es in jedem Chat und jeder Automatisierung, damit sie in deinem Ton schreiben und dein Angebot kennen.",
  projectNote: "Du bearbeitest den Kontext des Projekts „{project}“: Er gilt für die Chats dieses Projekts.",
  brand: "Markenname",
  brandPlaceholder: "z. B. Werkstatt Rossi",
  tone: "Tonalität",
  tonePlaceholder: "z. B. Freundlich und direkt, kein Fachjargon",
  offer: "Was du verkaufst",
  offerPlaceholder: "Wichtigste Produkte oder Leistungen, Richtpreise, was dich auszeichnet",
  target: "Typische Kunden",
  targetPlaceholder: "Wer bei dir kauft, was gesucht wird, welche Einwände es gibt",
  decisions: "Regeln und Entscheidungen",
  decisionsHint: "Eine pro Zeile. Die Agenten halten sich immer daran.",
  decisionsPlaceholder: "Kostenloser Versand ab 50 €\nKeine Rabatte über 15 %\nBeschwerden innerhalb von 24 Stunden beantworten",
  save: "Speichern",
  saving: "Wird gespeichert…",
  saved: "Gespeichert: Die Agenten nutzen diese Informationen ab sofort.",
  savedLocal: "Auf diesem Gerät gespeichert. Im Konto konnte es nicht gespeichert werden: bitte später erneut versuchen.",
  loading: "Wird geladen…",
};

const fr: BrainCopy = {
  title: "Business Brain",
  subtitle: "Ce que chaque agent doit savoir de votre activité. Écrivez-le une fois, il vaut partout.",
  usedBy: "Les agents le lisent dans chaque chat et chaque automatisation : ils écrivent avec votre ton et connaissent votre offre.",
  projectNote: "Vous modifiez le contexte du projet « {project} » : il s'applique aux chats de ce projet.",
  brand: "Nom de la marque",
  brandPlaceholder: "ex. Atelier Rossi",
  tone: "Ton",
  tonePlaceholder: "ex. Chaleureux et direct, sans jargon technique",
  offer: "Ce que vous vendez",
  offerPlaceholder: "Produits ou services principaux, prix indicatifs, ce qui vous distingue",
  target: "Clients types",
  targetPlaceholder: "Qui achète chez vous, ce qu'ils cherchent, leurs objections",
  decisions: "Règles et décisions",
  decisionsHint: "Une par ligne. Les agents les respectent toujours.",
  decisionsPlaceholder: "Livraison gratuite dès 50 €\nPas de remise au-delà de 15 %\nRépondre aux réclamations sous 24 heures",
  save: "Enregistrer",
  saving: "Enregistrement…",
  saved: "Enregistré : les agents utiliseront ces informations dès maintenant.",
  savedLocal: "Enregistré sur cet appareil. Impossible de l'enregistrer sur votre compte : réessayez plus tard.",
  loading: "Chargement…",
};

const COPY: Record<string, BrainCopy> = {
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

export function brainCopy(locale: string): BrainCopy {
  return COPY[locale] ?? en;
}
