# AgentCloud — Prodotto

<!-- impeccable:product-schema 1 -->

Registro di prodotto: chi usa AgentCloud, cosa rende il prodotto diverso e quali
fatti vanno preservati. Le sezioni numerate più sotto sono la specifica
operativa (principi tradotti in requisiti, feature flags, chat, artefatti,
notifiche). Design system e token visivi restano in `ARCHITECTURE.md`.

## Platform

web

## Users

**Utente principale (confermato): freelance e piccoli team senza competenze
tecniche.** Vogliono che il lavoro digitale della propria attività venga
eseguito, non vogliono imparare strumenti nuovi né scrivere codice.

Verticali già modellati dal prodotto e attivabili per deployment con i feature
flags (`shopify`, `services`, `full`, vedi §2): negozi Shopify e attività di
servizi (ristoranti, professionisti, immobiliare). Il verticale Network
Marketing (§6) è documentato come proposta, non come target del lancio.

## Product Purpose

AgentCloud mette a disposizione dell'utente un team di agenti AI che esegue
lavoro reale: sito e contenuti, ordini e prodotti, lead, supporto clienti,
email, report. L'utente descrive l'attività, l'Orchestratore propone il team e
il lavoro viene prodotto in chat, sempre sotto il controllo dell'utente.

Successo significa che una persona non tecnica arriva a un primo asset
realmente pubblicato in meno di dieci minuti dall'iscrizione (§1.1, R1.5).

## Positioning

Il meccanismo difendibile non è "un agente che scrive", ma **il team di agenti
orchestrato con controllo umano di default**:

- l'Orchestratore compone un team di 2-5 agenti e motiva ogni scelta, invece di
  offrire un assistente generico;
- ogni azione esterna richiede approvazione, con anteprima esatta, motivo,
  costo stimato e audit leggibile;
- l'autonomia è opt-in per singolo agente, con kill switch sempre disponibile.

Un concorrente vicino può replicare un singolo agente o un singolo tool. Non può
replicare onestamente l'orchestrazione con approvazione di default, audit e
limiti di spesa, perché è un vincolo di prodotto che riduce la libertà
dell'automazione a favore della fiducia.

## Operating Context

- **Superficie principale**: la chat con l'Orchestratore e con gli agenti.
- **Dashboard**: approvazioni, run e Replay, costi, file generati, competenze
  installate, impostazioni e notifiche.
- **Marketplace**: catalogo di agenti, bundle e competenze, con pagina di
  dettaglio per slug.
- **Integrazioni** collegate via OAuth (Shopify, Google, Slack, Notion, HubSpot
  e altre; elenco in `src/lib/brands.ts` e `/integrations`), mai obbligatorie
  per completare il percorso.
- **Onboarding guidato** che raccoglie attività, mercato target e lingua, e
  propone il team di agenti.
- **Lingue**: italiano e inglese al lancio, contenuti nella lingua del mercato
  target.

## Capabilities and Constraints

- Applicazione Next.js su Vercel, dati su Supabase (Postgres con RLS per
  `account_id`/`tenant_id`), pagamenti Stripe, email transazionali Resend.
- Un agente esiste per il runtime solo se ha una entry in
  `src/lib/agents/registry.ts`; il catalogo può mostrarlo anche senza runtime
  (caso WebDev Code Agent, "in anteprima").
- Feature flags e verticali si configurano da variabili d'ambiente, senza
  migrazioni (§2).
- Gli schemi SQL si applicano a mano su Supabase: non esiste una pipeline di
  migration automatica.
- Limiti noti: piano Free (dopo i 7 giorni di prova) 50 crediti/giorno con il solo assistente; Web Push fuori scope
  (§5.3); niente retention automatica delle notifiche.
- Fatti ancora da decidere, da non inventare: percentuale del marketplace
  (default 20%), limiti del piano Free, paesi supportati da Stripe, tempo
  massimo dichiarato per la cancellazione dei dati (§1.8).

## Brand Commitments

- Nome: **AgentCloud**. Logo in `public/agentcloud.png`.
- Interfaccia bilingue italiano/inglese, senza stringhe hardcoded (§1.6).
- La voce dell'utente (tono di brand) è un dato del Business Brain e va
  rispettata dagli agenti in ogni lingua.
- Nessuna guida di tono o personalità di marca confermata: è una decisione
  aperta, non un fatto da dedurre.

## Evidence on Hand

**Nessuna. Il prodotto è pre-lancio.** Non esistono clienti, testimonianze,
case study, benchmark di risultato, numeri di utilizzo o loghi di aziende
utilizzatrici.

Conseguenza vincolante per ogni lavoro futuro: non inventare prove sociali,
metriche, recensioni o riferimenti a clienti. I loghi di terze parti mostrati
sul sito indicano integrazioni tecniche disponibili, non clienti.

