/**
 * Contenuti i18n delle pagine dedicate a ogni client (`/cli`, `/extension`,
 * `/desktop`).
 *
 * Perché un modulo separato da `dictionaries.ts`: sono pagine di marketing
 * ricche di testo, servite solo da server component. Tenerle qui evita di
 * gonfiare il dizionario client (`dictionaries.ts` finisce nel bundle) e
 * segue la convenzione già usata da `legal.ts` e `agentDetail.ts`.
 *
 * Non esiste una pagina "generale" con le informazioni di tutti i client:
 * ogni client ha la sua pagina e `/apps` è solo l'indice che porta alle
 * pagine dedicate.
 *
 * La pagina mobile ha già la sua sezione (`dict.mobile`) perché è nata prima.
 *
 * Onestà di stato: la CLI è IN ARRIVO su npm (`agentcloud-cli` non è ancora
 * pubblica) e la pagina la presenta come "prossimamente"; estensione, desktop
 * e mobile sono annunciate ma non ancora scaricabili: il testo lo dice senza
 * suggerire installazioni finte.
 */

import type { Locale } from "./constants";
import { fillLocales } from "./fallback";
import zh from "./translations/zh/app-clients";
import ja from "./translations/ja/app-clients";
import ru from "./translations/ru/app-clients";
import fi from "./translations/fi/app-clients";
import ro from "./translations/ro/app-clients";
import hu from "./translations/hu/app-clients";
import ar from "./translations/ar/app-clients";
import sk from "./translations/sk/app-clients";
import pl from "./translations/pl/app-clients";
import el from "./translations/el/app-clients";

/** I client con una pagina dedicata propria (mobile vive in `dict.mobile`). */
export type DocumentedClientSlug = "cli" | "extension" | "desktop";

export type InstallStep = {
  /** Cosa fa il passo, in linguaggio naturale. */
  label: string;
  /** Comando o pacchetto da digitare/scaricare, se il passo ne ha uno. */
  code?: string;
};

/**
 * Sito o app: una riga per argomento, con cosa succede da una parte e
 * dall'altra. Solo capacità che esistono davvero nel client (vedi
 * `desktop/README.md`): niente funzioni promesse e non costruite.
 */
export type ClientComparison = {
  title: string;
  subtitle: string;
  webLabel: string;
  clientLabel: string;
  rows: { topic: string; web: string; client: string }[];
  note: string;
};

/** Chiave di un file scaricabile: `mac-arm64`, `win-x64`, `linux-AppImage`… */
export type DownloadKey = "mac-arm64" | "mac-x64" | "mac-universal" | "win-x64" | "linux-AppImage" | "linux-deb";

export type ClientReleaseCopy = {
  statusLabel: string;
  /** {version} = versione pubblicata. */
  statusNote: string;
  /** Solo se la release contiene macOS o Windows (pubblicati solo se firmati). */
  signedNote: string;
  downloadTitle: string;
  downloadNote: string;
  labels: Record<DownloadKey, string>;
  /** Windows non firmato: come superare l'avviso di SmartScreen. */
  unsignedWinTitle: string;
  unsignedWinText: string;
  allFiles: string;
  ctaLabel: string;
};

export type ClientPageContent = {
  metaTitle: string;
  metaDescription: string;
  badge: string;
  titleA: string;
  titleB: string;
  subtitle: string;
  /** true = installabile oggi (la pagina non nasconde il pulsante). */
  available: boolean;
  statusLabel: string;
  statusNote: string;
  /** Etichetta del link di ritorno all'indice "App ed estensioni". */
  backLabel: string;
  installTitle: string;
  installNote: string;
  installSteps: InstallStep[];
  /** Confronto sito / client (solo desktop): perché scaricarlo. */
  comparison?: ClientComparison;
  /** Testi quando una release è pubblicata (solo desktop, vedi lib/desktop-release.ts). */
  release?: ClientReleaseCopy;
  featuresTitle: string;
  features: { title: string; text: string }[];
  ctaTitle: string;
  ctaText: string;
  ctaLabel: string;
};

// ─── Italiano ────────────────────────────────────────────────────────────────


const cliIt: ClientPageContent = {
  metaTitle: "CLI AgentCloud: in arrivo",
  metaDescription:
    "La CLI di AgentCloud sta arrivando: agenti in script, cron e pipeline CI/CD, login dal browser e sessioni riprendibili. Scopri come funzionerà.",
  badge: "Terminale",
  titleA: "Agenti AI",
  titleB: "nel tuo terminale",
  subtitle:
    "Un solo binario per tutti i tuoi agenti: chatti in una TUI a schermo intero, lanci task dagli script e riprendi la sessione di ieri.",
  available: false,
  statusLabel: "In arrivo",
  statusNote:
    "Non è ancora pubblicata su npm: sta arrivando. Qui trovi come funzionerà, senza scaricare nulla a mano.",
  backLabel: "App ed estensioni",
  installTitle: "Come si installerà",
  installNote:
    "Con npm o con lo script: installeranno lo stesso comando agentcloud, con login dal browser e sessioni riprendibili.",
  installSteps: [
    { label: "Installa con npm o con lo script" },
    { label: "Accedi dal browser, senza digitare password" },
    { label: "Apri la chat e scegli l'agente" },
  ],
  featuresTitle: "Cosa saprà fare",
  features: [
    {
      title: "Risposte in streaming",
      text: "La conversazione arriva in diretta, con markdown e diff dei file che l'agente modifica.",
    },
    {
      title: "TUI a schermo intero",
      text: "Chat con barra laterale, storico delle sessioni e menu comandi: comoda come un editor.",
    },
    {
      title: "Sessioni riprendibili",
      text: "Il flag --resume <id> riprende una conversazione esattamente dove l'avevi lasciata.",
    },
    {
      title: "Pensata per la CI",
      text: "Senza terminale interattivo i colori si spengono da soli e i token API act_ autenticano senza browser.",
    },
  ],
  ctaTitle: "Vuoi sapere quando esce?",
  ctaText:
    "Nel frattempo puoi usare gli stessi agenti dal sito: stesso account, stesse integrazioni.",
  ctaLabel: "Scrivici",
};

