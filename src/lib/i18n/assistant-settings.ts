/**
 * Testi della scheda "Assistente" delle impostazioni della chat.
 * Modulo a parte come ./chat-tools: lingue core complete, le altre in inglese.
 */

import type { AssistantConfirmRule, AssistantTone } from "@/lib/assistant-preferences";
import zh from "./translations/zh/assistant-settings";
import ja from "./translations/ja/assistant-settings";
import ru from "./translations/ru/assistant-settings";
import fi from "./translations/fi/assistant-settings";
import ro from "./translations/ro/assistant-settings";
import hu from "./translations/hu/assistant-settings";
import ar from "./translations/ar/assistant-settings";
import sk from "./translations/sk/assistant-settings";
import pl from "./translations/pl/assistant-settings";
import el from "./translations/el/assistant-settings";

type Option = { name: string; desc: string };

export type AssistantSettingsCopy = {
  tab: string;
  intro: string;
  defaultAgentTitle: string;
  defaultAgentHint: string;
  defaultAgentNone: string;
  toneTitle: string;
  toneHint: string;
  tones: Record<AssistantTone, Option & { sample: string }>;
  languageTitle: string;
  languageHint: string;
  languageAuto: string;
  confirmTitle: string;
  confirmHint: string;
  confirms: Record<AssistantConfirmRule, Option>;
  contextTitle: string;
  contextHint: string;
  contextEmpty: string;
  contextEdit: string;
  contextSet: string;
  saved: string;
  saveError: string;
  signInHint: string;
};

const it: AssistantSettingsCopy = {
  tab: "Assistente",
  intro: "Come lavora l'assistente in chat: con chi parti, come scrive, in che lingua e quando ti chiede il permesso.",
  defaultAgentTitle: "Agente predefinito",
  defaultAgentHint: "Le nuove chat partono con questo agente già selezionato.",
  defaultAgentNone: "Nessuno: assistente generale",
  toneTitle: "Tono delle risposte",
  toneHint: "Vale per tutte le chat e gli agenti. Il tono del tuo brand nel Business Brain resta valido per i testi rivolti ai clienti.",
  tones: {
    auto: { name: "Automatico", desc: "L'assistente sceglie in base alla richiesta.", sample: "Ecco il riepilogo degli ordini di ieri, con due cose da controllare." },
    professional: { name: "Professionale", desc: "Chiaro e ordinato, senza emoji.", sample: "Di seguito il riepilogo degli ordini di ieri. Due ordini richiedono una verifica." },
    friendly: { name: "Cordiale", desc: "Caldo e diretto, come un collega.", sample: "Ecco com'è andata ieri! Ci sono solo due ordini da guardare insieme." },
    concise: { name: "Essenziale", desc: "Prima la risposta, niente premesse.", sample: "Ieri 42 ordini, 2 da verificare (#1081, #1094)." },
    formal: { name: "Formale", desc: "Cortese, dà del Lei.", sample: "Le invio il riepilogo degli ordini di ieri. Le segnalo due ordini da verificare." },
  },
  languageTitle: "Lingua delle risposte",
  languageHint: "Indipendente dalla lingua dell'interfaccia.",
  languageAuto: "La lingua in cui scrivo",
  confirmTitle: "Conferme prima di agire",
  confirmHint: "In chat sei tu a chiedere l'azione. Qui scegli quando l'assistente si ferma e ti chiede «Procedo?».",
  confirms: {
    default: { name: "Solo per modifiche e invii delicati", desc: "Chiede conferma prima di modificare documenti esistenti, inviare campagne o scrivere nel codice." },
    external: { name: "Prima di ogni azione verso l'esterno", desc: "Anche email, ordini e prodotti del negozio, calendario, fatture e social. Creare file resta immediato." },
    always: { name: "Prima di qualsiasi azione", desc: "Si ferma anche per creare file e documenti." },
  },
  contextTitle: "Contesto aziendale",
  contextHint: "Brand, offerta e clienti: l'assistente li tiene presenti in ogni chat.",
  contextEmpty: "Non ancora compilato. Bastano due minuti e le risposte diventano specifiche per la tua attività.",
  contextEdit: "Apri Business Brain",
  contextSet: "Impostato per {brand}",
  saved: "Salvato",
  saveError: "Non salvato: controlla la connessione e riprova.",
  signInHint: "Accedi per salvare queste preferenze sul tuo account.",
};

