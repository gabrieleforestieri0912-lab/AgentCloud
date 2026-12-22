/**
 * Testi della pagina unica Connessioni (app native + server MCP).
 * Lingue core complete, le altre ricadono sull'inglese.
 */

import zh from "./translations/zh/connections";
import ja from "./translations/ja/connections";
import ru from "./translations/ru/connections";
import fi from "./translations/fi/connections";
import ro from "./translations/ro/connections";
import hu from "./translations/hu/connections";
import ar from "./translations/ar/connections";
import sk from "./translations/sk/connections";
import pl from "./translations/pl/connections";
import el from "./translations/el/connections";

export type ConnectionsCopy = {
  metaTitle: string;
  title: string;
  subtitle: string;
  appsTitle: string;
  appsSubtitle: string;
  mcpTitle: string;
  mcpSubtitle: string;
  jumpApps: string;
  jumpMcp: string;
  progressNone: string;
  /** {connected} e {total} vengono sostituiti. */
  progressSome: string;
  progressAll: string;
  statusConnected: string;
  statusDisconnected: string;
  statusPending: string;
  statusError: string;
};

const it: ConnectionsCopy = {
  metaTitle: "Connessioni",
  title: "Connessioni",
  subtitle:
    "Tutte le app che i tuoi agenti possono usare, in un solo posto. I token restano sul server e non arrivano mai al browser.",
  appsTitle: "App e servizi",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack e le altre integrazioni native.",
  mcpTitle: "Server MCP",
  mcpSubtitle: "Collega app esterne tramite server MCP e scegli quali strumenti possono usare gli agenti.",
  jumpApps: "App e servizi",
  jumpMcp: "Server MCP",
  progressNone: "Inizia dalla prima: scegli un'app qui sotto e clicca Connetti. Bastano 2 minuti, senza codice.",
  progressSome: "{connected} di {total} connesse",
  progressAll: "Tutte connesse: prova gli agenti in chat.",
  statusConnected: "Connessione riuscita.",
  statusDisconnected: "App scollegata.",
  statusPending: "Approvazione ricevuta: le credenziali sono in arrivo. Aggiorna tra un momento.",
  statusError: "La connessione non è riuscita.",
};

const en: ConnectionsCopy = {
  metaTitle: "Connections",
  title: "Connections",
  subtitle:
    "Every app your agents can use, in one place. Tokens stay on the server and never reach the browser.",
  appsTitle: "Apps and services",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack and the other built-in integrations.",
  mcpTitle: "MCP servers",
  mcpSubtitle: "Connect external apps through MCP servers and choose which tools your agents may use.",
  jumpApps: "Apps and services",
  jumpMcp: "MCP servers",
  progressNone: "Start with the first one: pick an app below and click Connect. It takes 2 minutes, no code.",
  progressSome: "{connected} of {total} connected",
  progressAll: "All connected: try your agents in chat.",
  statusConnected: "Connected successfully.",
  statusDisconnected: "App disconnected.",
  statusPending: "Approval received: credentials are on their way. Refresh in a moment.",
  statusError: "The connection did not go through.",
};

const es: ConnectionsCopy = {
  metaTitle: "Conexiones",
  title: "Conexiones",
  subtitle:
    "Todas las apps que tus agentes pueden usar, en un solo lugar. Los tokens se quedan en el servidor y nunca llegan al navegador.",
  appsTitle: "Apps y servicios",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack y las demás integraciones nativas.",
  mcpTitle: "Servidores MCP",
  mcpSubtitle: "Conecta apps externas mediante servidores MCP y elige qué herramientas pueden usar los agentes.",
  jumpApps: "Apps y servicios",
  jumpMcp: "Servidores MCP",
  progressNone: "Empieza por la primera: elige una app abajo y pulsa Conectar. Son 2 minutos, sin código.",
  progressSome: "{connected} de {total} conectadas",
  progressAll: "Todas conectadas: prueba los agentes en el chat.",
  statusConnected: "Conexión realizada.",
  statusDisconnected: "App desconectada.",
  statusPending: "Aprobación recibida: las credenciales están llegando. Actualiza en un momento.",
  statusError: "La conexión no se ha completado.",
};

const de: ConnectionsCopy = {
  metaTitle: "Verbindungen",
  title: "Verbindungen",
  subtitle:
    "Alle Apps, die deine Agenten nutzen können, an einem Ort. Tokens bleiben auf dem Server und erreichen nie den Browser.",
  appsTitle: "Apps und Dienste",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack und die anderen integrierten Verbindungen.",
  mcpTitle: "MCP-Server",
  mcpSubtitle: "Verbinde externe Apps über MCP-Server und wähle, welche Werkzeuge deine Agenten nutzen dürfen.",
  jumpApps: "Apps und Dienste",
  jumpMcp: "MCP-Server",
  progressNone: "Fang mit der ersten an: Wähle unten eine App und klicke auf Verbinden. Dauert 2 Minuten, ohne Code.",
  progressSome: "{connected} von {total} verbunden",
  progressAll: "Alle verbunden: probiere die Agenten im Chat aus.",
  statusConnected: "Verbindung hergestellt.",
  statusDisconnected: "App getrennt.",
  statusPending: "Freigabe erhalten: Die Zugangsdaten sind unterwegs. Aktualisiere gleich.",
  statusError: "Die Verbindung hat nicht geklappt.",
};

const fr: ConnectionsCopy = {
  metaTitle: "Connexions",
  title: "Connexions",
  subtitle:
    "Toutes les apps que vos agents peuvent utiliser, au même endroit. Les jetons restent sur le serveur et n'atteignent jamais le navigateur.",
  appsTitle: "Apps et services",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack et les autres intégrations natives.",
  mcpTitle: "Serveurs MCP",
  mcpSubtitle: "Connectez des apps externes via des serveurs MCP et choisissez les outils que vos agents peuvent utiliser.",
  jumpApps: "Apps et services",
  jumpMcp: "Serveurs MCP",
  progressNone: "Commencez par la première : choisissez une app ci-dessous et cliquez sur Connecter. 2 minutes, sans code.",
  progressSome: "{connected} sur {total} connectées",
  progressAll: "Toutes connectées : essayez vos agents dans le chat.",
  statusConnected: "Connexion réussie.",
  statusDisconnected: "App déconnectée.",
  statusPending: "Approbation reçue : les identifiants arrivent. Actualisez dans un instant.",
  statusError: "La connexion n'a pas abouti.",
};

const COPY: Record<string, ConnectionsCopy> = {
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

export function connectionsCopy(locale: string): ConnectionsCopy {
  return COPY[locale] ?? en;
}