const extensionIt: ClientPageContent = {
  metaTitle: "Estensione browser AgentCloud: in arrivo",
  metaDescription:
    "L'estensione browser di AgentCloud è in arrivo sul Chrome Web Store: un pannello laterale che lavora sulla scheda attiva con gli stessi agenti.",
  badge: "Browser",
  titleA: "Il copilota",
  titleB: "in ogni scheda",
  subtitle:
    "Un pannello laterale che vede la pagina che stai guardando e usa gli stessi agenti: riassume, estrae dati e risponde partendo dal contesto che hai davanti.",
  available: false,
  statusLabel: "In arrivo",
  statusNote:
    "Non è ancora pubblicata: sta arrivando sul Chrome Web Store. Qui trovi come funzionerà, senza scaricare nulla a mano.",
  backLabel: "App ed estensioni",
  installTitle: "Come si installerà",
  installNote:
    "Solo dallo store ufficiale, con aggiornamenti automatici: nessun pacchetto da caricare in modalità sviluppatore.",
  installSteps: [
    { label: "Installa dal Chrome Web Store" },
    { label: "Apri il pannello laterale sulla scheda che ti interessa" },
    { label: "Accedi con lo stesso account del sito" },
  ],
  featuresTitle: "Cosa saprà fare",
  features: [
    {
      title: "Legge la scheda attiva",
      text: "Parte dal testo, dalla tabella o dal modulo che hai davanti, senza copiare e incollare.",
    },
    {
      title: "Pannello laterale",
      text: "Vive accanto alla pagina, così non perdi di vista quello che stai leggendo.",
    },
    {
      title: "Stessa sessione del sito",
      text: "Usa l'account con cui hai fatto l'accesso: nessun token da incollare.",
    },
    {
      title: "Browser Chromium",
      text: "Pensata per Chrome, Edge, Brave e Opera. Stessi agenti e stesse integrazioni della piattaforma.",
    },
  ],
  ctaTitle: "Vuoi sapere quando esce?",
  ctaText:
    "Intanto puoi usare gli stessi agenti dal sito o dalla CLI: sono gli stessi account e le stesse integrazioni.",
  ctaLabel: "Scrivici",
};

const desktopIt: ClientPageContent = {
  metaTitle: "App desktop AgentCloud: perché scaricarla",
  metaDescription:
    "Con l'app desktop di AgentCloud l'agente lavora anche sul tuo computer: cartelle e terminale del PC, un browser tutto suo, server MCP locali e chiavi cifrate. In arrivo su macOS, Windows e Linux.",
  badge: "Desktop",
  titleA: "Il tuo team AI",
  titleB: "dentro il tuo computer",
  subtitle:
    "Sul sito l'agente lavora nel cloud con i file che gli carichi. Con l'app desktop lavora anche sul tuo computer: apre le tue cartelle, usa il tuo terminale e naviga per te, chiedendoti il permesso.",
  available: false,
  statusLabel: "In arrivo",
  statusNote:
    "Il download comparirà qui appena pubblicato. Intanto tutto il resto lo usi già dal sito, con lo stesso account.",
  backLabel: "App ed estensioni",
  release: {
    statusLabel: "Disponibile",
    statusNote: "Versione {version}.",
    signedNote: "Su macOS e Windows è firmata: il sistema la riconosce come app sicura.",
    downloadTitle: "Scarica l'app",
    downloadNote: "Scegli il file per il tuo sistema, installalo e accedi con il tuo account AgentCloud.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 e successivi)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 e 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu e Debian)",
    },
    unsignedWinTitle: "Se Windows mostra «Windows ha protetto il PC»",
    unsignedWinText:
      "L'app non è ancora firmata con un certificato, quindi Windows avvisa al primo avvio. Clicca «Ulteriori informazioni» e poi «Esegui comunque»: succede solo la prima volta.",
    allFiles: "Tutte le versioni su GitHub",
    ctaLabel: "Crea un account",
  },  comparison: {
    title: "Sito o app desktop: cosa cambia",
    subtitle: "Stesso account, stessi agenti e stessa cronologia. Cambia dove l'agente può lavorare.",
    webLabel: "Sul sito",
    clientLabel: "Nell'app desktop",
    rows: [
      {
        topic: "File e computer",
        web: "Carichi i file a mano nella chat. Con un piano, i comandi girano in una macchina Linux nel cloud.",
        client: "Colleghi una cartella del tuo computer: l'agente legge, cerca e modifica i file, e ogni modifica aspetta il tuo ok. Il terminale è quello del tuo PC.",
      },
      {
        topic: "Come lavora l'agente",
        web: "Chat, file e siti generati, progetti e automazioni programmate.",
        client: "In più lavora sul tuo computer con tre livelli di autonomia: ti chiede tutto, modifica da solo i file o fa tutto in automatico. Nelle cartelle con git usa una copia separata che tu applichi o scarti.",
      },
      {
        topic: "Strumenti collegati",
        web: "Connettori online come Gmail, Shopify e Notion, più competenze e plugin.",
        client: "In più i server MCP che girano sul tuo PC e le tue chiavi API, cifrate nel portachiavi del sistema e mai mostrate all'AI.",
      },
      {
        topic: "Navigazione sul web",
        web: "L'agente cerca e legge le pagine dal server, ma non apre siti al posto tuo.",
        client: "Un browser integrato, separato dal tuo: l'agente apre siti e compila pagine, e chiede il permesso per siti nuovi, banche e azioni importanti.",
      },
      {
        topic: "Quando conviene il sito",
        web: "Nessuna installazione, da qualsiasi computer, e link alle chat da condividere. Le automazioni programmate girano nel cloud anche a PC spento.",
        client: "Una finestra tutta per l'agente e l'accesso che resta attivo. Il lavoro sul computer si ferma quando chiudi l'app.",
      },
    ],
    note: "Non devi scegliere: sito e app funzionano insieme, con lo stesso account.",
  },
  installTitle: "Come si installerà",
  installNote: "Con un download ufficiale da questa pagina.",
  installSteps: [
    { label: "Scarica il pacchetto per il tuo sistema", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Accedi con lo stesso account e ritrovi i tuoi agenti" },
  ],
  featuresTitle: "Cosa fa l'app",
  features: [
    {
      title: "Le cartelle del tuo computer",
      text: "L'agente lavora sui tuoi file senza che tu li carichi. File riservati come .env e chiavi private restano fuori.",
    },
    {
      title: "Il terminale del tuo PC",
      text: "Fino a 8 terminali veri, che usate tu e l'agente insieme.",
    },
    {
      title: "Permessi chiari",
      text: "Approvi ogni azione importante, oppure decidi tu cosa l'agente può fare da solo e cosa mai.",
    },
    {
      title: "Stessa piattaforma",
      text: "Stessi agenti, stesse integrazioni e stessa cronologia che vedi dal sito.",
    },
  ],
  ctaTitle: "Vuoi essere tra i primi?",
  ctaText:
    "Intanto puoi lavorare con gli stessi agenti dal sito, con lo stesso account.",
  ctaLabel: "Scrivici",
};

