# Domande dell'AI all'utente in chat (ask_user) — design

## Perché
Quando una richiesta di business dipende da informazioni che l'AI non ha
(settore, clienti, obiettivi, budget), oggi l'AI indovina. Con lo strumento
`ask_user` chiede, come AskUserQuestion di Claude: una card con domande e
opzioni cliccabili, risposta in un clic.

## Decisioni (approvate dall'utente il 2026-12-20)
- **Ripresa: nuovo messaggio.** La chiamata a `ask_user` chiude il turno; le
  risposte partono come messaggio dell'utente ("Domanda: risposta", una riga
  per domanda) e l'AI continua da lì. Niente token firmato, niente scadenza,
  la card sopravvive al ricaricamento perché vive nel messaggio salvato.
- **Nessun salvataggio nel Business Brain.** Le risposte restano in chat.
- **Quando chiedere:** solo se la richiesta dipende da dati chiave che non
  sono né nel messaggio né nel Business Brain; un solo giro di domande, poi
  si procede.

## Approcci considerati
1. Nuovo messaggio (scelto): robusto, nessuna scadenza, stesso flusso per
   assistente e agenti, poche righe nel ciclo degli strumenti.
2. Pausa con token firmato (`client_tool`/`tool_confirm`): più fedele, ma il
   token scade in 5 minuti e la pausa si perde ricaricando la pagina.

## Comportamento
- Strumento `ask_user`: 1–4 domande; ognuna `header` (≤ 24 caratteri),
  `question`, 2–4 `options` (`label` + `description`), `multiSelect`.
  "Altro" a testo libero lo aggiunge sempre la card.
- Input non valido: risultato d'errore all'AI, che riprova nello stesso turno.
- Esposto all'assistente generico e agli agenti nella chat; non alla demo della
  home, ai sotto-agenti, alle run in background.
- Card sotto la bolla dell'assistente: opzioni cliccabili (singola o multipla),
  campo "Altro", "Invia risposte" attivo quando ogni domanda ha una risposta.
  Interattiva solo se è l'ultimo messaggio e nessuna generazione è in corso;
  dopo l'invio resta in sola lettura con le scelte fatte.
- Scrivere nel compositore invece di usare la card funziona come sempre.
- Testi in it, en, es, de, fr (`src/lib/i18n/chat-tools.ts`).

## Non obiettivi
Salvataggio nel Business Brain; domande nelle run pianificate/in background.
