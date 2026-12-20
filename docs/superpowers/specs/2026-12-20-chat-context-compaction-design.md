# Compattazione del contesto della chat — design

Data: 2026-12-20 · Ramo: `feat/chat-context-compaction` (da `origin/main` ff8a6250)

## Perché

Le chat lunghe (soprattutto con la sandbox) rimandano a ogni messaggio tutta la
cronologia: prima o poi superano la finestra del modello e ogni messaggio costa
più del precedente. Serve la stessa idea di Claude Code: quando il contesto si
avvicina al limite, i messaggi vecchi diventano un riepilogo scritto dall'AI e il
modello riceve riepilogo + messaggi recenti. L'utente deve vedere quanto contesto
usa e quando è avvenuta una compattazione.

## Decisioni dell'utente (2026-12-20)

- Soglia automatica: **80%** della finestra del modello.
- Dopo la compattazione: **divisore "Conversazione compattata" con il riepilogo
  apribile, in sola lettura**; i messaggi vecchi restano visibili sopra.
- Ambito: **chat generica, agenti e Ghost**. In Ghost il riepilogo vive solo in
  memoria come il resto della chat. La compattazione nascosta a 4.000 token degli
  agenti non si usa più per la chat.
- Costo: i token del riepilogo **pesano sul pool / sull'uso registrato**, ma **non
  consumano un messaggio** della prova gratuita.

## Obiettivi / non obiettivi

- Obiettivi: compattazione automatica e manuale (`/compact`), indicatore del
  contesto con suddivisione, divisore nella chat, stesso comportamento per chat e
  agenti, Ghost senza tracce.
- Non obiettivi: riepilogo modificabile; scelta della soglia da parte dell'utente;
  conteggio esatto con il tokenizer del modello (si stima).
- Anti-obiettivi: un riepilogo rifatto a ogni messaggio (quello che succede oggi
  per gli agenti); perdere i messaggi dalla vista; un endpoint che diventi un LLM
  gratuito per chi non può più chattare.

## Approcci considerati

1. **Compattazione guidata dal browser (scelto).** Il browser possiede la
   cronologia: prima di inviare, se la stima supera l'80%, chiama un endpoint
   dedicato `/api/chat/compact`, salva il riepilogo come divisore nella
   conversazione e da lì in poi invia riepilogo + messaggi successivi. Il
   riepilogo si fa una volta sola e resta (localStorage; in Ghost solo memoria).
   Tocca poco `route.ts` (che un altro ramo sta modificando).
2. Compattazione dentro `/api/chat` durante la risposta, con un evento SSE che
   rimanda il riepilogo al browser. Una richiesta in meno, ma più codice nelle due
   route calde e la stessa logica duplicata in `agent/run`.
3. Compattazione solo lato server, senza stato (come oggi per gli agenti):
   scartata, rifà il riepilogo a ogni messaggio e l'utente non vede nulla.

## Design

**Finestra del modello** (`src/lib/llm/context-window.ts`): tabella per famiglia
di modello (Claude 200K, Qwen/Mistral/DeepSeek/GPT‑4o 128K, Gemini 1M…), default
128K; override facoltativo con `LLM_CONTEXT_WINDOW` (non serve impostarla).

**Misura** (server): l'evento `done` di `/api/chat` e `/api/agent/run` porta
`context: { window, system, tools }` — token stimati del prompt di sistema e delle
definizioni degli strumenti di quel turno (4 caratteri ≈ 1 token, come
`estimateTokens`). Il browser salva l'ultimo valore sulla conversazione.

**Stima** (browser, funzione pura testata): usato = system + tools + riepilogo +
messaggi dopo l'ultimo divisore + messaggio da inviare. Percentuale = usato /
finestra.

**Compattazione** (browser, in `sendMessage` prima di costruire la cronologia):
se usato ≥ 80% e ci sono abbastanza messaggi, si riassumono tutti tranne gli
ultimi 4 (riepilogo precedente compreso). Divisore `systemKind: "compact"` subito
dopo l'ultimo messaggio riassunto, con il testo del riepilogo e il numero di
messaggi. Alle API: i messaggi dopo il divisore; il riepilogo viaggia in un campo
`contextSummary` che il server mette nel prompt di sistema come blocco di dati
delimitato (non istruzioni), come già fa `agent/run`. Se il riepilogo fallisce si
invia come prima (meglio lungo che perso) e si mostra un avviso discreto.

**`/api/chat/compact`**: POST `{ messages, ephemeral, model? }` →
`{ summary, usage }`. Riusa `createLlmConversationSummarizer` con un budget più
ampio (riepilogo fino a ~600 parole; trascrizione limitata a una parte della
finestra, tenendo la parte più recente). Accesso: stesse regole della chat
(abbonato con pool disponibile, oppure piano gratuito ancora attivo), rate limit
per utente/IP, `recordUsage` dei token ma **niente `consumeFreeUsage`**. In Ghost:
niente log di audit, niente cache.

**Agenti**: il browser compatta prima del ciclo degli agenti, quindi vale anche
per loro; `agent/run` salta la `ShortTermMemory` quando la richiesta arriva dalla
chat (porta `contextSummary` o `clientCompaction: true`). Gli altri chiamanti
(widget pubblico, WhatsApp, API v1) restano come oggi.

**Interfaccia**:
- Indicatore piccolo (anello + %) vicino al compositore; al clic apre la sezione.
- Nuova sezione **Contesto** nella barra Riepilogo: "Uso pari al X%", token usati
  sul limite, barra suddivisa (messaggi, riepilogo, prompt di sistema,
  strumenti), "Compattazione automatica all'80%", pulsante "Compatta ora".
- Divisore nella chat: "Conversazione compattata · N messaggi riassunti", si apre
  e mostra il riepilogo. Durante la compattazione: "Compattazione in corso…".
- Slash command `/compact` (it `/compatta`, es `/compactar`, de `/kompaktieren`,
  fr `/compacter`).
- Testi in `src/lib/i18n/chat-tools.ts` (it, en, es, de, fr).

## Lasciato a chi costruisce

Posizione esatta dell'indicatore nel compositore, stile del divisore (in linea
con quello del cambio agente), soglia minima di messaggi per `/compact`.

## Da dire all'utente prima del push

Nessuno script SQL, nessun invio a utenti reali. Variabile d'ambiente nuova solo
facoltativa (`LLM_CONTEXT_WINDOW`).
