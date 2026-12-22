# AgentCloud Desktop

App desktop di AgentCloud: **il web app dentro una finestra nativa**, su
**macOS, Windows e Linux**. Electron + TypeScript + React, stesse API del sito
(niente backend dedicato).

## Come funziona

Il prodotto è il web app: la sua interfaccia è ~45× più grande di un client
nativo e continua a crescere ogni settimana. Reimplementarla in Electron
significherebbe scrivere ogni funzionalità due volte, con il desktop sempre
indietro. Quindi la finestra **carica il sito**: la parità è per costruzione e
il desktop resta un canale di distribuzione, non una seconda codebase.

Il renderer nativo non è sparito: è il **client leggero** (un agente, una
domanda veloce) e si attiva con `AGENTCLOUD_DESKTOP_MODE=native`.

## Cosa porta il guscio nativo

Tutto ciò che un browser non può fare, e che vale la pena tenere:

- **OAuth nel browser di sistema**: il login non lascia tracce nella finestra,
  e il deep link `agentcloud://auth` riporta il ritorno all'app;
- **link esterni nel browser di sistema**: marketplace, integrazioni, documenti;
- **anteprima file in sandbox**: `iframe sandbox="allow-scripts"` senza
  `allow-same-origin` (il web non lo fa);
- **cartelle del computer collegate alla chat** (vedi sotto);
- **artefatti installati come app** (vedi sotto), con barra di sistema,
  notifiche native e scorciatoie globali;
- (Fase 2) badge, auto-update del client, firma del codice.

## Cartelle del computer

Dal menu "+" della chat → **Cartella del computer** → *Collega una cartella…*
si sceglie una cartella con il selettore di sistema. L'agente può poi
elencarne i file, leggerli, cercare testo e scriverci (tool `local_folder_*`).
Se la cartella è un repository git, il menu mostra il branch attuale.

Il server non vede il disco, quindi le operazioni le esegue l'app:

1. il modello chiama un tool `local_folder_*`; la route (`/api/chat` o
   `/api/agent/run`) mette in pausa la run e manda `client_tool` con un token
   firmato (`k: "client"`, vedi `src/lib/agents/local-folder-tools.ts`);
2. la pagina chiama `window.agentcloud.folders.run(...)`; il main esegue
   l'operazione (`src/main/folders.ts`, `src/main/folder-fs.ts`);
3. la pagina riprende la run con `approval` + `clientToolResults`.

Regole fisse, decise dal main e non dalla pagina:

- la pagina conosce solo un **id opaco** e il nome della cartella, mai il
  percorso; può aggiungere cartelle solo tramite il selettore di sistema;
- nessun percorso esce dalla cartella (`..`, percorsi assoluti, link simbolici);
- `.env`, chiavi private e `.git/` non si leggono né si scrivono;
- **ogni scrittura chiede il permesso** con una finestra di sistema
  (default: Rifiuta);
- solo il web app di AgentCloud (o il renderer locale) può usare il ponte:
  le chiamate da altri origin sono rifiutate (`isTrustedSender`).

Il registro delle cartelle è in `linked-folders.json` nella cartella dati
dell'app (`userData`).

## Artefatti installati come app

Sotto ogni artefatto della chat c'è **Installa come App**. La pagina salva
l'artefatto con `/api/apps`, poi chiama `window.agentcloud.apps.install(id)` o,
dal browser, apre `agentcloud://install?artifactId=<id>`. Il link porta solo un
id: il contenuto arriva dal backend con la sessione dell'utente.

| File | Compito |
|---|---|
| `src/main/artifact-manager.ts` | installazione, registro, aggiornamenti, finestre, barra di sistema |
| `src/main/artifact-ipc-handlers.ts` | gestori di `window.agentCloud`, permessi controllati nel main |
| `src/main/artifact-policy.ts` | regole pure: livelli, versioni, validazione |
| `src/main/artifact-storage.ts`, `artifact-agents.ts` | archivio per app (100 MB), chiamata agli agenti |
| `src/preload/artifact-preload.ts` | `window.agentCloud`, costruito in base al livello approvato |

Livelli, chiesti dall'artefatto con
`<meta name="agentcloud-permissions" content="…">` e approvati in una finestra
di sistema:

