/**
 * Testi della pagina Costi e consumi. Lingue core complete, le altre in inglese.
 */

import zh from "./translations/zh/costs";
import ja from "./translations/ja/costs";
import ru from "./translations/ru/costs";
import fi from "./translations/fi/costs";
import ro from "./translations/ro/costs";
import hu from "./translations/hu/costs";
import ar from "./translations/ar/costs";
import sk from "./translations/sk/costs";
import pl from "./translations/pl/costs";
import el from "./translations/el/costs";

export type CostsCopy = {
  title: string;
  subtitle: string;
  planTitle: string;
  noPlan: string;
  tokensOf: string;
  renews: string;
  manage: string;
  byAgentTitle: string;
  byAgentHint: string;
  agent: string;
  runs: string;
  tokens: string;
  credits: string;
  generalAssistant: string;
  recentTitle: string;
  date: string;
  trigger: string;
  triggers: Record<string, string>;
  status: string;
  none: string;
  limitsHint: string;
  open: string;
  summaryTitle: string;
  summaryHint: string;
  messages: string;
  avgTime: string;
  avgTokens: string;
  workTime: string;
  duration: string;
  background: string;
};

const it: CostsCopy = {
  title: "Costi e consumi",
  subtitle: "Quanto stanno usando i tuoi agenti questo mese e quanto resta del piano.",
  planTitle: "Budget del piano",
  noPlan: "Nessun piano attivo: stai usando la quota gratuita.",
  tokensOf: "{used} di {limit} token",
  renews: "Si rinnova il {date}",
  manage: "Gestisci abbonamento",
  byAgentTitle: "Consumo per agente",
  byAgentHint: "Mese in corso. I crediti riguardano le esecuzioni automatiche (1 credito = 1.000 token).",
  agent: "Agente",
  runs: "Esecuzioni",
  tokens: "Token",
  credits: "Crediti",
  generalAssistant: "Assistente generale",
  recentTitle: "Ultime esecuzioni",
  date: "Data",
  trigger: "Origine",
  triggers: { chat: "Chat", manual: "Chat o manuale", schedule: "Automazione", delegation: "Delega" },
  status: "Stato",
  none: "Nessuna esecuzione questo mese.",
  limitsHint: "Per limitare la spesa di un agente imposta il budget per esecuzione nelle sue impostazioni.",
  open: "Apri",
  summaryTitle: "Tempi e token",
  summaryHint: "Mese in corso. I tempi si misurano dalle nuove risposte in poi: quelle precedenti contano solo per i token.",
  messages: "Messaggi in chat",
  avgTime: "Tempo medio",
  avgTokens: "Token medi per messaggio",
  workTime: "Tempo di lavoro",
  duration: "Durata",
  background: "Agenti in background",
};

const en: CostsCopy = {
  title: "Costs and usage",
  subtitle: "How much your agents are using this month and what's left of your plan.",
  planTitle: "Plan budget",
  noPlan: "No active plan: you're on the free allowance.",
  tokensOf: "{used} of {limit} tokens",
  renews: "Renews on {date}",
  manage: "Manage subscription",
  byAgentTitle: "Usage by agent",
  byAgentHint: "Current month. Credits apply to automatic runs (1 credit = 1,000 tokens).",
  agent: "Agent",
  runs: "Runs",
  tokens: "Tokens",
  credits: "Credits",
  generalAssistant: "General assistant",
  recentTitle: "Latest runs",
  date: "Date",
  trigger: "Source",
  triggers: { chat: "Chat", manual: "Chat or manual", schedule: "Automation", delegation: "Hand-off" },
  status: "Status",
  none: "No runs this month.",
  limitsHint: "To cap an agent's spending, set its budget per run in the agent's settings.",
  open: "Open",
  summaryTitle: "Time and tokens",
  summaryHint: "Current month. Time is measured from new replies onward: earlier ones only count toward tokens.",
  messages: "Chat messages",
  avgTime: "Average time",
  avgTokens: "Average tokens per message",
  workTime: "Working time",
  duration: "Duration",
  background: "Background agents",
};

