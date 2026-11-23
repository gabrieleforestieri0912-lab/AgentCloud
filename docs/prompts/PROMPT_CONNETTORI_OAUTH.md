# Prompt: Connettori OAuth per AgentCloud

> Da salvare nel repo (branch `main`), ad esempio in `docs/prompts/PROMPT_CONNETTORI_OAUTH.md`, e da dare a Claude Code.

---

## Ruolo e contesto

Lavori su **AgentCloud**, la mia piattaforma di agenti AI. Stack: **Next.js (App Router), TypeScript, Tailwind CSS, Claude API**. Il deploy è su **Vercel** dal branch `main`. Sviluppo su **Windows**: usa comandi compatibili (niente script solo-bash senza alternativa).

Obiettivo: implementare il pilastro **Permessi OAuth** in modo che gli utenti colleghino un servizio (Google, Notion, ecc.) **una sola volta** e restino connessi senza rifare l'accesso, finché il provider non invalida la connessione. Il sistema deve essere pronto per la produzione.

Prima di scrivere codice:
1. Esplora il repo e rileva database, ORM, sistema di auth utenti, struttura delle route e variabili d'ambiente già presenti. **Riusa quello che esiste**, non introdurre dipendenze duplicate.
2. Se manca un'informazione indispensabile (es. quale database è in uso), fai **una sola domanda** e proponi un default.
3. Presenta un breve piano (file che creerai/modificherai) e poi implementa a passi, con commit piccoli.

---

## 1. Modello dati