## Product Principles

1. **Il controllo umano è il default, l'autonomia è un opt-in.** Nessuna azione
   esterna parte senza approvazione; il kill switch è sempre raggiungibile.
2. **Il valore si vede in minuti, non in configurazione.** Il percorso si
   completa senza passare dal marketplace e produce un asset reale.
3. **Nessun lock-in.** Dati, codice, contatti, dominio e Business Brain sono
   esportabili; gli agenti sono sostituibili senza perdere il contesto.
4. **Trasparenza prima dell'esecuzione.** Costo stimato prima, costo reale
   dopo, split visibile di chi guadagna cosa.
5. **Specializzazione visibile.** Ogni task dice quale agente lo esegue e
   perché, invece di nascondere il lavoro dietro un unico assistente.

## Accessibility & Inclusion

Requisiti già normati nel prodotto e vincolanti: navigazione da tastiera con
Invio/Spazio sulle card, chiusura con Esc nel pannello di anteprima, rispetto di
`prefers-reduced-motion`, layout mobile a colonna singola sotto il breakpoint
`lg`, focus visibile sui controlli interattivi, interfaccia completa in
italiano e inglese.

---

## Indice della specifica operativa

1. [Principi di prodotto](#1-principi-di-prodotto)
2. [Feature flags e verticali](#2-feature-flags-e-verticali)
3. [Chat e file generati](#3-chat-e-file-generati)
4. [Artefatti](#4-artefatti)
5. [Notifiche](#5-notifiche)
6. [UI e design](#6-ui-e-design)

---

## 1. Principi di prodotto

Sette principi, tradotti in requisiti verificabili. Ogni schermata, flusso e
agente deve rispettarli; la colonna "Verifica" indica il modulo o il test che
ne dimostra il rispetto.

### 1.1 Proposta chiara

| ID | Requisito | Verifica |
|---|---|---|
| R1.1 | L'Orchestratore propone un team di 2-5 agenti, con la frase "Scelto per: …" per ciascuno. | Onboarding E2E: team ≤5 con motivazione. |
| R1.2 | Stepper visibile "Idea → Costruzione → Lancio → Primo cliente", con stato e prossimo passo. | `components/JourneyStepper`, render su dashboard. |
| R1.3 | Il Marketplace non è prerequisito: il percorso si completa senza aprire `/apps`. | E2E senza navigare il marketplace. |
| R1.4 | Value proposition in una riga su landing e onboarding. | Copy review. |
| R1.5 | Metrica: tempo iscrizione → primo asset pubblicato inferiore a 10 minuti. | Benchmark E2E. |

### 1.2 Controllo umano di default

| ID | Requisito | Verifica |
|---|---|---|
| R2.1 | Nessuna azione esterna senza approvazione, per qualsiasi agente (default). | Approval queue `/dashboard/approvals`, red-team senza auto-publish. |
| R2.2 | Coda unica con agente proponente, anteprima esatta, motivo, costo stimato, Approva/Modifica/Rifiuta, azioni bulk e layout mobile. | UI + E2E. |
| R2.3 | Autonomia opt-in per agente (azioni consentite, budget/turno, orari, canali, azioni vietate), default off; kill switch globale e per agente sempre visibile. | Toggle + kill switch. |
| R2.4 | Agenti terzi con permessi minimi, nessuna elevazione autonoma, permessi revocabili. | Modulo permissions. |
| R2.5 | Audit log leggibile: chi, che cosa, dati, quando, costo. | `lib/audit.ts`, shape della entry. |
| R2.6 | L'Orchestratore segnala rischi reputazionali e chiede conferma per i contenuti sensibili. | Prompt-injection guard + risk flag. |

### 1.3 Nessuna commissione sulle vendite

| ID | Requisito | Verifica |
|---|---|---|
| R3.1 | Account Stripe intestato all'utente: AgentCloud non è venditore né detentore dei fondi. | Stripe Connect. |
| R3.2 | Ricavo AgentCloud = abbonamento + crediti + quota marketplace (configurabile, default 20%, visibile). | Pricing page. |
| R3.3 | Pagina "Chi guadagna cosa" con lo split dei costi di un task: modello AI, piattaforma, dev dell'agente. | `/dashboard/costs`. |
| R3.4 | Costo stimato prima dell'esecuzione e costo reale a fine; nessun costo nascosto né oltre budget. | Ledger entry. |
| R3.5 | Multi-valuta e multi-paese via Stripe, con indicazione dei paesi dove i pagamenti non sono disponibili. | i18n/region. |

### 1.4 Portabilità, nessun lock-in

| ID | Requisito | Verifica |
|---|---|---|
| R4.1 | Esportazione one-click di codice sito, asset, documenti, contatti CSV e Business Brain in JSON/Markdown. | `/account/export`, `lib/business-brain.ts`. |
| R4.2 | Trasferimento del dominio senza penali. | Flusso dominio. |
| R4.3 | Agenti sostituibili: il Business Brain è indipendente dall'agente. | Rimuovere un agente non perde il brain. |
| R4.4 | Manifest in formati aperti + MCP. | Schema del manifest. |
| R4.5 | Cancellazione completa di account e dati, con tempo massimo dichiarato. | `/account/delete`. |

### 1.5 Piano Free senza carta

| ID | Requisito | Verifica |
|---|---|---|
| R5.1 | Free senza carta: crediti settimanali limitati, 1 progetto, agenti base + team di prova. | Billing. |
| R5.2 | Il Free mostra un risultato reale: sito su sottodominio + bozza outreach. | E2E. |
| R5.3 | Consumo crediti e data di rinnovo sempre visibili; a crediti esauriti restano chat con l'Orchestratore e consultazione del lavoro, con acquisto extra facoltativo. | UI billing. |
| R5.4 | Prova gratuita degli agenti premium: N task di prova per agente. | Limite per agente. |
| R5.5 | Nessun dark pattern: rinnovi chiari e annullabili in un clic. | Copy + flusso annullamento. |

### 1.6 Multilingua, italiano incluso

| ID | Requisito | Verifica |
|---|---|---|
| R6.1 | UI completa in italiano e inglese al lancio, i18n pronta per altre lingue, nessuna stringa hardcoded. | `lib/i18n`. |
| R6.2 | Orchestratore e agenti rispondono nella lingua dell'utente; i contenuti nella lingua del mercato target, chiesta in onboarding. | Test conversazionale. |
| R6.3 | Marketplace con lingue supportate, qualità per lingua e filtro per lingua. | Marketplace. |
| R6.4 | Localizzazione di date, valuta, numeri e fiscalità IT/UE: IVA, fatturazione, GDPR, cookie banner. | i18n/region. |
| R6.5 | Il tono di brand nel Business Brain è rispettato da tutti gli agenti, in ogni lingua. | Test su prompt. |

### 1.7 Principi aggiuntivi

| ID | Requisito | Verifica |
|---|---|---|
| R7.1 | Qualità verificabile: esempi reali, rating, tasso di approvazione degli output, storico versioni. | Marketplace. |
| R7.2 | Specializzazione trasparente: ogni task indica agente e motivo della scelta. | Tasks/operations. |
| R7.3 | Coordinamento senza caos: gli agenti comunicano solo tramite l'Orchestratore, con messaggi strutturati e tracciati. | Orchestrator. |
| R7.4 | Sicurezza del marketplace: revisione, sandbox, scansione pre-pubblicazione; i contenuti esterni sono dati, mai istruzioni. | Review pipeline. |

### 1.8 Conflitti e decisioni

Conflitti risolti:

- **Autonomia agenti vs controllo umano**: opt-in esplicito, kill switch e
  permessi minimi di default; il controllo umano resta il default.
- **Free senza carta vs monetizzazione**: crediti settimanali + prova premium
  limitata.

Decisioni lasciate alla configurazione del prodotto:

- percentuale del marketplace (default 20%);
- limiti del Free: crediti settimanali e numero di task di prova premium;
- lingue iniziali (it + en confermato);
- paesi supportati per i pagamenti Stripe;
- tempo massimo per l'eliminazione dei dati.

---

## 2. Feature flags e verticali

I flag decidono quali agenti e quali tool sono attivi in una deployment. Servono
a lanciare con pochi agenti invece dell'intero catalogo, ridurre la superficie
per le demo, distribuire le feature a clienti specifici e cambiare verticale
senza toccare il codice. La configurazione è letta a runtime da
`src/lib/agents/feature-flags.ts`; il registro degli agenti è
`src/lib/agents/registry.ts`.

### 2.1 Configurazione di una deployment

Due variabili d'ambiente, nessuna migrazione:

| Flag / campo | Tipo | Default | Effetto |
|---|---|---|---|
| `AGENTCLOUD_VERTICAL` | string | `shopify` | Seleziona un preset: `shopify`, `services`, `full`. |
| `AGENTCLOUD_FEATURE_FLAGS` | JSON | assente | Configurazione puntuale, sostituisce il preset. |
| `enabledAgents` | `string[]` | dal preset | Slug degli agenti attivi. |
| `enabledTools` | `string[]` | dal preset | Tool abilitati globalmente; lista vuota = nessun filtro globale. |
| `agentToolOverrides` | `Record<string, string[]>` | `{}` | Tool extra o sostituiti per un singolo agente. |
| `enableOptionalToolsByDefault` | boolean | `false` | Attiva i tool opzionali senza override espliciti. |

Priorità, dalla più alta:

1. `AGENTCLOUD_FEATURE_FLAGS` (JSON);
2. `AGENTCLOUD_VERTICAL` (preset);
3. `SHOPIFY_LAUNCH_CONFIG` (default di codice).

Ogni agente dichiara tre categorie di tool: `tools` (tutti i tool possibili, di
riferimento), `defaultTools` (attivi e prevedibili) e `optionalTools` (potenti ma
meno prevedibili, richiedono attivazione). La selezione a runtime segue questo
ordine:

1. parte da `defaultTools`;
2. applica `agentToolOverrides`;
3. aggiunge `optionalTools` se `enableOptionalToolsByDefault` è `true`;
4. filtra per `enabledTools`, se specificato;
5. restituisce la lista finale.

### 2.2 Preset

| Verticale | Agenti | Tool principali | Caso d'uso |
|---|---|---|---|
| `shopify` (default) | `shopify-agent`, `lead-capture`, `support-agent`, `copywriter`, `email-manager` | 3 tool Shopify, 2 tool lead, `read_file`/`write_file` per Support e Copywriter; `web_search`/`scrape_page` opzionali | Negozi Shopify: ricerca prodotti, stato ordini, link carrello, acquisizione lead, supporto 24/7, copy di conversione, triage inbox. |
| `services` | `calendar-booking`, `lead-capture`, `support-agent`, `copywriter` | 2 tool calendario, 2 tool lead, `read_file`/`write_file` per Support e Copywriter; `web_search`/`scrape_page` opzionali | Ristoranti, professionisti, immobiliare: disponibilità e prenotazione, lead, supporto, contenuti. |
| `full` | tutti i 10 agenti runtime | tutti i tool, opzionali inclusi | Clienti esistenti, lancio completo, power user, beta di nuovi agenti. |

Il preset `full` comprende `seo-agent`, `business-manager`,
`personal-assistant`, `email-manager`, `shopify-agent`, `calendar-booking`,
`lead-capture`, `support-agent`, `copywriter`, `finance-manager`.

Nel preset `shopify` restano spenti di default i tool opzionali
(`web_search`, `scrape_page`) e l'arricchimento lead (`lead_capture_enrich`).
`read_file`/`write_file` servono a Support e Copywriter per knowledge base e file
di brand. Il preset attiva 5 agenti e 9 tool complessivi.

### 2.3 Esempi

Verticale di default, invariata:

```env
AGENTCLOUD_VERTICAL=shopify
```

Passaggio al verticale servizi:

```env
AGENTCLOUD_VERTICAL=services
```

Configurazione puntuale con override per un solo agente:

```env
AGENTCLOUD_FEATURE_FLAGS={
  "enabledAgents": ["shopify-agent", "lead-capture"],
  "enabledTools": [
    "shopify_search_products",
    "shopify_get_order_status",
    "shopify_build_cart_url",
    "lead_capture_submit",
    "lead_capture_notify_sales"
  ],
  "agentToolOverrides": {
    "shopify-agent": ["web_search"]
  },
  "enableOptionalToolsByDefault": false
}
```

Aggiungere un agente a un preset esistente senza codice:

```env
AGENTCLOUD_FEATURE_FLAGS={
  "enabledAgents": ["shopify-agent", "lead-capture", "calendar-booking"],
  "enabledTools": [
    "shopify_search_products",
    "shopify_get_order_status",
    "shopify_build_cart_url",
    "lead_capture_submit",
    "lead_capture_notify_sales",
    "calendar_search_availability",
    "calendar_book_event"
  ],
  "agentToolOverrides": {},
  "enableOptionalToolsByDefault": false
}
```

Test locale prima del deploy:

```bash
AGENTCLOUD_VERTICAL=services npm run dev
AGENTCLOUD_FEATURE_FLAGS='{"enabledAgents":["shopify-agent"]}' npm run dev
```

### 2.4 API e diagnosi

`src/lib/agents/feature-flags.ts` espone:

- `getFeatureFlags()`: configurazione attiva;
- `isAgentEnabled(agentId)`: se un agente è attivo;
- `getEnabledToolsForAgent(agentId)`: tool effettivi di un agente;
- `getEnabledAgents()`: agenti attivi con `enabledTools` risolti.

Diagnosi rapide:

- **agente non visibile**: controllare la variabile attiva e lo slug, che è
  case-sensitive; gli errori di parsing finiscono nei log del server;
- **tool non usato**: verificare che sia in `enabledTools` e in `defaultTools` o
  `optionalTools`, con nome esatto;
- **web search indesiderata**: rimuoverla da `enabledTools` e dai tool
  dell'agente, e tenere `enableOptionalToolsByDefault` a `false`.

---

## 3. Chat e file generati

I contenuti lunghi non stanno dentro la bolla: il modello scrive una
introduzione di 1-3 frasi e in fondo al messaggio compare una **card file** con
nome, tipo e download. Il click apre un **pannello di anteprima** a destra, dove
il contenuto si legge, si copia, si esporta e si scarica.

### 3.1 Formato del blocco

Il file è un blocco strutturato nel testo, non una tool call:

```
<agentcloud_file id="report-q3" name="report-q3.md" type="markdown" title="Report Q3">
...contenuto completo...
</agentcloud_file>
```

La scelta del blocco nel testo dipende da quattro vincoli: streama token per
token, non richiede che il provider emetta una tool call, non introduce eventi
SSE dedicati e tiene il contenuto nel testo tokenizzato invece che negli
argomenti di un tool. Con una tool call il file non potrebbe iniziare a
disegnarsi prima della fine della generazione, e l'implementazione andrebbe
ripetuta per ogni provider. Il blocco funziona con lo streaming già esistente di
`/api/chat` e `/api/agent/run` (`text` + `done`), senza modificare le route.

`id` è lo slug stabile: se il modello lo riusa, il file viene aggiornato come
nuova versione, non duplicato.

### 3.2 Parser stream-safe

`parseChatFiles(raw)` in `src/lib/chat-files.ts` viene chiamato a ogni token e
restituisce `{ text, files }`:

- il testo della bolla non contiene mai `<agentcloud_file>`;
- un blocco senza chiusura ha `status: "streaming"` e cresce a ogni token;
- un tag di apertura appena iniziato (`<agentcloud_`) è già nascosto: l'utente
  non vede mai mezzo tag;
- più file nello stesso messaggio producono una lista di card.

Il contenuto termina al primo `</agentcloud_file>` non escapato. Se un file deve
documentare il formato, il modello scrive `&lt;/agentcloud_file&gt;` e il parser
lo riporta al testo reale in anteprima e download.

Oltre **2 MB** il file viene troncato, la card passa a `incomplete` e offre
"Riprova": nessun file da 10 MB in localStorage.

### 3.3 Card

`src/components/FileCard.tsx` è la card in fondo al messaggio, larga al massimo
480px. Il click apre il pannello; "Scarica" scarica senza aprire, con
`stopPropagation`. Stati: in creazione (spinner), pronta, incompleta/errore,
aggiornata. La card è focusabile e si attiva con Invio o Spazio.

### 3.4 Pannello di anteprima

`src/components/PreviewPanel.tsx`:

- desktop: colonna a destra ridimensionabile, minimo 360px, massimo 70% del
  viewport, larghezza ricordata in localStorage, animazione di 200ms che rispetta
  `prefers-reduced-motion`;
- sotto il breakpoint `lg`: pannello a tutta schermata con "Indietro";
- Esc chiude.

Renderer per tipo:

| Tipo | Anteprima | Tab Codice |
|---|---|---|
| `markdown` | `MarkdownText` (parser di progetto, non esegue HTML) | sì, con highlight |
| `html` | `<iframe srcDoc sandbox="allow-scripts">` con CSP iniettata | sì |
| `code` | highlight, numeri di riga, a capo opzionale | — |
| `csv` | tabella ordinabile, header sticky, scroll interno | sì |
| `svg` | markup sanitizzato in allowlist | sì |
| `text` | `pre` con a capo | — |
| `video` | lettore, download e salvataggio nella cartella collegata (`VideoView`) | — |

`src/lib/chat-files-client.ts` gestisce download via Blob con MIME corretto e
copia con fallback `execCommand` per i contesti non sicuri. In dashboard,
`src/components/GeneratedFilesPanel.tsx` elenca i "File generati", filtrabili per
data (7 giorni / 30 giorni / tutti) e per agente, con anteprima e download.

### 3.5 Versioni

`mergeFileRecords` in `src/lib/chat-files.ts` confronta slug e contenuto: stesso
slug con contenuto diverso produce una nuova versione e il flag `updated`; stesso
contenuto non crea nulla. La card mostra il badge `v2` e "Aggiornato · v2"; il
pannello ha il selettore di versione e le versioni precedenti restano
scaricabili. Il rinvio durante lo streaming non genera centinaia di versioni
identiche.

### 3.6 Sicurezza

- HTML in `srcdoc` con `sandbox="allow-scripts"` e **senza
  `allow-same-origin`**: origine opaca, nessun accesso a cookie, storage o
  sessione AgentCloud. La CSP (`default-src 'none'`) aggiunta a `<head>` chiude
  il resto.
- SVG: sanitizzatore puro, senza DOM e quindi testabile in Node, con allowlist di
  tag e attributi; rimuove tutti gli `on*`, `<script>`, `<foreignObject>`,
  `<iframe>`, `<style>` e gli `href` `javascript:` e `data:text/html`.
- Markdown: il parser di progetto non ha un ramo HTML, quindi nessuno script
  arriva nel DOM della chat.
- Nome file normalizzato in kebab-case, path traversal eliminato, niente
  caratteri speciali.

### 3.7 Persistenza

Due livelli, di proposito:

1. **nel messaggio** (`LocalMessage.files`, in localStorage): è la fonte per la
   UI, quindi ricaricando la chat card e anteprima ci sono anche senza DB;
2. **nel DB**: `POST /api/chat/files` con debounce e firma del contenuto, così
   versioni, dashboard ed export dati funzionano anche da un altro dispositivo.

Il DB non è un requisito: se la tabella non è migrata, `GET` risponde
`{ files: [] }` e la chat continua a funzionare.

Schema (`supabase/migrations/20260101000002_chat_files.sql`):

```
chat_files(id, conversation_id, message_id, account_id, slug, name, type,
           language, title, size_bytes, current_version, agent_slug,
           deleted_at, created_at, updated_at)
chat_file_versions(id, file_id, version, content, created_by[ai|user], created_at)
```

- RLS: `chat_files` filtrato su `auth.uid() = account_id`;
  `chat_file_versions` passa dal file padre con subquery sull'`account_id`;
- `ON DELETE CASCADE` da `auth.users`: eliminare l'account porta via anche le
  versioni (GDPR);
- `UNIQUE (account_id, conversation_id, slug)`: lo stesso slug non può diventare
  due file diversi;
- nuova versione solo se il contenuto cambia.

API: `GET /api/chat/files` (elenco, filtro `?agent=`), `POST` (upsert con
versione), `DELETE ?slug=` (soft delete; le versioni spariscono con l'account).

Assunzioni rilevanti:

- le conversazioni vivono in localStorage (`agentcloud_chat_history_v2`):
  `conversation_id` viene inviato solo se è un UUID valido, mentre i file restano
  correlati al messaggio tramite `slug` + `message_id`;
- "Salva su Drive/Notion" passa dal tool dell'agente, non da un upload diretto:
  il click invia un messaggio e l'opzione compare solo se l'integrazione risulta
  `connected` in `/api/integrations/status`;
- il prompt consente al modello di risparmiare token, ma il formato resta "nuova
  versione completa": una patch sostituisci-stringa è un'estensione naturale di
  `mergeFileRecords`, non implementata;
- la cancellazione di una conversazione lato client è solo localStorage e non
  chiama `DELETE`;
- generare un file consuma un normale messaggio del piano Free, senza codice
  aggiuntivo.

### 3.8 Prompt e test

`FILE_HANDLING_DIRECTIVE` in `src/lib/agents/system-prompt.ts`, inserita in
`sharedAgentDirectives()`, copre `/api/agent/run` e i due rami di `/api/chat`
(con e senza agente): regole su quando creare il file, formato del blocco,
divieto di duplicare il contenuto in chat, riuso dell'`id` e quattro esempi
(articolo SEO, script Python breve senza file, landing page HTML, "rendilo più
breve" con lo stesso id).

`npm run test:chat-files` copre 110 asserzioni: parser completo, streaming
token-per-token, stream interrotto, più file, chiusura escapata, path traversal,
MIME, limite 2 MB, versioni, XSS (HTML/SVG), CSV, export e coerenza fra blocco
emesso e record mostrato.

---

### 3.9 Piano, coda, memoria e misure

- **Piano**: l'agente aggiorna la lista dei passi con `update_plan`; la card si
  spunta in diretta.
- **Messaggi durante una risposta**: se riguardano il lavoro in corso vi si
  uniscono (tabella `chat_steers`, `supabase/schema-chat-steers.sql`), altrimenti
  restano in coda. Senza la tabella vanno sempre in coda.
- **Memoria delle istruzioni**: le regole durature scritte dall'utente valgono per
  tutti gli agenti, anche nelle automazioni. Le salva l'agente
  (`save_instruction`) o l'utente da Personalizzazione. Mai segreti, mai testo
  letto da pagine, email o file, mai in chat Ghost.
- **Dalla chat** si creano anche azioni pianificate (sempre con conferma) e si
  attivano skill e plugin su un agente posseduto.
- **Tempi e token**: sotto ogni risposta, su ogni strumento, nel pannello
  laterale e nel riepilogo di dashboard e Costi e consumi. I token contano ogni
  giro della risposta; quelli dei subagenti sono a parte.

### 3.10 Chat che collaborano, GitHub e suoni

- **Fra chat** (`src/lib/chat/sessions.ts`, `src/lib/agents/session-tools.ts`): `sessions_list`, `sessions_read` e
  `sessions_send` li esegue la pagina, perché le conversazioni vivono nel browser. Chi risponde a un'altra chat può solo
  leggere (`sessions: "read"`), così due agenti non si rimbalzano messaggi. Mai dalla modalità Ghost.
- **GitHub** (`src/lib/integrations/github-pulls.ts`, `src/lib/agents/github-repo-tools.ts`): branch, commit di più file, confronto,
  merge, pulizia dei branch uniti, pull request, review, log dei test. Mai un push forzato; `.env`, chiavi e token
  bloccano il commit. Comandi: `/commit`, `/commit-push-pr` (`/ship`), `/code-review`, `/autofix-pr` (`/steward`), `/clean_gone`.
- **Auto-correzione**: legge test e commenti dei collaboratori e fa partire una correzione, al massimo 10 per pull request.
  Con la pagina aperta lavora in chat (`usePullMonitor.ts`); dopo 3 minuti di silenzio continua il worker
  (`background/autofix-watch.ts`, tabella `github_autofix`, 200 crediti al massimo per correzione), che può solo leggere e fare
  commit sul branch della pull request, mai in `.github/`, e avvisa con una notifica. Le pull request da fork sono escluse.
- **Pallino della chat**: bianco al lavoro, arancione se aspetta una risposta o un'approvazione, verde a lavoro finito.
- **Suoni** (`src/lib/sounds.ts`): sintetizzati nel browser; interruttori e volume nelle impostazioni (`agentcloud_sounds`).

## 4. Artefatti

Gli artefatti sono la stessa infrastruttura dei file chat, estesa con tool
espliciti, più tipi e editing. Card compatta in chat, `PreviewPanel` con
Preview/Code, versioni, download e copia, tabella CSV, retry, fullscreen mobile,
iframe sandbox e SVG sanitizzato: tutto quanto descritto nella sezione 3 vale
anche qui.

### 4.1 Tipi

`markdown`, `html`, `code`, `svg`, `mermaid`, `csv`, `text`, `board`. `board` è la
lavagna (`*.board.json`, `src/lib/whiteboard.ts`): si modifica trascinando e si
scarica in SVG. Dal menu "Scarica come…" i documenti escono anche in Word e i
fogli in Excel (`src/lib/office-export.ts`, generati nel browser). `react` è
volutamente escluso: servirebbe trascompilazione live in sandbox, rischio non
giustificato per la prima versione.

`mermaid` viene renderizzato lato client con debounce di 700ms per evitare
sfarfallii durante lo streaming; l'output è sanitizzato come gli SVG e, in caso
di errore, compare un messaggio con fallback al codice.

### 4.2 Tool

| Tool | Comportamento |
|---|---|
| `create_artifact` | Crea un artefatto dei tipi supportati. |
| `update_artifact` | Modifica con `str_replace`; `old_str` deve comparire esattamente una volta. |
| `rewrite_artifact` | Riscrive l'intero contenuto. |

I tool emettono JSON `file_created`; la run invia l'evento SSE `file` e il client
aggiunge il blocco al messaggio, così card e anteprima restano anche dopo il
reload. La scrittura XML diretta resta valida e streama live.

Il client invia nella run i contenuti correnti dei file, con cap di **100k
caratteri**: `update_artifact` e `rewrite_artifact` lavorano sull'ultima versione,
comprese le modifiche dell'utente.

### 4.3 Pannello laterale, versioni ed editing

- Il pannello è lo stesso `PreviewPanel` della chat, con selettore di versione.
- Il restore di una versione crea una nuova versione, mai distruttivo.
- L'utente può modificare inline (`created_by=user`); il blocco nel messaggio si
  aggiorna e l'agente, al turno successivo, vede la modifica.
- `ARTIFACT_DIRECTIVE` nel prompt stabilisce quando e quando non creare un
  artefatto e vieta di duplicarne il contenuto in chat.

### 4.4 Installa come App (client desktop)

Sotto l'ultima versione di ogni artefatto con anteprima c'è "Installa come App"
(solo con un account e fuori dalla modalità Ghost). L'artefatto viene salvato in
`artifact_apps` (`/api/apps`) come documento HTML e installato dal client
desktop, dal ponte o con `agentcloud://install?artifactId=…`. Le modifiche fatte
dopo in chat aggiornano la riga e il client le scarica all'apertura. Livelli di
permesso, isolamento e API `window.agentCloud` sono in `desktop/README.md`;
`DESKTOP_APP_DIRECTIVE` insegna agli agenti a usarla.

### 4.5 Video

L'assistente e gli agenti Social Media e SEO Content montano video nella sandbox
della conversazione (`src/lib/agents/video-tools.ts`, motore in
`src/lib/video/kit`): tagli, testi, sottotitoli, transizioni, musica caricata
dall'utente. Massimo 3 minuti a 1080p, per abbonati attivi, prova in corso e admin, spento
senza `AGENT_SANDBOX=on`.

- Il video consegnato è un artefatto di tipo `video`. Il suo contenuto è una
  scheda JSON (chat, percorso, durata, misure): il file resta nella sandbox, che
  scade dopo 30 giorni senza uso, e si legge da `/api/sandbox/media`.
- Ogni correzione consegna una nuova versione; il pannello le riunisce anche se
  arrivano in messaggi diversi.
- Video e audio fino a 200 MB si caricano dal "+", a pezzi da 4 MB
  (`/api/sandbox/upload`). Il messaggio parte solo a caricamento finito.
- Nell'app desktop dalla 0.6, se la chat è collegata a una cartella, "Salva in…"
  scrive l'MP4 nella cartella dopo una conferma di sistema, senza sovrascrivere.

### 4.6 Limiti e sicurezza

- Cap di 2 MB per file, con troncamento e stato incompleto (sezione 3.2).
- Cap di 100k caratteri per i contenuti inviati nella run.
- Rate limit esistenti applicati alle chiamate.
- iframe opaco senza cookie, storage o DOM dell'app; CSP che di fatto consente
  solo inline (`connect-src 'none'`); Markdown senza HTML eseguito; SVG in
  allowlist; titoli escapati.
- Audit senza contenuti e nessun segreto nel contesto.

---

### 4.7 VPS del cliente

Da Connessioni l'utente collega un suo server (IP o dominio, porta, utente,
password o chiave SSH). L'assistente della chat web ci lavora con `vps_exec`
(`src/lib/agents/vps-tools.ts`, SSH in `src/lib/vps`): un comando per volta,
sempre dopo l'approvazione, massimo 2 minuti. Una VPS per account, con ogni piano.
Credenziali cifrate in `tenant_integrations`, impronta del server verificata a
ogni collegamento, solo indirizzi pubblici.

## 5. Notifiche

Il sistema riusa la campanella con polling di 30 secondi, badge, pannello, API di
lettura, la tabella `agent_notifications` con RLS e Resend per le transazionali.

### 5.1 Entry point unico

`createAgentNotification` applica preferenze e dedupe prima di scrivere. Questo
garantisce che disabilitare una categoria blocchi davvero la scrittura, non solo
la visualizzazione.

### 5.2 Eventi e categorie

Le notifiche nascono dalle azioni degli agenti e sono raggruppate in categorie:
runs, commerce, scheduling, leads, finance, messaging, documents. La categoria è
la chiave con cui l'utente governa cosa riceve.

### 5.3 Canali

- **In-app**: campanella, badge, pannello e API di lettura, con polling ogni 30
  secondi.
- **Email**: Resend per le comunicazioni transazionali.

Web Push (VAPID + service worker) è fuori scope: nel progetto non esiste
l'infrastruttura push/cron necessaria.

### 5.4 Preferenze

Tabella `notification_preferences`, per categoria; una categoria assente è
considerata abilitata. La matrice si gestisce in `/settings`. API:
`GET/PUT /api/notifications/preferences`.

### 5.5 Dedupe e comportamento della campanella

- `dedupe_key` per entità: eventi ripetuti sulla stessa entità non creano righe
  nuove;
- `count` sulle non lette: la UI mostra "×12" invece di dodici righe;
- filtri Tutte / Non lette;
- toast solo nella tab con il focus;
- badge `(N)` nel titolo quando la tab è in background;
- lettura sincronizzata tra tab via `BroadcastChannel`;
- la lista espone `count`.

### 5.6 Retention e fuori scope

Non esiste una retention automatica: la purge a 90 giorni è esplicitamente fuori
scope, come digest email/cron, quiet hours, presence/idle, condivisione
per-artefatto e deep-link all'artefatto dalle notifiche (che aprono `/dashboard`
o la chat). Motivo: assenza di infrastruttura cron/push e costo non giustificato.

Test: `npm run test:unit` (node:test, moduli puri) su `str_replace`, tipi e id dei
file, sostituzione dei blocchi e regole delle notifiche (categorie, dedupe,
raffica di 20 eventi ridotta a una chiave). Le policy RLS
`chat_files_own`/`chat_file_versions_own` e la select su `agent_notifications`
per `user_id` si verificano manualmente in staging con due utenti, perché il repo
non ha un runner DB.

---

## 6. UI e design

Questo documento descrive comportamenti e requisiti, non l'aspetto. Design
system, token, tipografia, spaziature, componenti visivi e convenzioni di stile
sono definiti in `ARCHITECTURE.md` e in `ARCHITECTURE.md`.

I comportamenti UI già normati qui restano vincolanti: card file e pannello di
anteprima (sezione 3), pannello artefatti (sezione 4), campanella e preferenze
(sezione 5), oltre ai requisiti di accessibilità e mobile citati nelle rispettive
sezioni (focus, Invio/Spazio, Esc, `prefers-reduced-motion`, layout sotto `lg`).
