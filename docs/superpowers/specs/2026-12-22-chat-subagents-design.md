# Subagenti nella chat — design

## Perché
L'agente con cui si chatta deve poter dividere un compito: dà ordini a uno o
più subagenti (copie di se stesso), che lavorano in parallelo in background.
L'utente li vede nel pannello a destra (chi lavora, su cosa, in che stato, con
quale risultato) e il loro risultato torna all'agente principale, che lo usa
per rispondere.

## Da dove si parte
Una prima versione esiste già (`spawn_subagent` / `subagent_wait`,
`src/lib/workspace/subagents.ts`, scheda "Attività in background"), ma:
- funziona solo nell'assistente generico (`/api/chat`): con un agente del
  catalogo la chat usa `/api/agent/run`, che non conosce i subagenti;
- i subagenti non sono legati alla conversazione (si vedono in tutte le chat);
- non hanno un limite di passi né di crediti, e i giri prima di una pausa non
  vengono conteggiati;
- l'attesa dell'agente principale può superare i 5 minuti del token di
  ripresa, e il turno fallisce;
- lo Stop della chat non li ferma; ricaricando la pagina spariscono;
- il pannello non è raggiungibile su mobile e i testi sono in 5 lingue su 15.

## Approcci considerati
1. **Completare l'orchestrazione nella pagina (scelto).** Ogni subagente è una
   run normale della stessa route dell'agente principale, con `subagent: true`.
   Approvazioni, strumenti del desktop e conteggio dei crediti passano dallo
   stesso codice dell'agente principale; lo stato in tempo reale è già nel
   browser. Nessuna tabella nuova, nessuna variabile d'ambiente.
2. Orchestrazione nel server dentro la richiesta principale. Scartato: le
   approvazioni e gli strumenti dell'app desktop hanno bisogno del client a
   metà run, la richiesta ha 300 secondi in tutto e lo stato per subagente
   andrebbe multiplexato in un solo stream.
3. Run in background (`agent_runs` + worker, come `delegate_to_agent`).
   Scartato: il risultato non torna nel turno della chat, servono tabelle
   nuove e le approvazioni vivrebbero fuori dalla chat.

## Comportamento
- **Chi può delegare:** l'assistente generico e la chat con un solo agente del
  catalogo, per chi ha un account. Mai la demo della home, mai gli ospiti, mai
  i turni con più agenti insieme (come per `ask_user`).
- **Cos'è un subagente:** una copia dell'agente con cui si sta chattando:
  stessa route, stesso agente, stessi strumenti e file. Non vede la
  conversazione: riceve solo le istruzioni scritte dall'agente principale.
  Non può fare domande all'utente e non può creare altri subagenti (lo decide
  il server).
- **Strumenti:** `spawn_subagent` (avvia e torna subito con l'id) e
  `subagent_wait` (raccoglie i report). L'attesa dura al massimo 4 minuti per
  giro, sotto la scadenza del token: se qualcuno lavora ancora, l'agente
  principale richiama `subagent_wait`.
- **Limiti** (`src/lib/agents/subagent-limits.ts`):
  - 3 subagenti al lavoro insieme per conversazione, 6 per messaggio;
  - 8 giri di strumenti per subagente;
  - 50 crediti (50.000 token) per subagente.
  Passi e crediti li applica il server: raggiunto il limite, il subagente
  riceve "scrivi ora il report con quello che hai" e chiude. Il contatore
  attraversa le pause (approvazioni, strumenti del desktop) dentro il token
  firmato, quindi il client non può azzerarlo riprendendo.
- **Crediti:** ogni subagente passa dagli stessi controlli (prova gratuita,
  pool del piano) e viene registrato come una run dello stesso agente. Per un
  subagente si contano tutti i giri del modello, anche quelli prima di una
  pausa. Se i crediti sono finiti il subagente fallisce con il messaggio del
  server.
- **Approvazioni:** un'azione che chiede conferma la chiede anche da un
  subagente: lo stato diventa "In attesa di approvazione", con Approva /
  Rifiuta nel pannello e un avviso sopra il campo di scrittura. Un rifiuto
  ferma il subagente ("Fermato"); un'approvazione lasciata scadere (5 minuti)
  non esegue nulla e il subagente risulta "Non riuscito".
- **Pannello:** scheda "Subagenti" dello spazio di lavoro, per conversazione:
  nome, compito, stato, tempo, passi, crediti, attività in corso e risultato;
  dettaglio con cronologia e messaggi al subagente. Su mobile il pannello è a
  schermo intero e si apre da una barra sopra il campo di scrittura.
- **Stop:** lo Stop della chat ferma anche i subagenti della conversazione.
  Dal pannello si ferma un subagente o tutti: l'agente principale riceve
  "fermato dall'utente" e risponde con quello che ha.
- **Errori:** un subagente che fallisce non fa fallire il turno: l'agente
  principale riceve l'errore e decide.
- **Ricarica della pagina:** i subagenti in corso vengono interrotti (le loro
  richieste si chiudono con la pagina, il server si ferma al giro in corso).
  Restano nel pannello come "Interrotto"; quelli già finiti conservano il
  risultato. Lo stato vive nel browser (`localStorage`), come la cronologia
  della chat; le chat fantasma non lo salvano.
- **Testi:** in tutte e 15 le lingue (`src/lib/i18n/subagents.ts`).

## Non obiettivi
Subagenti di un altro tipo di agente; subagenti nelle run pianificate o in
background; ripresa di un subagente dopo la ricarica; stato condiviso tra
dispositivi.

## Limiti noti
- I limiti di numero valgono per il client onesto: chi modifica la pagina può
  avviare più run, ma ognuna passa comunque dai controlli dei crediti.
- Con l'assistente generico il consumo di un subagente si registra a fine
  compito in una riga sola. Se una pausa non viene ripresa (azione rifiutata,
  approvazione scaduta, Stop), la pagina chiede al server di registrare il
  consumo fatto fin lì presentando il token firmato della pausa (`settle`): se
  la pagina viene chiusa proprio durante una pausa, quel consumo non viene
  registrato. Con un agente del catalogo ogni richiesta registra il suo
  consumo, come per l'agente principale.
- Le etichette degli strumenti nel pannello ("Invio email") esistono solo in
  italiano e inglese, come nel resto della chat.