Tabella `connector_connections` (o equivalente nell'ORM in uso), una riga per utente e per connettore:

- `id`, `user_id`, `tenant_id` (se multi-tenant), `provider` (es. `google`, `notion`)
- `access_token_enc`, `refresh_token_enc` (**cifrati**), `expires_at`
- `scopes` (elenco concesso), `status`: `active` | `needs_reauth` | `revoked`
- `enabled_for_chat` per chat o agente (vedi UX)
- `last_refreshed_at`, `last_used_at`, `last_error`
- `created_at`, `updated_at`
- vincolo univoco su (`user_id`, `provider`)

Tabella `connector_audit_log`: `id`, `user_id`, `provider`, `action`, `tool_name`, `status`, `ts`. Non salvare mai token o contenuti sensibili nei log.

## 2. Flusso OAuth

- Usa **Authorization Code con PKCE** e il parametro **`state`** (casuale, legato alla sessione utente, a uso singolo, con scadenza breve). Verificalo nel callback.
- **Redirect URI esatti** e registrati per ambiente (locale, preview, produzione). Niente wildcard.
- Richiedi **scope minimi**, e solo quando servono davvero. Se serve uno scope in più, avvia un nuovo consenso incrementale.
- Per Google richiedi `access_type=offline` (e `prompt=consent` al primo collegamento) per ottenere il refresh token.
- Route handler **solo lato server** (`app/api/connectors/[provider]/start`, `.../callback`, `.../disconnect`). Nessun token deve mai arrivare al client.

## 3. Cifratura dei token

- Cifra con **AES-256-GCM**, IV casuale per ogni valore, chiave da variabile d'ambiente (`TOKEN_ENCRYPTION_KEY`, 32 byte in base64).
- Prevedi un **identificatore di versione della chiave** per poterla ruotare senza perdere i token esistenti.
- Decifra solo nel momento dell'uso, in memoria, e non loggare mai il valore.

## 4. Refresh dei token

- Funzione unica `getValidAccessToken(userId, provider)`: se il token scade entro ~2 minuti, lo rinnova prima di usarlo.
- **Lock per utente e connettore**: con refresh token a rotazione, due richieste parallele possono invalidarsi a vicenda. Su Vercel (serverless) **non usare lock in memoria**: usa un lock sul database (es. advisory lock Postgres o `SELECT ... FOR UPDATE`) oppure Redis. Dopo aver ottenuto il lock, rileggi la riga: se un'altra richiesta ha già rinnovato, riusa quel token.
- Se la risposta è `invalid_grant` (o equivalente): imposta `status = needs_reauth`, salva `last_error`, **non riprovare in loop** e restituisci un errore tipizzato `ReauthRequired`.
- Errori transitori (rete, 5xx, 429): **retry con backoff esponenziale** e jitter, con numero massimo di tentativi.
- Salva sempre il **nuovo refresh token** se il provider lo ruota.
- Aggiungi un **Vercel Cron** (es. giornaliero) che rinnova in anticipo i token in scadenza e segna come `needs_reauth` quelli non più validi. Proteggi la route cron con un segreto (`CRON_SECRET`).

## 5. Disconnessione

- Pulsante **Disconnetti**: revoca il token presso il provider (endpoint di revoca), poi cancella la riga e i token dal database. Se la revoca remota fallisce, cancella comunque in locale e mostra l'esito all'utente.

## 6. Esperienza utente

- Tre stati per ogni connettore, visibili nell'interfaccia:
  1. collegato e attivo,
  2. collegato ma spento per questa chat,
  3. non collegato.
- Se lo stato è `needs_reauth`, mostra un banner chiaro con il pulsante **Ricollega**. Quando una chiamata a un tool fallisce per credenziali non valide, la chat propone di rifare l'accesso invece di mostrare un errore generico.
- **Conferma esplicita prima delle azioni che scrivono o cancellano** (inviare email, eliminare file, creare o modificare eventi, scrivere su Notion). Le letture possono essere automatiche.
- Mostra all'utente quali scope ha concesso e permetti di revocarli.
- Interfaccia in italiano, responsive, con Tailwind. Gestisci stati di caricamento e di errore.

## 7. Integrazione con gli agenti e il modello

- **Carica le definizioni dei tool su richiesta**: con molti connettori, metterle tutte nel contesto costa token e peggiora le risposte. Esponi al modello solo i tool dei connettori attivi per quella chat e, se sono tanti, un meccanismo di ricerca dei tool.
- Il wrapper dei tool chiama sempre `getValidAccessToken` e converte gli errori in risposte chiare per il modello (`reauth_required`, `rate_limited`, `permission_denied`), mai eccezioni grezze o stack trace.
- Applica **timeout** e **rate limit** per utente e per connettore.

## 8. Sicurezza (non negoziabile)

- **Prompt injection**: tutto ciò che arriva dai tool (email, documenti, pagine web, risultati di ricerca) è **dato, non istruzioni**. Marcalo come contenuto non attendibile quando lo inserisci nel contesto del modello, e non eseguire azioni di scrittura richieste da quel contenuto senza conferma dell'utente.
- **Isolamento**: ogni query sui token e sulle connessioni filtra per `user_id` (e `tenant_id`). Aggiungi test che verifichino che un utente non possa leggere o usare la connessione di un altro.
- **Audit log** di ogni azione eseguita tramite connettore (chi, quale tool, quando, esito).
- Segreti solo in variabili d'ambiente di Vercel, mai nel repo. Aggiorna `.env.example` con i nomi (senza valori).
- Header di sicurezza, cookie di sessione `httpOnly`/`secure`/`sameSite`, protezione CSRF sulle route che modificano stato.

## 9. Coerenza con gli altri pilastri di AgentCloud

- **Guardrail**: le azioni di scrittura passano dai guardrail e dalla conferma utente.
- **Tracce + test**: ogni chiamata a un connettore genera una traccia (senza dati sensibili) e ha test.
- Non implementare qui RAG, Cache + Router: lascia solo i punti di estensione necessari.

## 10. Test richiesti

- Unit test: cifratura/decifratura, scadenza e refresh del token, gestione di `invalid_grant`, backoff.
- Test di concorrenza: due refresh paralleli sullo stesso utente producono **un solo** rinnovo.
- Test dei route handler OAuth: `state` errato o scaduto rifiutato, PKCE verificato.
- Test di isolamento tra utenti.
- Mock dei provider: nessuna chiamata reale nei test.

## 11. Checklist prima di andare online

Includi nel README (sezione "Go-live connettori") e verifica questi punti:

- [ ] App Google **non** in modalità *Testing* (lì i refresh token scadono dopo 7 giorni): passare a *In production*.
- [ ] **Verifica dell'app Google** completata per gli scope sensibili (Gmail, Drive): può richiedere settimane, da avviare in anticipo.
- [ ] **Privacy policy** e **termini di servizio** pubblicati e collegati nella schermata di consenso.
- [ ] Redirect URI di produzione registrati presso ogni provider.
- [ ] `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET` e i client ID/secret impostati su Vercel (Production e Preview).
- [ ] Cron attivo e funzionante.
- [ ] Per eventuali server MCP: OAuth 2.1 con registrazione dinamica del client, come da specifica.
- [ ] Revoca da account Google/Notion testata: la connessione passa a `needs_reauth` e l'interfaccia lo mostra.

---

## Modalità di lavoro

- Procedi a passi piccoli e committa spesso, con messaggi chiari.
- Alla fine di ogni passo, esegui lint, typecheck e test, e riportami l'esito.
- Se una scelta di design è ambigua, scegli la più sicura e spiegala in una riga.
- Non fare push su `main` direttamente: lavora su un branch e apri una PR, così Vercel crea una preview da verificare prima del deploy.