// ─── English ─────────────────────────────────────────────────────────────────


const cliEn: ClientPageContent = {
  metaTitle: "AgentCloud CLI: coming soon",
  metaDescription:
    "The AgentCloud CLI is coming: agents in scripts, cron and CI/CD pipelines, browser login and resumable sessions. See how it will work.",
  badge: "Terminal",
  titleA: "AI agents",
  titleB: "in your terminal",
  subtitle:
    "One binary for all your agents: chat in a full-screen TUI, run tasks from scripts and resume yesterday's session.",
  available: false,
  statusLabel: "Coming soon",
  statusNote:
    "It is not published on npm yet: it is heading there. Here is how it will work, with nothing to download today.",
  backLabel: "Apps & extensions",
  installTitle: "How it will install",
  installNote:
    "With npm or the script: both will install the same agentcloud command, with browser login and resumable sessions.",
  installSteps: [
    { label: "Install with npm or the script" },
    { label: "Sign in from the browser, no password to type" },
    { label: "Open the chat and pick an agent" },
  ],
  featuresTitle: "What it will do",
  features: [
    {
      title: "Streamed answers",
      text: "The conversation arrives live, with markdown and a diff of every file the agent changes.",
    },
    {
      title: "Full-screen TUI",
      text: "Chat with a sidebar, session history and a command menu: as comfortable as an editor.",
    },
    {
      title: "Resumable sessions",
      text: "The --resume <id> flag picks a conversation up exactly where you left it.",
    },
    {
      title: "Built for CI",
      text: "Outside an interactive terminal colours turn off by themselves and act_ API tokens authenticate without a browser.",
    },
  ],
  ctaTitle: "Want to know when it ships?",
  ctaText:
    "In the meantime you can use the same agents from the website: same account, same integrations.",
  ctaLabel: "Get in touch",
};

const extensionEn: ClientPageContent = {
  metaTitle: "AgentCloud browser extension: coming soon",
  metaDescription:
    "The AgentCloud browser extension is coming to the Chrome Web Store: a side panel that works on the active tab with the same agents.",
  badge: "Browser",
  titleA: "A copilot",
  titleB: "in every tab",
  subtitle:
    "A side panel that sees the page you are looking at and uses the same agents: it summarises, extracts data and answers from the context you have in front of you.",
  available: false,
  statusLabel: "Coming soon",
  statusNote:
    "It is not published yet: it is heading to the Chrome Web Store. Here is how it will work, with no manual package to load.",
  backLabel: "Apps & extensions",
  installTitle: "How it will install",
  installNote:
    "From the official store only, with automatic updates: no package to load in developer mode.",
  installSteps: [
    { label: "Install from the Chrome Web Store" },
    { label: "Open the side panel on the tab you are working on" },
    { label: "Sign in with the same account you use on the website" },
  ],
  featuresTitle: "What it will do",
  features: [
    {
      title: "Reads the active tab",
      text: "It starts from the text, table or form in front of you, with no copy and paste.",
    },
    {
      title: "Side panel",
      text: "It lives next to the page, so you never lose sight of what you are reading.",
    },
    {
      title: "Same session as the website",
      text: "It uses the account you signed in with: no token to paste.",
    },
    {
      title: "Chromium browsers",
      text: "Built for Chrome, Edge, Brave and Opera. Same agents and integrations as the platform.",
    },
  ],
  ctaTitle: "Want to know when it ships?",
  ctaText:
    "In the meantime you can use the same agents from the website or the CLI: same accounts, same integrations.",
  ctaLabel: "Get in touch",
};

const desktopEn: ClientPageContent = {
  metaTitle: "AgentCloud desktop app: why download it",
  metaDescription:
    "With the AgentCloud desktop app the agent also works on your computer: your folders and terminal, a browser of its own, local MCP servers and encrypted keys. Coming to macOS, Windows and Linux.",
  badge: "Desktop",
  titleA: "Your AI team",
  titleB: "inside your computer",
  subtitle:
    "On the website the agent works in the cloud with the files you upload. With the desktop app it also works on your computer: it opens your folders, uses your terminal and browses for you, asking your permission.",
  available: false,
  statusLabel: "Coming soon",
  statusNote:
    "The download will appear here as soon as it's published. Meanwhile you can already use everything else on the website, with the same account.",
  backLabel: "Apps & extensions",
  release: {
    statusLabel: "Available",
    statusNote: "Version {version}.",
    signedNote: "On macOS and Windows it's signed, so your system recognises it as a safe app.",
    downloadTitle: "Download the app",
    downloadNote: "Pick the file for your system, install it and sign in with your AgentCloud account.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 and later)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 and 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu and Debian)",
    },
    unsignedWinTitle: "If Windows shows \"Windows protected your PC\"",
    unsignedWinText:
      "The app isn't signed with a certificate yet, so Windows warns you the first time. Click \"More info\", then \"Run anyway\": it only happens once.",
    allFiles: "All versions on GitHub",
    ctaLabel: "Create an account",
  },  comparison: {
    title: "Website or desktop app: what changes",
    subtitle: "Same account, same agents and same history. What changes is where the agent can work.",
    webLabel: "On the website",
    clientLabel: "In the desktop app",
    rows: [
      {
        topic: "Files and computer",
        web: "You upload files to the chat by hand. With a plan, commands run on a Linux machine in the cloud.",
        client: "You connect a folder on your computer: the agent reads, searches and edits the files, and every change waits for your OK. The terminal is your PC's own.",
      },
      {
        topic: "How the agent works",
        web: "Chat, generated files and websites, projects and scheduled automations.",
        client: "It also works on your computer with three levels of autonomy: it asks about everything, edits files on its own, or does everything automatically. In git folders it uses a separate copy you apply or discard.",
      },
      {
        topic: "Connected tools",
        web: "Online connectors like Gmail, Shopify and Notion, plus skills and plugins.",
        client: "Also MCP servers running on your PC and your API keys, encrypted in the system keychain and never shown to the AI.",
      },
      {
        topic: "Browsing the web",
        web: "The agent searches and reads pages from the server, but doesn't open websites for you.",
        client: "A built-in browser, separate from yours: the agent opens websites and fills in pages, and asks permission for new sites, banks and important actions.",
      },
      {
        topic: "When the website is better",
        web: "Nothing to install, from any computer, and chat links to share. Scheduled automations run in the cloud even with your PC off.",
        client: "A window just for the agent and a session that stays signed in. Work on your computer stops when you close the app.",
      },
    ],
    note: "You don't have to choose: the website and the app work together, with the same account.",
  },
  installTitle: "How it will install",
  installNote: "With an official download from this page.",
  installSteps: [
    { label: "Download the package for your system", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Sign in with the same account and find your agents" },
  ],
  featuresTitle: "What the app does",
  features: [
    {
      title: "Your computer's folders",
      text: "The agent works on your files without you uploading them. Sensitive files like .env and private keys stay off limits.",
    },
    {
      title: "Your PC's terminal",
      text: "Up to 8 real terminals that you and the agent use together.",
    },
    {
      title: "Clear permissions",
      text: "Approve every important action, or decide yourself what the agent may do on its own and what never.",
    },
    {
      title: "Same platform",
      text: "Same agents, same integrations and same history you see on the website.",
    },
  ],
  ctaTitle: "Want to be among the first?",
  ctaText:
    "Meanwhile you can work with the same agents on the website, with the same account.",
  ctaLabel: "Contact us",
};