const es: CostsCopy = {
  title: "Costes y consumo",
  subtitle: "Cuánto usan tus agentes este mes y cuánto queda de tu plan.",
  planTitle: "Presupuesto del plan",
  noPlan: "Sin plan activo: estás usando la cuota gratuita.",
  tokensOf: "{used} de {limit} tokens",
  renews: "Se renueva el {date}",
  manage: "Gestionar suscripción",
  byAgentTitle: "Consumo por agente",
  byAgentHint: "Mes en curso. Los créditos se aplican a las ejecuciones automáticas (1 crédito = 1.000 tokens).",
  agent: "Agente",
  runs: "Ejecuciones",
  tokens: "Tokens",
  credits: "Créditos",
  generalAssistant: "Asistente general",
  recentTitle: "Últimas ejecuciones",
  date: "Fecha",
  trigger: "Origen",
  triggers: { chat: "Chat", manual: "Chat o manual", schedule: "Automatización", delegation: "Delegación" },
  status: "Estado",
  none: "Ninguna ejecución este mes.",
  limitsHint: "Para limitar el gasto de un agente, fija su presupuesto por ejecución en sus ajustes.",
  open: "Abrir",
  summaryTitle: "Tiempo y tokens",
  summaryHint: "Mes en curso. El tiempo se mide a partir de las respuestas nuevas: las anteriores solo cuentan para los tokens.",
  messages: "Mensajes en el chat",
  avgTime: "Tiempo medio",
  avgTokens: "Tokens medios por mensaje",
  workTime: "Tiempo de trabajo",
  duration: "Duración",
  background: "Agentes en segundo plano",
};

const de: CostsCopy = {
  title: "Kosten und Verbrauch",
  subtitle: "Wie viel deine Agenten diesen Monat nutzen und was von deinem Plan übrig ist.",
  planTitle: "Planbudget",
  noPlan: "Kein aktiver Plan: Du nutzt das kostenlose Kontingent.",
  tokensOf: "{used} von {limit} Token",
  renews: "Verlängert sich am {date}",
  manage: "Abo verwalten",
  byAgentTitle: "Verbrauch pro Agent",
  byAgentHint: "Laufender Monat. Credits gelten für automatische Ausführungen (1 Credit = 1.000 Token).",
  agent: "Agent",
  runs: "Ausführungen",
  tokens: "Token",
  credits: "Credits",
  generalAssistant: "Allgemeiner Assistent",
  recentTitle: "Letzte Ausführungen",
  date: "Datum",
  trigger: "Quelle",
  triggers: { chat: "Chat", manual: "Chat oder manuell", schedule: "Automatisierung", delegation: "Übergabe" },
  status: "Status",
  none: "Diesen Monat keine Ausführungen.",
  limitsHint: "Um die Ausgaben eines Agenten zu begrenzen, lege in seinen Einstellungen das Budget pro Ausführung fest.",
  open: "Öffnen",
  summaryTitle: "Zeit und Token",
  summaryHint: "Laufender Monat. Die Zeit wird ab neuen Antworten gemessen: frühere zählen nur bei den Token.",
  messages: "Chat-Nachrichten",
  avgTime: "Durchschnittliche Zeit",
  avgTokens: "Durchschnittliche Token pro Nachricht",
  workTime: "Arbeitszeit",
  duration: "Dauer",
  background: "Agenten im Hintergrund",
};

const fr: CostsCopy = {
  title: "Coûts et consommation",
  subtitle: "Ce que vos agents utilisent ce mois-ci et ce qu'il reste de votre forfait.",
  planTitle: "Budget du forfait",
  noPlan: "Aucun forfait actif : vous utilisez le quota gratuit.",
  tokensOf: "{used} sur {limit} tokens",
  renews: "Renouvellement le {date}",
  manage: "Gérer l'abonnement",
  byAgentTitle: "Consommation par agent",
  byAgentHint: "Mois en cours. Les crédits concernent les exécutions automatiques (1 crédit = 1 000 tokens).",
  agent: "Agent",
  runs: "Exécutions",
  tokens: "Tokens",
  credits: "Crédits",
  generalAssistant: "Assistant général",
  recentTitle: "Dernières exécutions",
  date: "Date",
  trigger: "Origine",
  triggers: { chat: "Chat", manual: "Chat ou manuel", schedule: "Automatisation", delegation: "Délégation" },
  status: "Statut",
  none: "Aucune exécution ce mois-ci.",
  limitsHint: "Pour plafonner les dépenses d'un agent, fixez son budget par exécution dans ses réglages.",
  open: "Ouvrir",
  summaryTitle: "Temps et tokens",
  summaryHint: "Mois en cours. Le temps est mesuré à partir des nouvelles réponses : les précédentes ne comptent que pour les tokens.",
  messages: "Messages du chat",
  avgTime: "Temps moyen",
  avgTokens: "Tokens moyens par message",
  workTime: "Temps de travail",
  duration: "Durée",
  background: "Agents en arrière-plan",
};

const COPY: Record<string, CostsCopy> = {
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

export function costsCopy(locale: string): CostsCopy {
  return COPY[locale] ?? en;
}
