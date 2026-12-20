# Chat: terminale in sandbox, pannello Modifiche, barra laterale e launcher

Data: 2026-12-20 · Stato: design da approvare

## Perché

L'utente vuole portare nella chat web di AgentCloud l'esperienza della scheda
Code dell'app desktop di Claude: un'AI che lavora davvero (esegue comandi,
cambia file) e un'interfaccia che rende visibile e controllabile quel lavoro.
Oggi il terminale esiste solo nell'app desktop (PTY sul PC dell'utente); sul
sito non c'è nessun posto dove l'AI possa eseguire comandi.

## Obiettivi

1. **Terminale in sandbox (web)**: l'AI della chat esegue comandi in una
   macchina isolata per conversazione; l'output arriva in diretta nel
   pannello Terminale. Anche l'utente può scrivere comandi lì.
2. **Pannello Modifiche**: elenco dei file cambiati (sandbox + file creati in
   chat) con `+N` verde / `−N` rosso e vista diff.
3. **Barra laterale destra** con sezioni riordinabili e nascondibili:
   Ambiente, Attività in background, Connettori, Modifiche (ordine iniziale).
4. **Launcher** dei pannelli (Modifiche, Browser, File, Terminale, Chat
   laterale, Attività in background) con scorciatoie da tastiera.

## Non-obiettivi

- Terminale interattivo a schermo intero sul web (vim, top): Vercel Sandbox
  non dà un PTY. Sul web il terminale è "a righe".
- Browser sul web: resta solo nell'app desktop (nel launcher web appare
  disattivato con "Solo app desktop").
- Anteprima delle porte della sandbox, "Crea PR" dalla sandbox, modifica dei
  file a mano nel pannello File.