const en: AssistantSettingsCopy = {
  tab: "Assistant",
  intro: "How the assistant works in chat: who you start with, how it writes, in which language and when it asks first.",
  defaultAgentTitle: "Default agent",
  defaultAgentHint: "New chats start with this agent already selected.",
  defaultAgentNone: "None: general assistant",
  toneTitle: "Reply tone",
  toneHint: "Applies to every chat and agent. Your brand voice in Business Brain still applies to customer-facing copy.",
  tones: {
    auto: { name: "Automatic", desc: "The assistant picks based on the request.", sample: "Here's yesterday's order summary, with two things to check." },
    professional: { name: "Professional", desc: "Clear and orderly, no emoji.", sample: "Below is yesterday's order summary. Two orders need review." },
    friendly: { name: "Friendly", desc: "Warm and direct, like a colleague.", sample: "Here's how yesterday went! Just two orders to look at together." },
    concise: { name: "Concise", desc: "Answer first, no preamble.", sample: "Yesterday: 42 orders, 2 to review (#1081, #1094)." },
    formal: { name: "Formal", desc: "Courteous and polite.", sample: "Please find yesterday's order summary. Two orders require your review." },
  },
  languageTitle: "Reply language",
  languageHint: "Independent of the interface language.",
  languageAuto: "The language I write in",
  confirmTitle: "Confirm before acting",
  confirmHint: "In chat, you ask for the action. Here you choose when the assistant stops and asks \"Go ahead?\".",
  confirms: {
    default: { name: "Only for edits and sensitive sends", desc: "Asks before changing existing documents, sending campaigns or writing code." },
    external: { name: "Before any action outside AgentCloud", desc: "Also emails, store orders and products, calendar, invoices and social posts. Creating files stays instant." },
    always: { name: "Before any action", desc: "Also stops before creating files and documents." },
  },
  contextTitle: "Business context",
  contextHint: "Brand, offer and customers: the assistant keeps them in mind in every chat.",
  contextEmpty: "Not filled in yet. Two minutes and answers become specific to your business.",
  contextEdit: "Open Business Brain",
  contextSet: "Set for {brand}",
  saved: "Saved",
  saveError: "Not saved: check your connection and try again.",
  signInHint: "Sign in to save these preferences to your account.",
};

