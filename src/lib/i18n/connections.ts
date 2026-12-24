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
  /** {server} viene sostituito con utente@indirizzo. */
  vps: Record<
    | "title"
    | "subtitle"
    | "connectedTo"
    | "fingerprint"
    | "notice"
    | "host"
    | "port"
    | "username"
    | "authMethod"
    | "password"
    | "privateKey"
    | "connect"
    | "connecting"
    | "disconnect"
    | "errorInvalid"
    | "errorKey"
    | "errorUnreachable"
    | "errorAuth"
    | "errorRate"
    | "errorGeneric",
    string
  >;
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
  vps: {
    title: "Il tuo server (VPS)",
    subtitle: "Hai una VPS, per esempio su Aruba? Collegala e l'assistente ci lavora dalla chat. Approvi tu ogni comando prima che parta.",
    connectedTo: "Collegato a {server}",
    fingerprint: "Impronta del server",
    notice: "Le credenziali sono cifrate e non tornano mai al browser. Se puoi, usa un utente dedicato invece di root.",
    host: "Indirizzo IP o dominio",
    port: "Porta SSH",
    username: "Utente",
    authMethod: "Accesso con",
    password: "Password",
    privateKey: "Chiave SSH privata",
    connect: "Collega",
    connecting: "Collegamento in corso…",
    disconnect: "Scollega",
    errorInvalid: "Controlla indirizzo, porta, utente e password o chiave.",
    errorKey: "Chiave non valida. Incolla la chiave privata completa, senza passphrase.",
    errorUnreachable: "Il server non risponde. Controlla indirizzo e porta, e che il firewall accetti connessioni SSH.",
    errorAuth: "Il server ha rifiutato utente o credenziali.",
    errorRate: "Troppi tentativi. Riprova tra un'ora.",
    errorGeneric: "Qualcosa non ha funzionato. Riprova.",
  },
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
  vps: {
    title: "Your server (VPS)",
    subtitle: "Do you have a VPS, for example with Aruba? Connect it and the assistant works on it from the chat. You approve every command before it runs.",
    connectedTo: "Connected to {server}",
    fingerprint: "Server fingerprint",
    notice: "Credentials are encrypted and never go back to the browser. If you can, use a dedicated user instead of root.",
    host: "IP address or domain",
    port: "SSH port",
    username: "Username",
    authMethod: "Sign in with",
    password: "Password",
    privateKey: "Private SSH key",
    connect: "Connect",
    connecting: "Connecting…",
    disconnect: "Disconnect",
    errorInvalid: "Check the address, port, username and password or key.",
    errorKey: "That key is not valid. Paste the full private key, without a passphrase.",
    errorUnreachable: "The server does not answer. Check the address and port, and that the firewall accepts SSH connections.",
    errorAuth: "The server refused the username or credentials.",
    errorRate: "Too many attempts. Try again in an hour.",
    errorGeneric: "Something went wrong. Try again.",
  },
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
  vps: {
    title: "Tu servidor (VPS)",
    subtitle: "¿Tienes una VPS, por ejemplo en Aruba? Conéctala y el asistente trabajará en ella desde el chat. Tú apruebas cada comando antes de que se ejecute.",
    connectedTo: "Conectado a {server}",
    fingerprint: "Huella del servidor",
    notice: "Las credenciales se cifran y nunca vuelven al navegador. Si puedes, usa un usuario dedicado en lugar de root.",
    host: "Dirección IP o dominio",
    port: "Puerto SSH",
    username: "Usuario",
    authMethod: "Acceso con",
    password: "Contraseña",
    privateKey: "Clave SSH privada",
    connect: "Conectar",
    connecting: "Conectando…",
    disconnect: "Desconectar",
    errorInvalid: "Revisa la dirección, el puerto, el usuario y la contraseña o clave.",
    errorKey: "La clave no es válida. Pega la clave privada completa, sin frase de contraseña.",
    errorUnreachable: "El servidor no responde. Revisa la dirección y el puerto, y que el firewall acepte conexiones SSH.",
    errorAuth: "El servidor ha rechazado el usuario o las credenciales.",
    errorRate: "Demasiados intentos. Vuelve a probar en una hora.",
    errorGeneric: "Algo ha fallado. Inténtalo de nuevo.",
  },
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
  vps: {
    title: "Dein Server (VPS)",
    subtitle: "Hast du einen VPS, zum Beispiel bei Aruba? Verbinde ihn, und der Assistent arbeitet aus dem Chat darauf. Du gibst jeden Befehl frei, bevor er läuft.",
    connectedTo: "Verbunden mit {server}",
    fingerprint: "Fingerabdruck des Servers",
    notice: "Die Zugangsdaten werden verschlüsselt und gehen nie zurück an den Browser. Nutze wenn möglich einen eigenen Benutzer statt root.",
    host: "IP-Adresse oder Domain",
    port: "SSH-Port",
    username: "Benutzername",
    authMethod: "Anmelden mit",
    password: "Passwort",
    privateKey: "Privater SSH-Schlüssel",
    connect: "Verbinden",
    connecting: "Verbindung wird hergestellt…",
    disconnect: "Trennen",
    errorInvalid: "Prüfe Adresse, Port, Benutzername und Passwort oder Schlüssel.",
    errorKey: "Der Schlüssel ist ungültig. Füge den vollständigen privaten Schlüssel ohne Passphrase ein.",
    errorUnreachable: "Der Server antwortet nicht. Prüfe Adresse und Port und ob die Firewall SSH-Verbindungen zulässt.",
    errorAuth: "Der Server hat Benutzername oder Zugangsdaten abgelehnt.",
    errorRate: "Zu viele Versuche. Versuche es in einer Stunde erneut.",
    errorGeneric: "Etwas ist schiefgelaufen. Versuche es erneut.",
  },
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
  vps: {
    title: "Votre serveur (VPS)",
    subtitle: "Vous avez un VPS, par exemple chez Aruba ? Connectez-le et l'assistant y travaille depuis le chat. Vous approuvez chaque commande avant son exécution.",
    connectedTo: "Connecté à {server}",
    fingerprint: "Empreinte du serveur",
    notice: "Les identifiants sont chiffrés et ne reviennent jamais au navigateur. Si possible, utilisez un utilisateur dédié plutôt que root.",
    host: "Adresse IP ou domaine",
    port: "Port SSH",
    username: "Nom d'utilisateur",
    authMethod: "Se connecter avec",
    password: "Mot de passe",
    privateKey: "Clé SSH privée",
    connect: "Connecter",
    connecting: "Connexion en cours…",
    disconnect: "Déconnecter",
    errorInvalid: "Vérifiez l'adresse, le port, le nom d'utilisateur et le mot de passe ou la clé.",
    errorKey: "Cette clé n'est pas valide. Collez la clé privée complète, sans phrase secrète.",
    errorUnreachable: "Le serveur ne répond pas. Vérifiez l'adresse et le port, et que le pare-feu accepte les connexions SSH.",
    errorAuth: "Le serveur a refusé le nom d'utilisateur ou les identifiants.",
    errorRate: "Trop de tentatives. Réessayez dans une heure.",
    errorGeneric: "Une erreur s'est produite. Réessayez.",
  },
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