// ─── Español ─────────────────────────────────────────────────────────────────


const cliEs: ClientPageContent = {
  metaTitle: "CLI de AgentCloud: muy pronto",
  metaDescription:
    "La CLI de AgentCloud está en camino: agentes en scripts, cron y CI/CD, acceso desde el navegador y sesiones recuperables. Descubre cómo funcionará.",
  badge: "Terminal",
  titleA: "Agentes de IA",
  titleB: "en tu terminal",
  subtitle:
    "Un solo binario para todos tus agentes: chatea en una TUI a pantalla completa, lanza tareas desde scripts y retoma la sesión de ayer.",
  available: false,
  statusLabel: "Muy pronto",
  statusNote:
    "Todavía no está publicada en npm: está en camino. Aquí tienes cómo funcionará, sin descargar nada a mano.",
  backLabel: "Apps y extensiones",
  installTitle: "Cómo se instalará",
  installNote:
    "Con npm o con el script: ambos instalarán el mismo comando agentcloud, con acceso desde el navegador y sesiones recuperables.",
  installSteps: [
    { label: "Instala con npm o con el script" },
    { label: "Inicia sesión desde el navegador, sin escribir contraseña" },
    { label: "Abre el chat y elige el agente" },
  ],
  featuresTitle: "Qué podrá hacer",
  features: [
    {
      title: "Respuestas en streaming",
      text: "La conversación llega en directo, con markdown y el diff de cada archivo que el agente modifica.",
    },
    {
      title: "TUI a pantalla completa",
      text: "Chat con barra lateral, historial de sesiones y menú de comandos: cómodo como un editor.",
    },
    {
      title: "Sesiones recuperables",
      text: "El flag --resume <id> retoma una conversación justo donde la dejaste.",
    },
    {
      title: "Pensada para CI",
      text: "Fuera de una terminal interactiva los colores se apagan solos y los tokens act_ autentican sin navegador.",
    },
  ],
  ctaTitle: "¿Quieres saber cuándo saldrá?",
  ctaText:
    "Mientras tanto puedes usar los mismos agentes desde la web: la misma cuenta, las mismas integraciones.",
  ctaLabel: "Escríbenos",
};

const extensionEs: ClientPageContent = {
  metaTitle: "Extensión de navegador de AgentCloud: muy pronto",
  metaDescription:
    "La extensión de navegador de AgentCloud llega a Chrome Web Store: un panel lateral que trabaja en la pestaña activa con los mismos agentes.",
  badge: "Navegador",
  titleA: "El copiloto",
  titleB: "en cada pestaña",
  subtitle:
    "Un panel lateral que ve la página que estás mirando y usa los mismos agentes: resume, extrae datos y responde a partir del contexto que tienes delante.",
  available: false,
  statusLabel: "Muy pronto",
  statusNote:
    "Todavía no está publicada: llegará a Chrome Web Store. Aquí tienes cómo funcionará, sin cargar paquetes a mano.",
  backLabel: "Apps y extensiones",
  installTitle: "Cómo se instalará",
  installNote:
    "Solo desde la tienda oficial y con actualizaciones automáticas: ningún paquete que cargar en modo desarrollador.",
  installSteps: [
    { label: "Instálala desde Chrome Web Store" },
    { label: "Abre el panel lateral en la pestaña que te interesa" },
    { label: "Inicia sesión con la misma cuenta de la web" },
  ],
  featuresTitle: "Qué sabrá hacer",
  features: [
    {
      title: "Lee la pestaña activa",
      text: "Parte del texto, la tabla o el formulario que tienes delante, sin copiar y pegar.",
    },
    {
      title: "Panel lateral",
      text: "Vive junto a la página, así no pierdes de vista lo que estás leyendo.",
    },
    {
      title: "Misma sesión que la web",
      text: "Usa la cuenta con la que has iniciado sesión: ningún token que pegar.",
    },
    {
      title: "Navegadores Chromium",
      text: "Pensada para Chrome, Edge, Brave y Opera. Mismos agentes e integraciones que la plataforma.",
    },
  ],
  ctaTitle: "¿Quieres saber cuándo sale?",
  ctaText:
    "Mientras tanto puedes usar los mismos agentes desde la web o la CLI: mismas cuentas, mismas integraciones.",
  ctaLabel: "Escríbenos",
};

