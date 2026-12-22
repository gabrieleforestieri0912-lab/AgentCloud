/**
 * Chip di suggerimento della chat vuota (/chat e sotto l'input della hero):
 * etichetta corta nel bottone, frase estesa e specifica nell'input al click.
 * Mostrano le cose che la piattaforma fa per qualsiasi business online: crea
 * il sito, revisiona quello che c'è, dà idee su misura, lavora negli strumenti
 * dell'utente. Le parti tra [quadre] le completa l'utente prima di inviare.
 */

import zh from "./translations/zh/chat-chips";
import ja from "./translations/ja/chat-chips";
import ru from "./translations/ru/chat-chips";
import fi from "./translations/fi/chat-chips";
import ro from "./translations/ro/chat-chips";
import hu from "./translations/hu/chat-chips";
import ar from "./translations/ar/chat-chips";
import sk from "./translations/sk/chat-chips";
import pl from "./translations/pl/chat-chips";
import el from "./translations/el/chat-chips";
export type ChatChip = { label: string; prompt: string };

const CHAT_CHIPS: Record<string, ChatChip[]> = {
  it: [
    {
      label: "Crea il mio sito",
      prompt:
        "Creami una landing page per la mia attività: [cosa fai, a chi ti rivolgi, città o online]. Voglio una sezione servizi, prezzi indicativi e un modulo di contatto.",
    },
    {
      label: "Revisiona il mio sito",
      prompt:
        "Revisiona il mio sito [indirizzo del sito]: dimmi cosa non è chiaro per chi arriva la prima volta, cosa manca per farmi contattare e le 5 modifiche più utili da fare subito.",
    },
    {
      label: "Idee per la mia attività",
      prompt:
        "Ho [tipo di attività] e lavoro soprattutto online. Dammi 5 idee concrete per trovare nuovi clienti questo mese, con il primo passo da fare per ognuna.",
    },
    {
      label: "Rispondi ai clienti",
      prompt:
        "Aiutami a rispondere più in fretta ai clienti: prepara le risposte alle 5 domande che mi fanno più spesso su [la tua attività], con un tono cordiale e diretto.",
    },
    {
      label: "Piano marketing 30 giorni",
      prompt:
        "Crea un piano marketing di 30 giorni per [la tua attività], con canali, obiettivi settimanali e budget indicativo.",
    },
  ],
  en: [
    {
      label: "Build my website",
      prompt:
        "Build me a landing page for my business: [what you do, who it's for, city or online]. I want a services section, indicative prices and a contact form.",
    },
    {
      label: "Review my website",
      prompt:
        "Review my website [site address]: tell me what's unclear to a first-time visitor, what's missing to get people to contact me, and the 5 most useful changes to make now.",
    },
    {
      label: "Ideas for my business",
      prompt:
        "I run [type of business], mostly online. Give me 5 concrete ideas to find new customers this month, with the first step for each.",
    },
    {
      label: "Reply to customers",
      prompt:
        "Help me answer customers faster: write replies to the 5 questions I get most often about [your business], in a friendly, direct tone.",
    },
    {
      label: "30-day marketing plan",
      prompt:
        "Create a 30-day marketing plan for [your business], with channels, weekly goals and an indicative budget.",
    },
  ],
  es: [
    {
      label: "Crea mi web",
      prompt:
        "Créame una landing page para mi negocio: [qué haces, a quién te diriges, ciudad u online]. Quiero una sección de servicios, precios orientativos y un formulario de contacto.",
    },
    {
      label: "Revisa mi web",
      prompt:
        "Revisa mi web [dirección de la web]: dime qué no queda claro a quien llega por primera vez, qué falta para que me contacten y los 5 cambios más útiles que hacer ya.",
    },
    {
      label: "Ideas para mi negocio",
      prompt:
        "Tengo [tipo de negocio] y trabajo sobre todo online. Dame 5 ideas concretas para conseguir clientes nuevos este mes, con el primer paso de cada una.",
    },
    {
      label: "Responde a clientes",
      prompt:
        "Ayúdame a responder más rápido a los clientes: prepara las respuestas a las 5 preguntas que más me hacen sobre [tu negocio], con un tono cercano y directo.",
    },
    {
      label: "Plan de marketing 30 días",
      prompt:
        "Crea un plan de marketing de 30 días para [tu negocio], con canales, objetivos semanales y presupuesto orientativo.",
    },
  ],
  de: [
    {
      label: "Erstelle meine Website",
      prompt:
        "Erstelle mir eine Landingpage für mein Business: [was du machst, für wen, Stadt oder online]. Ich möchte einen Leistungsbereich, Richtpreise und ein Kontaktformular.",
    },
    {
      label: "Prüfe meine Website",
      prompt:
        "Prüfe meine Website [Adresse der Website]: Sag mir, was für Erstbesucher unklar ist, was fehlt, damit man mich kontaktiert, und die 5 nützlichsten Änderungen für jetzt.",
    },
    {
      label: "Ideen für mein Business",
      prompt:
        "Ich habe [Art des Business] und arbeite vor allem online. Gib mir 5 konkrete Ideen, um diesen Monat neue Kunden zu finden, mit dem ersten Schritt für jede.",
    },
    {
      label: "Kunden antworten",
      prompt:
        "Hilf mir, Kunden schneller zu antworten: Schreibe Antworten auf die 5 Fragen, die ich am häufigsten zu [deinem Business] bekomme, freundlich und direkt.",
    },
    {
      label: "30-Tage-Marketingplan",
      prompt:
        "Erstelle einen 30-Tage-Marketingplan für [dein Business], mit Kanälen, Wochenzielen und einem Richtwert-Budget.",
    },
  ],
  fr: [
    {
      label: "Crée mon site",
      prompt:
        "Crée-moi une landing page pour mon activité : [ce que tu fais, pour qui, ville ou en ligne]. Je veux une section services, des prix indicatifs et un formulaire de contact.",
    },
    {
      label: "Revois mon site",
      prompt:
        "Revois mon site [adresse du site] : dis-moi ce qui n'est pas clair pour un premier visiteur, ce qui manque pour qu'on me contacte et les 5 changements les plus utiles à faire maintenant.",
    },
    {
      label: "Idées pour mon activité",
      prompt:
        "J'ai [type d'activité] et je travaille surtout en ligne. Donne-moi 5 idées concrètes pour trouver de nouveaux clients ce mois-ci, avec la première étape pour chacune.",
    },
    {
      label: "Réponds aux clients",
      prompt:
        "Aide-moi à répondre plus vite aux clients : prépare les réponses aux 5 questions qu'on me pose le plus sur [ton activité], avec un ton chaleureux et direct.",
    },
    {
      label: "Plan marketing 30 jours",
      prompt:
        "Crée un plan marketing de 30 jours pour [ton activité], avec les canaux, des objectifs hebdomadaires et un budget indicatif.",
    },
  ],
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

export function chatChipsFor(locale: string): ChatChip[] {
  return CHAT_CHIPS[locale] ?? CHAT_CHIPS.en;
}