const es: AssistantSettingsCopy = {
  tab: "Asistente",
  intro: "Cómo trabaja el asistente en el chat: con quién empiezas, cómo escribe, en qué idioma y cuándo te pide permiso.",
  defaultAgentTitle: "Agente predeterminado",
  defaultAgentHint: "Los chats nuevos empiezan con este agente ya seleccionado.",
  defaultAgentNone: "Ninguno: asistente general",
  toneTitle: "Tono de las respuestas",
  toneHint: "Vale para todos los chats y agentes. El tono de tu marca en Business Brain sigue valiendo para los textos dirigidos a clientes.",
  tones: {
    auto: { name: "Automático", desc: "El asistente elige según la petición.", sample: "Aquí tienes el resumen de los pedidos de ayer, con dos cosas por revisar." },
    professional: { name: "Profesional", desc: "Claro y ordenado, sin emojis.", sample: "A continuación, el resumen de los pedidos de ayer. Dos pedidos requieren revisión." },
    friendly: { name: "Cercano", desc: "Cálido y directo, como un compañero.", sample: "¡Así fue ayer! Solo hay dos pedidos que mirar juntos." },
    concise: { name: "Breve", desc: "Primero la respuesta, sin preámbulos.", sample: "Ayer 42 pedidos, 2 por revisar (#1081, #1094)." },
    formal: { name: "Formal", desc: "Cortés, trata de usted.", sample: "Le envío el resumen de los pedidos de ayer. Le señalo dos pedidos por revisar." },
  },
  languageTitle: "Idioma de las respuestas",
  languageHint: "Independiente del idioma de la interfaz.",
  languageAuto: "El idioma en que escribo",
  confirmTitle: "Confirmar antes de actuar",
  confirmHint: "En el chat eres tú quien pide la acción. Aquí eliges cuándo el asistente se detiene y pregunta «¿Sigo?».",
  confirms: {
    default: { name: "Solo para cambios y envíos delicados", desc: "Pregunta antes de modificar documentos existentes, enviar campañas o escribir código." },
    external: { name: "Antes de cada acción hacia fuera", desc: "También emails, pedidos y productos de la tienda, calendario, facturas y redes sociales. Crear archivos sigue siendo inmediato." },
    always: { name: "Antes de cualquier acción", desc: "También se detiene para crear archivos y documentos." },
  },
  contextTitle: "Contexto de la empresa",
  contextHint: "Marca, oferta y clientes: el asistente los tiene presentes en cada chat.",
  contextEmpty: "Aún sin completar. En dos minutos las respuestas pasan a ser específicas para tu negocio.",
  contextEdit: "Abrir Business Brain",
  contextSet: "Configurado para {brand}",
  saved: "Guardado",
  saveError: "No guardado: comprueba la conexión y vuelve a intentarlo.",
  signInHint: "Inicia sesión para guardar estas preferencias en tu cuenta.",
};

const de: AssistantSettingsCopy = {
  tab: "Assistent",
  intro: "Wie der Assistent im Chat arbeitet: mit wem du startest, wie er schreibt, in welcher Sprache und wann er vorher fragt.",
  defaultAgentTitle: "Standard-Agent",
  defaultAgentHint: "Neue Chats starten mit diesem Agenten bereits ausgewählt.",
  defaultAgentNone: "Keiner: allgemeiner Assistent",
  toneTitle: "Ton der Antworten",
  toneHint: "Gilt für alle Chats und Agenten. Deine Markenstimme im Business Brain gilt weiter für Texte an Kunden.",
  tones: {
    auto: { name: "Automatisch", desc: "Der Assistent wählt je nach Anfrage.", sample: "Hier die Übersicht der gestrigen Bestellungen, mit zwei Punkten zum Prüfen." },
    professional: { name: "Professionell", desc: "Klar und geordnet, ohne Emoji.", sample: "Anbei die Übersicht der gestrigen Bestellungen. Zwei Bestellungen sind zu prüfen." },
    friendly: { name: "Freundlich", desc: "Herzlich und direkt, wie ein Kollege.", sample: "So lief es gestern! Nur zwei Bestellungen schauen wir uns zusammen an." },
    concise: { name: "Knapp", desc: "Erst die Antwort, keine Einleitung.", sample: "Gestern 42 Bestellungen, 2 zu prüfen (#1081, #1094)." },
    formal: { name: "Förmlich", desc: "Höflich, mit Sie.", sample: "Anbei erhalten Sie die Übersicht der gestrigen Bestellungen. Zwei Bestellungen bitte ich Sie zu prüfen." },
  },
  languageTitle: "Sprache der Antworten",
  languageHint: "Unabhängig von der Sprache der Oberfläche.",
  languageAuto: "Die Sprache, in der ich schreibe",
  confirmTitle: "Bestätigen vor dem Handeln",
  confirmHint: "Im Chat forderst du die Aktion an. Hier legst du fest, wann der Assistent anhält und fragt: „Soll ich?“",
  confirms: {
    default: { name: "Nur bei Änderungen und heiklen Versänden", desc: "Fragt, bevor bestehende Dokumente geändert, Kampagnen versendet oder Code geschrieben wird." },
    external: { name: "Vor jeder Aktion nach außen", desc: "Auch E-Mails, Bestellungen und Produkte im Shop, Kalender, Rechnungen und Social Media. Dateien erstellen bleibt sofort." },
    always: { name: "Vor jeder Aktion", desc: "Hält auch beim Erstellen von Dateien und Dokumenten an." },
  },
  contextTitle: "Unternehmenskontext",
  contextHint: "Marke, Angebot und Kunden: Der Assistent berücksichtigt sie in jedem Chat.",
  contextEmpty: "Noch nicht ausgefüllt. Zwei Minuten, und die Antworten passen zu deinem Geschäft.",
  contextEdit: "Business Brain öffnen",
  contextSet: "Eingerichtet für {brand}",
  saved: "Gespeichert",
  saveError: "Nicht gespeichert: Prüfe die Verbindung und versuche es erneut.",
  signInHint: "Melde dich an, um diese Einstellungen im Konto zu speichern.",
};