const desktopEs: ClientPageContent = {
  metaTitle: "App de escritorio AgentCloud: por qué descargarla",
  metaDescription:
    "Con la app de escritorio de AgentCloud el agente también trabaja en tu ordenador: tus carpetas y tu terminal, un navegador propio, servidores MCP locales y claves cifradas. Pronto en macOS, Windows y Linux.",
  badge: "Escritorio",
  titleA: "Tu equipo de IA",
  titleB: "dentro de tu ordenador",
  subtitle:
    "En la web el agente trabaja en la nube con los archivos que le subes. Con la app de escritorio también trabaja en tu ordenador: abre tus carpetas, usa tu terminal y navega por ti, pidiéndote permiso.",
  available: false,
  statusLabel: "Próximamente",
  statusNote:
    "La descarga aparecerá aquí en cuanto esté publicada. Mientras tanto, todo lo demás ya lo usas desde la web, con la misma cuenta.",
  backLabel: "Apps y extensiones",
  release: {
    statusLabel: "Disponible",
    statusNote: "Versión {version}.",
    signedNote: "En macOS y Windows está firmada: el sistema la reconoce como app segura.",
    downloadTitle: "Descarga la app",
    downloadNote: "Elige el archivo para tu sistema, instálalo e inicia sesión con tu cuenta de AgentCloud.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 y posteriores)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 y 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu y Debian)",
    },
    unsignedWinTitle: "Si Windows muestra «Windows protegió su PC»",
    unsignedWinText:
      "La app aún no está firmada con un certificado, por eso Windows avisa la primera vez. Haz clic en «Más información» y luego en «Ejecutar de todas formas»: solo ocurre una vez.",
    allFiles: "Todas las versiones en GitHub",
    ctaLabel: "Crea una cuenta",
  },  comparison: {
    title: "Web o app de escritorio: qué cambia",
    subtitle: "Misma cuenta, mismos agentes y mismo historial. Cambia dónde puede trabajar el agente.",
    webLabel: "En la web",
    clientLabel: "En la app de escritorio",
    rows: [
      {
        topic: "Archivos y ordenador",
        web: "Subes los archivos al chat a mano. Con un plan, los comandos se ejecutan en una máquina Linux en la nube.",
        client: "Conectas una carpeta de tu ordenador: el agente lee, busca y modifica los archivos, y cada cambio espera tu visto bueno. El terminal es el de tu PC.",
      },
      {
        topic: "Cómo trabaja el agente",
        web: "Chat, archivos y webs generados, proyectos y automatizaciones programadas.",
        client: "Además trabaja en tu ordenador con tres niveles de autonomía: te pregunta todo, modifica archivos por su cuenta o lo hace todo en automático. En carpetas con git usa una copia aparte que tú aplicas o descartas.",
      },
      {
        topic: "Herramientas conectadas",
        web: "Conectores online como Gmail, Shopify y Notion, más habilidades y plugins.",
        client: "Además, servidores MCP que funcionan en tu PC y tus claves de API, cifradas en el llavero del sistema y nunca mostradas a la IA.",
      },
      {
        topic: "Navegar por la web",
        web: "El agente busca y lee páginas desde el servidor, pero no abre webs por ti.",
        client: "Un navegador integrado, separado del tuyo: el agente abre webs y rellena páginas, y pide permiso para sitios nuevos, bancos y acciones importantes.",
      },
      {
        topic: "Cuándo conviene la web",
        web: "Nada que instalar, desde cualquier ordenador y con enlaces a los chats para compartir. Las automatizaciones programadas funcionan en la nube aunque tu PC esté apagado.",
        client: "Una ventana solo para el agente y la sesión que sigue iniciada. El trabajo en el ordenador se detiene al cerrar la app.",
      },
    ],
    note: "No tienes que elegir: la web y la app funcionan juntas, con la misma cuenta.",
  },
  installTitle: "Cómo se instalará",
  installNote: "Con una descarga oficial desde esta página.",
  installSteps: [
    { label: "Descarga el paquete para tu sistema", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Inicia sesión con la misma cuenta y encuentra tus agentes" },
  ],
  featuresTitle: "Qué hace la app",
  features: [
    {
      title: "Las carpetas de tu ordenador",
      text: "El agente trabaja con tus archivos sin que los subas. Archivos reservados como .env y claves privadas quedan fuera.",
    },
    {
      title: "El terminal de tu PC",
      text: "Hasta 8 terminales reales que usáis tú y el agente juntos.",
    },
    {
      title: "Permisos claros",
      text: "Apruebas cada acción importante, o decides tú qué puede hacer el agente solo y qué nunca.",
    },
    {
      title: "La misma plataforma",
      text: "Los mismos agentes, integraciones e historial que ves en la web.",
    },
  ],
  ctaTitle: "¿Quieres estar entre los primeros?",
  ctaText:
    "Mientras tanto puedes trabajar con los mismos agentes desde la web, con la misma cuenta.",
  ctaLabel: "Escríbenos",
};

// ─── Deutsch ─────────────────────────────────────────────────────────────────


const cliDe: ClientPageContent = {
  metaTitle: "AgentCloud CLI: demnächst",
  metaDescription:
    "Die AgentCloud CLI kommt bald: Agenten in Skripten, Cron und CI/CD, Browser-Login und fortsetzbare Sitzungen. So wird sie funktionieren.",
  badge: "Terminal",
  titleA: "KI-Agenten",
  titleB: "in deinem Terminal",
  subtitle:
    "Eine Binary für alle Agenten: chatte in einer bildschirmfüllenden TUI, starte Aufgaben aus Skripten und setze die Sitzung von gestern fort.",
  available: false,
  statusLabel: "Demnächst",
  statusNote:
    "Noch nicht auf npm veröffentlicht: sie ist auf dem Weg. Hier steht, wie sie funktionieren wird – ohne heute etwas herunterzuladen.",
  backLabel: "Apps & Erweiterungen",
  installTitle: "So wird sie installiert",
  installNote:
    "Mit npm oder dem Skript: beide werden denselben Befehl agentcloud installieren, mit Browser-Login und fortsetzbaren Sitzungen.",
  installSteps: [
    { label: "Mit npm oder dem Skript installieren" },
    { label: "Im Browser anmelden, ohne Passwort zu tippen" },
    { label: "Chat öffnen und Agenten auswählen" },
  ],
  featuresTitle: "Was sie können wird",
  features: [
    {
      title: "Gestreamte Antworten",
      text: "Die Unterhaltung kommt live, mit Markdown und Diff jeder Datei, die der Agent ändert.",
    },
    {
      title: "Bildschirmfüllende TUI",
      text: "Chat mit Seitenleiste, Sitzungsverlauf und Befehlsmenü: so bequem wie ein Editor.",
    },
    {
      title: "Fortsetzbare Sitzungen",
      text: "Mit --resume <id> setzt du ein Gespräch genau dort fort, wo du aufgehört hast.",
    },
    {
      title: "Für CI gebaut",
      text: "Außerhalb eines interaktiven Terminals verschwinden die Farben von selbst und act_-API-Token authentifizieren ohne Browser.",
    },
  ],
  ctaTitle: "Möchtest du wissen, wann es rauskommt?",
  ctaText:
    "In der Zwischenzeit kannst du dieselben Agenten über die Website nutzen: dasselbe Konto, dieselben Integrationen.",
  ctaLabel: "Schreib uns",
};