| Livello | `window.agentCloud` |
|---|---|
| `default` | `storage`, `agents` |
| `app` | + `os.notify`, `os.registerShortcut`, `os.setAlwaysOnTop`; chiusa la finestra, l'app resta nella barra di sistema |
| `full` | + `fs` in una cartella scelta dall'utente e `os.exec`; solo se l'autore è l'utente collegato |

Regole fisse, decise dal main:

- l'app si riconosce dalla finestra che chiama, mai da un id passato dalla pagina;
- finestra con sandbox, partizione `persist:artifact-<id>` e nessuna rete;
- `agents.run` usa i cookie della finestra principale: all'app torna solo il
  testo. Le azioni che in chat chiedono "Approva" lo chiedono anche qui;
- ogni comando chiede conferma ("Consenti sempre" vale per quel comando esatto,
  mai per quelli distruttivi) e rispetta i "Blocca sempre" dell'utente;
- azioni su file e comandi vanno in `artifact-audit.jsonl` prima di partire;
- all'apertura si controlla la versione: aggiornamento silenzioso, o nuova
  approvazione se i permessi richiesti aumentano. Senza rete si apre la copia locale.

In `userData`: `apps-registry.json`, `artifact-apps/<id>/`, `artifact-audit.jsonl`.
Serve la modalità web: con `AGENTCLOUD_DESKTOP_MODE=native` non si installa nulla.

## Configurazione

| Variabile | Default | Serve a |
|---|---|---|
| `AGENTCLOUD_DESKTOP_MODE` | `web` | `native` = renderer locale (client leggero) |
| `AGENTCLOUD_WEB_URL` | sito pubblico | URL del web app da caricare (dev, staging) |

In sviluppo, senza `AGENTCLOUD_WEB_URL`, la finestra punta al dev server Next
in locale (`http://localhost:3000`): si avvia `npm run dev` nella root del repo
e `npm run dev` qui dentro.

### Login

Il login Google **passa dal browser di sistema**, come in ogni app desktop:
Google (e gli altri provider) rifiutano l'OAuth dentro una webview incorporata
("This browser or app may not be secure").

Il flusso:

1. la pagina `/login` del web app, accorgendosi del ponte `window.agentcloud`,
   avvia l'OAuth con `redirectTo: agentcloud://auth` e `skipBrowserRedirect`;
2. l'URL di autorizzazione viene aperto nel browser di sistema;
3. l'utente si autentica e Supabase risponde sul deep link `agentcloud://auth`
   con i token;
4. il desktop intercetta il deep link e lo inoltra alla finestra;
5. la pagina rimette la sessione (`setSession`) e prosegue come dopo un
   accesso normale.

Nel web (senza app desktop) il flusso è quello di sempre: redirect a
`/auth/callback`.

## Sviluppo

```bash
cd desktop
npm install
npm run dev        # Electron con hot-reload
npm run typecheck  # tsc main/preload/renderer
npm run build      # out/ senza pacchettizzare
```

## Pacchetti per OS

```bash
npm run dist:mac    # .dmg
npm run dist:win    # setup .exe (nsis)
npm run dist:linux  # .AppImage + .deb
```

La CI (`.github/workflows/desktop.yml`) compila su macOS, Windows e Ubuntu a
ogni modifica sotto `desktop/`. Nota: senza firma del codice, macOS Gatekeeper
e Windows SmartScreen mostrano un avviso al primo avvio (tasto destro → Apri
su macOS). Firma/notarizzazione e auto-update (`electron-updater`) sono Fase 2.

## Configurazione richiesta (una tantum)

1. **Supabase → Authentication → URL Configuration**: aggiungere
   `agentcloud://auth` ai Redirect URLs (altrimenti il login Google fallisce).
2. Nessuna chiave da configurare: l'app usa anon key pubblica + sessione utente,
   come l'app mobile.

## Sicurezza

- `contextIsolation` + `sandbox: true` + `nodeIntegration: false` nel renderer;
  il preload espone solo `openExternal`, deep-link, versioni, cartelle
  collegate e app degli artefatti (con le regole descritte sopra);
- CSP restrittiva nell'`index.html` del renderer nativo; i link esterni si
  aprono sempre nel browser di sistema, mai nella finestra;
- anteprime HTML in `<iframe sandbox="allow-scripts">` senza `allow-same-origin`;
- token Supabase nello storage del renderer (come una SPA); logout li cancella.

## Volutamente fuori (Fase 2)

Auto-update del client, firma/notarizzazione, badge dock/taskbar,
funzionamento offline della chat.