const fr: AssistantSettingsCopy = {
  tab: "Assistant",
  intro: "Comment l'assistant travaille dans le chat : avec qui tu commences, comment il écrit, dans quelle langue et quand il demande d'abord.",
  defaultAgentTitle: "Agent par défaut",
  defaultAgentHint: "Les nouveaux chats démarrent avec cet agent déjà sélectionné.",
  defaultAgentNone: "Aucun : assistant général",
  toneTitle: "Ton des réponses",
  toneHint: "S'applique à tous les chats et agents. La voix de ta marque dans Business Brain reste valable pour les textes destinés aux clients.",
  tones: {
    auto: { name: "Automatique", desc: "L'assistant choisit selon la demande.", sample: "Voici le récapitulatif des commandes d'hier, avec deux points à vérifier." },
    professional: { name: "Professionnel", desc: "Clair et ordonné, sans emoji.", sample: "Ci-dessous le récapitulatif des commandes d'hier. Deux commandes sont à vérifier." },
    friendly: { name: "Chaleureux", desc: "Chaleureux et direct, comme un collègue.", sample: "Voilà comment s'est passée la journée d'hier ! Juste deux commandes à regarder ensemble." },
    concise: { name: "Concis", desc: "La réponse d'abord, sans préambule.", sample: "Hier : 42 commandes, 2 à vérifier (#1081, #1094)." },
    formal: { name: "Formel", desc: "Courtois, vouvoie.", sample: "Veuillez trouver le récapitulatif des commandes d'hier. Je vous signale deux commandes à vérifier." },
  },
  languageTitle: "Langue des réponses",
  languageHint: "Indépendante de la langue de l'interface.",
  languageAuto: "La langue dans laquelle j'écris",
  confirmTitle: "Confirmer avant d'agir",
  confirmHint: "Dans le chat, c'est toi qui demandes l'action. Ici tu choisis quand l'assistant s'arrête et demande « Je continue ? ».",
  confirms: {
    default: { name: "Seulement pour les modifications et envois sensibles", desc: "Demande avant de modifier des documents existants, d'envoyer des campagnes ou d'écrire du code." },
    external: { name: "Avant chaque action vers l'extérieur", desc: "Aussi e-mails, commandes et produits de la boutique, agenda, factures et réseaux sociaux. Créer des fichiers reste immédiat." },
    always: { name: "Avant toute action", desc: "S'arrête aussi pour créer des fichiers et des documents." },
  },
  contextTitle: "Contexte de l'entreprise",
  contextHint: "Marque, offre et clients : l'assistant les garde en tête dans chaque chat.",
  contextEmpty: "Pas encore rempli. Deux minutes suffisent pour des réponses adaptées à ton activité.",
  contextEdit: "Ouvrir Business Brain",
  contextSet: "Configuré pour {brand}",
  saved: "Enregistré",
  saveError: "Non enregistré : vérifie la connexion et réessaie.",
  signInHint: "Connecte-toi pour enregistrer ces préférences sur ton compte.",
};

const COPY: Record<string, AssistantSettingsCopy> = {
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

export function assistantSettingsCopy(locale: string): AssistantSettingsCopy {
  return COPY[locale] ?? en;
}