const extensionDe: ClientPageContent = {
  metaTitle: "AgentCloud Browser-Erweiterung: demnächst",
  metaDescription:
    "Die Browser-Erweiterung von AgentCloud kommt in den Chrome Web Store: ein Seitenbereich, der im aktiven Tab mit denselben Agenten arbeitet.",
  badge: "Browser",
  titleA: "Der Copilot",
  titleB: "in jedem Tab",
  subtitle:
    "Ein Seitenbereich, der die Seite sieht, die du gerade offen hast, und dieselben Agenten nutzt: zusammenfassen, Daten extrahieren und antworten aus dem Kontext vor dir.",
  available: false,
  statusLabel: "Demnächst",
  statusNote:
    "Noch nicht veröffentlicht: sie kommt in den Chrome Web Store. Hier steht, wie sie funktionieren wird – ohne manuell geladenes Paket.",
  backLabel: "Apps & Erweiterungen",
  installTitle: "So wird sie installiert",
  installNote:
    "Nur aus dem offiziellen Store, mit automatischen Updates: kein Paket, das im Entwicklermodus geladen werden muss.",
  installSteps: [
    { label: "Aus dem Chrome Web Store installieren" },
    { label: "Den Seitenbereich im gewünschten Tab öffnen" },
    { label: "Mit demselben Konto wie auf der Website anmelden" },
  ],
  featuresTitle: "Was sie können wird",
  features: [
    {
      title: "Liest den aktiven Tab",
      text: "Sie startet bei Text, Tabelle oder Formular vor dir – ohne Kopieren und Einfügen.",
    },
    {
      title: "Seitenbereich",
      text: "Sie lebt neben der Seite, damit du nicht aus den Augen verlierst, was du liest.",
    },
    {
      title: "Gleiche Sitzung wie die Website",
      text: "Sie nutzt das Konto, mit dem du angemeldet bist: kein Token zum Einfügen.",
    },
    {
      title: "Chromium-Browser",
      text: "Gedacht für Chrome, Edge, Brave und Opera. Gleiche Agenten und Integrationen wie die Plattform.",
    },
  ],
  ctaTitle: "Willst du wissen, wann sie kommt?",
  ctaText:
    "Bis dahin kannst du dieselben Agenten über die Website oder die CLI nutzen: gleiche Konten, gleiche Integrationen.",
  ctaLabel: "Schreib uns",
};

const desktopDe: ClientPageContent = {
  metaTitle: "AgentCloud Desktop-App: warum herunterladen",
  metaDescription:
    "Mit der AgentCloud Desktop-App arbeitet der Agent auch auf deinem Computer: deine Ordner und dein Terminal, ein eigener Browser, lokale MCP-Server und verschlüsselte Schlüssel. Bald für macOS, Windows und Linux.",
  badge: "Desktop",
  titleA: "Dein KI-Team",
  titleB: "auf deinem Computer",
  subtitle:
    "Auf der Website arbeitet der Agent in der Cloud mit den Dateien, die du hochlädst. Mit der Desktop-App arbeitet er auch auf deinem Computer: Er öffnet deine Ordner, nutzt dein Terminal und surft für dich, immer mit deiner Erlaubnis.",
  available: false,
  statusLabel: "Demnächst",
  statusNote:
    "Der Download erscheint hier, sobald er veröffentlicht ist. Alles andere nutzt du schon jetzt auf der Website, mit demselben Konto.",
  backLabel: "Apps & Erweiterungen",
  release: {
    statusLabel: "Verfügbar",
    statusNote: "Version {version}.",
    signedNote: "Unter macOS und Windows ist sie signiert: Dein System erkennt sie als sichere App.",
    downloadTitle: "App herunterladen",
    downloadNote: "Wähle die Datei für dein System, installiere sie und melde dich mit deinem AgentCloud-Konto an.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 und neuer)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 und 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu und Debian)",
    },
    unsignedWinTitle: "Wenn Windows „Der Computer wurde durch Windows geschützt“ anzeigt",
    unsignedWinText:
      "Die App ist noch nicht mit einem Zertifikat signiert, deshalb warnt Windows beim ersten Start. Klicke auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“: Das passiert nur einmal.",
    allFiles: "Alle Versionen auf GitHub",
    ctaLabel: "Konto erstellen",
  },  comparison: {
    title: "Website oder Desktop-App: was sich ändert",
    subtitle: "Gleiches Konto, gleiche Agenten, gleicher Verlauf. Es ändert sich, wo der Agent arbeiten kann.",
    webLabel: "Auf der Website",
    clientLabel: "In der Desktop-App",
    rows: [
      {
        topic: "Dateien und Computer",
        web: "Du lädst Dateien von Hand in den Chat. Mit einem Plan laufen Befehle auf einem Linux-Rechner in der Cloud.",
        client: "Du verbindest einen Ordner deines Computers: Der Agent liest, durchsucht und bearbeitet die Dateien, und jede Änderung wartet auf dein OK. Das Terminal ist das deines PCs.",
      },
      {
        topic: "Wie der Agent arbeitet",
        web: "Chat, erstellte Dateien und Websites, Projekte und geplante Automationen.",
        client: "Zusätzlich arbeitet er auf deinem Computer mit drei Autonomiestufen: Er fragt bei allem, bearbeitet Dateien selbst oder erledigt alles automatisch. In Git-Ordnern nutzt er eine separate Kopie, die du übernimmst oder verwirfst.",
      },
      {
        topic: "Verbundene Tools",
        web: "Online-Konnektoren wie Gmail, Shopify und Notion, dazu Skills und Plugins.",
        client: "Zusätzlich MCP-Server, die auf deinem PC laufen, und deine API-Schlüssel, verschlüsselt im Schlüsselbund des Systems und nie für die KI sichtbar.",
      },
      {
        topic: "Im Web surfen",
        web: "Der Agent sucht und liest Seiten vom Server aus, öffnet aber keine Websites für dich.",
        client: "Ein eingebauter Browser, getrennt von deinem: Der Agent öffnet Websites und füllt Seiten aus und fragt bei neuen Seiten, Banken und wichtigen Aktionen um Erlaubnis.",
      },
      {
        topic: "Wann die Website besser ist",
        web: "Nichts zu installieren, von jedem Computer aus, mit teilbaren Chat-Links. Geplante Automationen laufen in der Cloud, auch wenn dein PC aus ist.",
        client: "Ein eigenes Fenster für den Agenten und eine Sitzung, die angemeldet bleibt. Die Arbeit am Computer stoppt, wenn du die App schließt.",
      },
    ],
    note: "Du musst dich nicht entscheiden: Website und App arbeiten zusammen, mit demselben Konto.",
  },
  installTitle: "So wird sie installiert",
  installNote: "Mit einem offiziellen Download auf dieser Seite.",
  installSteps: [
    { label: "Lade das Paket für dein System herunter", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Melde dich mit demselben Konto an und finde deine Agenten" },
  ],
  featuresTitle: "Was die App kann",
  features: [
    {
      title: "Die Ordner deines Computers",
      text: "Der Agent arbeitet mit deinen Dateien, ohne dass du sie hochlädst. Vertrauliche Dateien wie .env und private Schlüssel bleiben außen vor.",
    },
    {
      title: "Das Terminal deines PCs",
      text: "Bis zu 8 echte Terminals, die du und der Agent gemeinsam nutzt.",
    },
    {
      title: "Klare Berechtigungen",
      text: "Du gibst jede wichtige Aktion frei oder legst selbst fest, was der Agent allein darf und was nie.",
    },
    {
      title: "Gleiche Plattform",
      text: "Gleiche Agenten, gleiche Integrationen und gleicher Verlauf wie auf der Website.",
    },
  ],
  ctaTitle: "Willst du zu den Ersten gehören?",
  ctaText:
    "Bis dahin arbeitest du mit denselben Agenten auf der Website, mit demselben Konto.",
  ctaLabel: "Schreib uns",
};