- Spostare `run_python` (oggi eseguito sull'host del server) nella sandbox:
  rischio esistente, segnalato come lavoro successivo.

## Anti-obiettivi (fallimento anche se "funziona")

- Qualunque comando eseguito sulla macchina del server di produzione.
- Segreti del server (chiavi, token) visibili dentro la sandbox.
- Un utente che legge o comanda la sandbox di un altro.
- Utenti gratuiti, ospiti, demo della home o modalità Ghost che creano sandbox.
- Deploy che accende la funzione per tutti senza che l'utente l'abbia deciso.

## Decisioni dell'utente

- Esecuzione: **Vercel Sandbox** (microVM Firecracker, stesso account Vercel).
- Accesso: **solo abbonati attivi + admin**; gli altri (gratuiti, chi è
  nella prova di 14 giorni, abbonamenti disdetti o non pagati) vedono il
  pannello con l'invito a scegliere un piano. "Abbonato attivo" = almeno una
  riga `user_agents` con `status = "active"` e `current_period_end` assente o
  nel futuro (non `getPrimaryTokenPool`, che conta anche `past_due`).
- Tetto: **una sola sandbox accesa per utente** (accenderne una nuova spegne
  le altre dello stesso utente) e **max 20 accensioni/riprese al giorno per
  utente**, con il `rateLimit` esistente (nessun dato nuovo).
- Piano Vercel: **non noto** → se Vercel rifiuta la creazione per limiti di
  concorrenza o quota, l'utente vede "Ambiente occupato, riprova tra poco".
- Conferme: **l'AI esegue da sola**, con Stop sempre visibile; 2 minuti per
  comando, sandbox spenta dopo 15 minuti di inattività.
- Modifiche: **sandbox + file della chat**.
- Approccio: **A — una sandbox per conversazione, con git dentro**.

## Approcci considerati

| | Descrizione | Pro | Contro |
|---|---|---|---|
| **A (scelto)** | Sandbox per conversazione; alla creazione `git init` + commit di base; Modifiche = `git diff` contro la base | Isolamento per chat; vede anche i file toccati dai comandi; come Claude Code | Una sandbox (e uno snapshot) per chat |
| B | Una sandbox per utente; Modifiche registrate dallo strumento "scrivi file" | Più semplice, meno sandbox | Perde le modifiche fatte dai comandi; mescola chat diverse |
| (scartati prima) E2B, WebContainer | — | — | Nuovo fornitore/chiave; WebContainer solo Node e licenza commerciale |

## Design

### Server: `src/lib/sandbox/`

- **SDK**: `@vercel/sandbox` (v5+). Auth: OIDC automatico su Vercel
  (`VERCEL_OIDC_TOKEN`); in locale `vercel env pull` (token valido 12h) o
  `VERCEL_TOKEN` + `VERCEL_TEAM_ID` + `VERCEL_PROJECT_ID`.
- **Interruttore**: la funzione è spenta finché non c'è `AGENT_SANDBOX=on`
  (nuova variabile). Il deploy non cambia nulla per gli utenti finché
  l'utente non la imposta su Vercel.
- **Nome sandbox**: `ac-<sha256(userId)[0..12]>-<conversationId>`, calcolato
  sul server dall'utente della sessione. `conversationId` validato
  (`^[A-Za-z0-9_-]{1,64}$`). Nessun endpoint accetta un nome o un id di
  sandbox dal client: la proprietà è garantita dalla derivazione.
- **Creazione**: `Sandbox.getOrCreate({ name, resume: true, onCreate })`,
  immagine di default (`vercel/sandbox/universal`: Node LTS, Python, git),
  `resources.vcpus: 2`, `timeout: 15 min`, `networkPolicy: "allow-all"`
  (serve per npm/pip; nessun segreto entra, quindi non c'è nulla da
  esfiltrare), `env` vuoto. `onCreate`: cartella di lavoro
  `/vercel/sandbox/workspace`, `.gitignore` (node_modules, .venv,
  __pycache__, dist, .next, build), `git init`, utente git fittizio,
  `git commit --allow-empty -m base`.
- **Persistenza**: snapshot automatico allo stop (default SDK), così i file
  sopravvivono tra le sessioni; scadono dopo 30 giorni (default Vercel).
- **Inattività**: ogni comando chiama `extendTimeout` per riportare la
  scadenza a +15 min; senza attività la sandbox si ferma da sola.
- **Comandi**: `bash -lc <command>` con `cwd` = workspace, `detached: true`,
  log letti con `cmd.logs()`; dopo 120 s il comando viene ucciso (SIGKILL) e
  l'AI riceve "timeout". Output restituito al modello: ultimi 8.000
  caratteri, con exit code.
- **Comandi in background** (`background: true`, es. server di sviluppo):
  partono e ritornano subito l'id; restano vivi finché la sandbox è viva;
  l'AI ne legge l'output con `sandbox_read_output`. Elencati in "Attività in
  background". L'elenco dei comandi vivi è tenuto per sandbox nei tag/stato
  della sandbox o, se più semplice, ricostruito dal client (scelta del
  costruttore).
- **Percorsi file**: normalizzati e confinati sotto il workspace (niente
  `..`, niente percorsi assoluti fuori).

### Strumenti per l'AI (`src/lib/agents/sandbox-tools.ts`)

Solo nella chat generica (`/api/chat`, nessun agente scelto); le run degli
agenti (`/api/agent/run`) restano invariate. Sull'app desktop gli strumenti
sandbox **non** vengono esposti quando c'è il terminale del desktop: l'AI usa
il PC dell'utente come oggi, e Modifiche mostra i file della chat più le
modifiche della cartella collegata già note al desktop (scelta mia).

Esposti nella route `/api/chat` solo se: `AGENT_SANDBOX=on`, utente loggato,
non Ghost, non demo, non sotto-agente senza il gruppo, e
(abbonato attivo come sopra **oppure** admin via `resolveIsAdmin`). Il client manda `conversationId` nel body (nuovo campo
`sandbox: { conversationId }`).

- `sandbox_exec { command, background? }`
- `sandbox_read_output { command_id, lines? }`
- `sandbox_write_file { path, content }`
- `sandbox_read_file { path }`
- `sandbox_list_files { path? }`

Contesto di sistema: spiega che è un Linux isolato e usa-e-getta della chat,
che l'utente vede tutto nel pannello Terminale, cartella di lavoro, limiti.

Con questi strumenti attivi `MAX_TOOL_ITERATIONS` passa da 3 a 12. La route
dichiara `export const maxDuration = 300`.

### Output in diretta

Durante `sandbox_exec` la route invia eventi SSE nel flusso della chat:
`sandbox_command { id, command, origin: "agent", status, exitCode? }` e
`sandbox_output { id, stream, data }`. Il client li mette in uno store
(`src/lib/workspace/sandbox-terminal.ts`, stesso stile di `subagents.ts`)
che il pannello Terminale legge. Il pannello si apre da solo sul Terminale
quando l'AI lancia il primo comando del turno, se il pannello è chiuso.

### Endpoint per il pannello (`src/app/api/sandbox/…`)

Tutti con lo stesso controllo di accesso degli strumenti, `conversationId`
nel body/query, rate limit per utente (30 comandi/min).

- `POST /api/sandbox/exec` → SSE con gli stessi eventi (origin "user").
- `POST /api/sandbox/kill { commandId }` → ferma un comando.
- `GET /api/sandbox/status` → `{ enabled, allowed, reason?, state: "none"|"running"|"stopped", expiresAt? }`.
- `GET /api/sandbox/changes` → `git add -A -N` poi `git diff --numstat` +
  `git status --porcelain` contro la base: `[{ path, added, removed, status }]`
  (binari: `added/removed` nulli).
- `GET /api/sandbox/diff?path=` → diff unificato di un file.
- `GET /api/sandbox/files?path=` → elenco cartella; `?file=` → contenuto (max 200 KB).
- `POST /api/sandbox/stop` → spegne la sandbox (resta lo snapshot).
- `DELETE /api/sandbox` → elimina sandbox e snapshot; chiamato dal client
  quando l'utente cancella la chat (scelta mia).

Nomi sandbox con tag `user=<hash>` così "una sola accesa per utente" si
ottiene con `Sandbox.list` filtrato per tag e `stop()` sulle altre.

Le chiamate di sola lettura (status, changes, files) **non** creano né
riaccendono la sandbox: se è spenta rispondono con lo stato e un invito a
riaccenderla eseguendo un comando.

### Interfaccia

Tutto con i token di tema esistenti (`surface-raised`, `border-line`,
`--ink`, `--ink-muted`, `--brand`), chiaro e scuro. Il terminale resta su
sfondo scuro in entrambi i temi, come oggi. Estetica e dettagli secondo la
skill `frontend-design`, coerenti con lo stile attuale della chat.

**Pannello di lavoro** (evoluzione di `WorkspacePanel`, stessa posizione e
ridimensionamento):

- Aperto senza un pannello scelto mostra il **launcher** (come lo screenshot):
  Modifiche (con `+N` verde), Browser, File, Terminale, Chat laterale,
  Attività in background, ognuno con la scorciatoia a destra.
- Con un pannello aperto: intestazione con titolo, ritorno al launcher,
  schermo intero, chiudi.
- **Modifiche**: riepilogo `+N −M`, gruppi "Sandbox" e "File della chat";
  per file nome, `+` verde, `−` rosso; clic → diff a righe (riusa
  `chat-diff.ts` per i file della chat, diff unificato git per la sandbox).
- **File**: albero del workspace della sandbox con anteprima in sola
  lettura; sotto, gli Output della chat (vista esistente).
- **Terminale**: sul desktop resta il PTY esistente; sul web la nuova vista a
  righe (cronologia dei comandi con etichetta Tu/AI, output in streaming,
  exit code, Stop per comando, campo di input con ↑/↓ per la cronologia).
  Utente senza piano: messaggio e link ai piani. Funzione spenta: messaggio
  neutro.
- **Attività in background**: sotto-agenti (vista Sessioni esistente) +
  comandi in background della sandbox.
- **Chat laterale**: apre `SideChatPanel` con il contesto della
  conversazione (citazione vuota consentita).
- **Browser**: solo desktop.
- Ambiente e connettori completi restano raggiungibili dalla sezione Ambiente
  della barra laterale ("Dettagli").

**Barra laterale destra "Riepilogo"** (nuova colonna stretta, ~300px, solo da
`lg` in su; si apre/chiude con un pulsante nell'intestazione della chat):

- Sezioni, ordine iniziale: **Ambiente** (sandbox: stato, tempo rimasto,
  Spegni; sul desktop cartella e branch), **Attività in background**
  (elementi vivi, clic → pannello), **Connettori** (integrazioni collegate e
  "Collega", come la vista esistente), **Modifiche** (`+N −M`, clic → pannello).
- Ogni sezione: maniglia per trascinarla, menu con Sposta su/giù (accessibile
  da tastiera) e Nascondi. In fondo "Personalizza" per mostrare le sezioni
  nascoste e ripristinare l'ordine.
- Ordine e visibilità salvati in `localStorage` (chiave in
  `preference-keys.ts`).

**Scorciatoie** (Ctrl su Windows/Linux, ⌘ su macOS; confronto su
`event.code`; ignorate dentro campi di testo tranne quelle con Shift):

| Pannello | Tasti |
|---|---|
| Modifiche | Ctrl+Shift+D |
| Browser | Ctrl+Shift+B (solo desktop) |
| File | Ctrl+Shift+F |
| Terminale | Ctrl+\\ |
| Chat laterale | Ctrl+ò (`code` = Semicolon; l'etichetta mostra il tasto del layout se disponibile) |
| Attività in background | nessuna |

Su mobile il pannello si apre a schermo intero e la barra laterale non c'è.

### Testi

Tutti i testi nuovi in `src/lib/i18n/chat-tools.ts` per le 5 lingue
(it, en, es, de, fr).

## Vincoli

- Next.js 16 con cambiamenti incompatibili: leggere
  `node_modules/next/dist/docs/` prima di scrivere route e codice server.
- Deploy di produzione immediato da `main`: con `AGENT_SANDBOX` spento il
  deploy è innocuo. Prima del push avvisare l'utente di: nuova variabile
  `AGENT_SANDBOX`, nuova dipendenza `@vercel/sandbox`, servizio Vercel
  Sandbox a consumo, controllo del piano Vercel (Hobby: 45 min/sessione e 10
  sandbox in contemporanea per tutto l'account; Pro: 24h e 10.000).
- Nessuno script SQL Supabase: nessun dato nuovo nel database.
- Typecheck, lint, test e build verdi prima del push.

## Test

Unità (vitest): derivazione e validazione del nome sandbox; confinamento dei
percorsi; parsing di `git diff --numstat`/`status --porcelain`; reducer dello
store del terminale (eventi SSE → righe); ordine/visibilità delle sezioni;
riconoscimento delle scorciatoie; regole di accesso (piano/admin/ghost/demo/
interruttore). Verifica manuale in locale nel browser con la sandbox vera
(serve `vercel env pull`).

## Lasciato al costruttore

Struttura interna dei componenti, animazioni, dove tenere l'elenco dei
comandi in background, dettagli del rate limit, formato esatto degli
eventi oltre ai campi elencati.