// ─── Français ────────────────────────────────────────────────────────────────


const cliFr: ClientPageContent = {
  metaTitle: "CLI AgentCloud : bientôt disponible",
  metaDescription:
    "La CLI AgentCloud arrive : des agents dans vos scripts, cron et CI/CD, connexion par navigateur et sessions reprenables. Découvrez comment elle fonctionnera.",
  badge: "Terminal",
  titleA: "Des agents IA",
  titleB: "dans votre terminal",
  subtitle:
    "Un seul binaire pour tous vos agents : discutez dans une TUI plein écran, lancez des tâches depuis vos scripts et reprenez la session d'hier.",
  available: false,
  statusLabel: "Bientôt disponible",
  statusNote:
    "Pas encore publiée sur npm : elle arrive. Voici comment elle fonctionnera, sans rien télécharger aujourd'hui.",
  backLabel: "Apps et extensions",
  installTitle: "Comment elle s'installera",
  installNote:
    "Avec npm ou le script : les deux installeront la même commande agentcloud, avec connexion par navigateur et sessions reprenables.",
  installSteps: [
    { label: "Installez avec npm ou le script" },
    { label: "Connectez-vous par navigateur, sans taper de mot de passe" },
    { label: "Ouvrez le chat et choisissez l'agent" },
  ],
  featuresTitle: "Ce qu'elle saura faire",
  features: [
    {
      title: "Réponses en streaming",
      text: "La conversation arrive en direct, avec markdown et le diff de chaque fichier modifié par l'agent.",
    },
    {
      title: "TUI plein écran",
      text: "Chat avec barre latérale, historique des sessions et menu de commandes : aussi confortable qu'un éditeur.",
    },
    {
      title: "Sessions reprenables",
      text: "Le flag --resume <id> reprend une conversation exactement là où vous l'avez laissée.",
    },
    {
      title: "Pensée pour la CI",
      text: "Hors terminal interactif, les couleurs s'éteignent seules et les jetons act_ authentifient sans navigateur.",
    },
  ],
  ctaTitle: "Vous voulez savoir quand elle sortira ?",
  ctaText:
    "En attendant, vous pouvez utiliser les mêmes agents depuis le site : même compte, mêmes intégrations.",
  ctaLabel: "Écrivez-nous",
};

const extensionFr: ClientPageContent = {
  metaTitle: "Extension navigateur AgentCloud: bientôt",
  metaDescription:
    "L'extension navigateur d'AgentCloud arrive sur le Chrome Web Store : un panneau latéral qui travaille sur l'onglet actif avec les mêmes agents.",
  badge: "Navigateur",
  titleA: "Le copilote",
  titleB: "dans chaque onglet",
  subtitle:
    "Un panneau latéral qui voit la page que vous consultez et utilise les mêmes agents : il résume, extrait des données et répond à partir du contexte devant vous.",
  available: false,
  statusLabel: "Bientôt",
  statusNote:
    "Elle n'est pas encore publiée : elle arrive sur le Chrome Web Store. Voici comment elle fonctionnera, sans paquet à charger à la main.",
  backLabel: "Apps et extensions",
  installTitle: "Comment elle s'installera",
  installNote:
    "Uniquement depuis le store officiel et avec des mises à jour automatiques : aucun paquet à charger en mode développeur.",
  installSteps: [
    { label: "Installez-la depuis le Chrome Web Store" },
    { label: "Ouvrez le panneau latéral sur l'onglet qui vous intéresse" },
    { label: "Connectez-vous avec le même compte que le site" },
  ],
  featuresTitle: "Ce qu'elle saura faire",
  features: [
    {
      title: "Lit l'onglet actif",
      text: "Elle part du texte, du tableau ou du formulaire devant vous, sans copier-coller.",
    },
    {
      title: "Panneau latéral",
      text: "Elle vit à côté de la page, pour ne jamais perdre de vue ce que vous lisez.",
    },
    {
      title: "Même session que le site",
      text: "Elle utilise le compte avec lequel vous êtes connecté : aucun jeton à coller.",
    },
    {
      title: "Navigateurs Chromium",
      text: "Conçue pour Chrome, Edge, Brave et Opera. Mêmes agents et mêmes intégrations que la plateforme.",
    },
  ],
  ctaTitle: "Vous voulez savoir quand elle sort ?",
  ctaText:
    "En attendant, vous pouvez utiliser les mêmes agents depuis le site ou la CLI : mêmes comptes, mêmes intégrations.",
  ctaLabel: "Écrivez-nous",
};

const desktopFr: ClientPageContent = {
  metaTitle: "Application de bureau AgentCloud : pourquoi la télécharger",
  metaDescription:
    "Avec l'application de bureau AgentCloud, l'agent travaille aussi sur votre ordinateur : vos dossiers et votre terminal, un navigateur à lui, des serveurs MCP locaux et des clés chiffrées. Bientôt sur macOS, Windows et Linux.",
  badge: "Bureau",
  titleA: "Votre équipe IA",
  titleB: "dans votre ordinateur",
  subtitle:
    "Sur le site, l'agent travaille dans le cloud avec les fichiers que vous lui envoyez. Avec l'application de bureau, il travaille aussi sur votre ordinateur : il ouvre vos dossiers, utilise votre terminal et navigue pour vous, toujours avec votre accord.",
  available: false,
  statusLabel: "Bientôt",
  statusNote:
    "Le téléchargement apparaîtra ici dès sa publication. En attendant, tout le reste fonctionne déjà sur le site, avec le même compte.",
  backLabel: "Apps et extensions",
  release: {
    statusLabel: "Disponible",
    statusNote: "Version {version}.",
    signedNote: "Sur macOS et Windows, elle est signée : votre système la reconnaît comme une app sûre.",
    downloadTitle: "Télécharger l'application",
    downloadNote: "Choisissez le fichier pour votre système, installez-le et connectez-vous avec votre compte AgentCloud.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 et suivants)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 et 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu et Debian)",
    },
    unsignedWinTitle: "Si Windows affiche « Windows a protégé votre ordinateur »",
    unsignedWinText:
      "L'application n'est pas encore signée avec un certificat, donc Windows prévient au premier lancement. Cliquez sur « Informations complémentaires », puis sur « Exécuter quand même » : cela n'arrive qu'une fois.",
    allFiles: "Toutes les versions sur GitHub",
    ctaLabel: "Créer un compte",
  },  comparison: {
    title: "Site ou application de bureau : ce qui change",
    subtitle: "Même compte, mêmes agents et même historique. Ce qui change, c'est où l'agent peut travailler.",
    webLabel: "Sur le site",
    clientLabel: "Dans l'application",
    rows: [
      {
        topic: "Fichiers et ordinateur",
        web: "Vous envoyez les fichiers dans le chat à la main. Avec un plan, les commandes tournent sur une machine Linux dans le cloud.",
        client: "Vous reliez un dossier de votre ordinateur : l'agent lit, cherche et modifie les fichiers, et chaque modification attend votre accord. Le terminal est celui de votre PC.",
      },
      {
        topic: "Comment l'agent travaille",
        web: "Chat, fichiers et sites générés, projets et automatisations programmées.",
        client: "En plus, il travaille sur votre ordinateur avec trois niveaux d'autonomie : il vous demande tout, modifie les fichiers seul ou fait tout automatiquement. Dans les dossiers git, il utilise une copie séparée que vous appliquez ou abandonnez.",
      },
      {
        topic: "Outils connectés",
        web: "Connecteurs en ligne comme Gmail, Shopify et Notion, plus compétences et plugins.",
        client: "En plus, des serveurs MCP qui tournent sur votre PC et vos clés d'API, chiffrées dans le trousseau du système et jamais montrées à l'IA.",
      },
      {
        topic: "Naviguer sur le web",
        web: "L'agent cherche et lit des pages depuis le serveur, mais n'ouvre pas de sites à votre place.",
        client: "Un navigateur intégré, séparé du vôtre : l'agent ouvre des sites et remplit des pages, et demande l'autorisation pour les nouveaux sites, les banques et les actions importantes.",
      },
      {
        topic: "Quand le site est préférable",
        web: "Rien à installer, depuis n'importe quel ordinateur, avec des liens de chat à partager. Les automatisations programmées tournent dans le cloud même PC éteint.",
        client: "Une fenêtre rien que pour l'agent et une session qui reste connectée. Le travail sur l'ordinateur s'arrête quand vous fermez l'application.",
      },
    ],
    note: "Pas besoin de choisir : le site et l'application fonctionnent ensemble, avec le même compte.",
  },
  installTitle: "Comment elle s'installera",
  installNote: "Avec un téléchargement officiel depuis cette page.",
  installSteps: [
    { label: "Téléchargez le paquet pour votre système", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Connectez-vous avec le même compte et retrouvez vos agents" },
  ],
  featuresTitle: "Ce que fait l'application",
  features: [
    {
      title: "Les dossiers de votre ordinateur",
      text: "L'agent travaille sur vos fichiers sans que vous les envoyiez. Les fichiers sensibles comme .env et les clés privées restent exclus.",
    },
    {
      title: "Le terminal de votre PC",
      text: "Jusqu'à 8 vrais terminaux, que vous et l'agent utilisez ensemble.",
    },
    {
      title: "Des autorisations claires",
      text: "Vous approuvez chaque action importante, ou vous décidez ce que l'agent peut faire seul et ce qu'il ne doit jamais faire.",
    },
    {
      title: "La même plateforme",
      text: "Mêmes agents, mêmes intégrations et même historique que sur le site.",
    },
  ],
  ctaTitle: "Envie d'être parmi les premiers ?",
  ctaText:
    "En attendant, vous pouvez travailler avec les mêmes agents sur le site, avec le même compte.",
  ctaLabel: "Écrivez-nous",
};


const CLIENTS: Record<Locale, Record<DocumentedClientSlug, ClientPageContent>> =
  fillLocales<Record<DocumentedClientSlug, ClientPageContent>>({
  it: { cli: cliIt, extension: extensionIt, desktop: desktopIt },
  en: { cli: cliEn, extension: extensionEn, desktop: desktopEn },
  es: { cli: cliEs, extension: extensionEs, desktop: desktopEs },
  de: { cli: cliDe, extension: extensionDe, desktop: desktopDe },
  fr: { cli: cliFr, extension: extensionFr, desktop: desktopFr },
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
});

export function getClientPage(
  locale: Locale,
  slug: DocumentedClientSlug,
): ClientPageContent {
  return CLIENTS[locale][slug];
}
