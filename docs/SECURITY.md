# Sicurezza e conformità

Perimetro unico per le superfici AI, i dati personali, il consenso cookie e gli
obblighi verso Shopify e Google. Le procedure di configurazione degli endpoint e
dei connettori restano in [`INTEGRATIONS.md`](./INTEGRATIONS.md); qui stanno i
vincoli, le regole e le prove da conservare.

## Indice

1. [Modello di minaccia AI](#1-modello-di-minaccia-ai)
2. [Dati personali e retention](#2-dati-personali-e-retention)
3. [Consenso cookie](#3-consenso-cookie)
4. [Privacy e conformità Shopify](#4-privacy-e-conformità-shopify)
5. [Verifica Google OAuth](#5-verifica-google-oauth)
6. [Checklist sicurezza prima del rilascio](#6-checklist-sicurezza-prima-del-rilascio)

---

## 1. Modello di minaccia AI

Riguarda ogni punto in cui un input utente, o un dato che l'utente controlla,
raggiunge un LLM o ne influenza l'output. Le minacce infrastrutturali (RLS,
header, CSRF) sono trattate nella sezione 2 e nel codice applicativo.

### 1.1 Superfici di ingresso

| # | Ingresso | File | Autenticazione | Input che raggiunge il modello | Limite / quota |
|---|---|---|---|---|---|
| 1 | Chat web | `src/app/api/chat/route.ts` | sessione Supabase o anteprima pubblica agente | `conversationMessages` (messaggi user) + history | rate limit `agent-{id}-tenant` da manifest, per tenant |
| 2 | Agent run da UI | `src/app/api/agent/run/route.ts` | sessione | prompt + parametri agente | guardrail policy del manifest |
| 3 | API esterna | `src/app/api/v1/run/route.ts` | API key `ack_…` / `act_…` in header `Bearer` | prompt + `agentId` | quota per key / per tenant |
| 3b | Collegamento Resumari, Semplycode, Maxthenics, Curriculuxe e CaptionBoost | `src/app/api/connect/*`, `src/lib/connect-apps.ts` | consenso con sessione + CSRF, codice firmato + PKCE; rilascia una API key `ack_…` | testo scelto dall'utente nell'app, poi `/api/v1/run` | come API esterna |
| 4 | Worker background | `src/lib/agents/background/runner.ts` | interno (cron/worker) | job payload | nessun input utente diretto: solo dati già persistiti |
| 5 | Tool call | `src/lib/agents/tools.ts` (`executeTool`) | contesto del run | input JSON dei tool | audit + injection guard |

### 1.2 Composizione del system prompt

Il prompt base viene da `buildAgentSystemPrompt` (`AGENT_RUNTIME[agentId].systemPrompt`)
oppure da `buildPlatformSystemPrompt(replyLocale)` (prompt di piattaforma,
localizzato). A questo si accodano, per concatenazione di stringhe:

- `connectGuidanceChat` (direttive condivise);
- `EXAMPLE_LINKS_DIRECTIVE`, `LINK_ANALYSIS_DIRECTIVE`, `STUDY_DIRECTIVE`;
- contesto RAG: `systemPrompt = \`${systemPrompt}\n\n${formatRagContext(hits)}\``,
  seguito dall'istruzione di citazione;
- repository context: `systemPrompt = \`${systemPrompt}\n\n${repoContext}\``,
  da `buildGithubRepoContext(repoRef)`.

Le direttive condivise stanno in `src/lib/agents/system-prompt.ts`, i contenuti
di piattaforma in `src/lib/agents/platform-context.ts`, le definizioni degli
agenti in `src/lib/agents/registry.ts`.

**Rischio**: il testo dei messaggi utente non viene interpolato direttamente nel
system prompt, ma RAG e repository context sono concatenati come stringhe libere.
L'unico delimitatore tra istruzioni e dati è `\n\n`: non ci sono marcatori
strutturali (`<data>`, CDATA, JSON delimitato) che impediscano al contenuto di un
documento di essere letto come istruzione. È il vettore principale di prompt
injection indiretta.

### 1.3 Rilevamento del prompt injection

`detectPromptInjection(text)` in `src/lib/security.ts` è un euristico su pattern
italiani e inglesi: richieste di ignorare le istruzioni, cambio di ruolo,
divulgazione del system prompt, escape di token, jailbreak. La soglia di
lunghezza è `MAX_INPUT_JSON_LENGTH = 50_000`.

Unico call site: `src/lib/agents/tools.ts`, su `JSON.stringify(input)` del tool
call. La funzione **non** viene chiamata sui messaggi di chat né sui documenti
RAG. Quando rileva un tentativo blocca il tool e registra
`prompt_injection_attempt` nell'audit log; in caso di errore interno è
fail-open. `src/lib/forms-security.ts` riusa la stessa funzione per gli input
dei form.

**Limiti dichiarati**: la detection è euristica e aggirabile con parafrasi,
base64 o lingue non coperte; non copre gli entry point conversazionali né il
contenuto indicizzato.

### 1.4 Isolamento dei documenti RAG

Il retrieval avviene con
`retrieveWithStore(getRagStore(), { tenantId: effectiveTenant, agentId, query, topK: 5, minSimilarity: 0.1 })`.
Il filtro è per `tenantId` + `agentId`: un tenant non vede i documenti di un
altro e un agente non vede quelli di un altro agente. `agentId` deriva dal
manifest, non dall'input utente. Resta da verificare che il write path di
`documents` / `document_chunks` applichi lo stesso controllo di tenant.

### 1.5 Tool dell'agente

`executeTool` smista integrazioni generiche, tool MCP, `web_search`,
`run_python`, fetch a URL e così via.

- `run_python` esegue codice Python su provider esterno, con fallback su JS VM
  locale; l'input è validato solo dal pattern di injection.
- I tool che fanno `fetch(endpoint, …)` con endpoint derivati da input o
  connessione espongono a SSRF se l'endpoint è controllato dall'utente (per
  esempio un'integrazione custom).
- I tool MCP (`mcp__*`) si collegano a server esterni configurati dal tenant;
  sono rate-limited e confezionati come dato non fidato.
- I token delle integrazioni sono recuperati server-side per tenant e non
  devono entrare nel prompt.

### 1.6 Rendering dell'output del modello

| Componente | Meccanismo | Stato |
|---|---|---|
| `src/components/MarkdownText.tsx` | `dangerouslySetInnerHTML` sul blocco codice evidenziato da hljs | il valore viene da `highlight()` sul codice estratto dal markdown, non da testo libero |
| `src/components/PreviewPanel.tsx` | `dangerouslySetInnerHTML` su `safe` | sanitizzato |
| `src/components/GeneratedFilesPanel.tsx` | injection dopo `sanitizeSvg(content)` | sanitizzato per SVG |
| `src/components/LinkAwareTextarea.tsx` | `dangerouslySetInnerHTML` su `html` | fonte da verificare |
| `src/components/FAQSection.tsx` | JSON-LD con `JSON.stringify(faqLd)` | sicuro |

`sanitizeHtml` (`src/lib/security.ts`) rimuove `script`, `iframe`, `style`,
attributi `on*` e `javascript:`, ma non è un parser DOM: non gestisce SVG, MathML
né CSS injection. La copertura dei punti di injection va verificata prima del
rilascio.

### 1.7 Superficie, rischio e mitigazione

| Superficie | Rischio | Mitigazione attuale |
|---|---|---|
| `/api/chat` | injection diretta e indiretta; divulgazione del system prompt | rate limit per tenant, guardrail del manifest, filtro RAG per tenant/agente; nessuna detection sui messaggi |
| `/api/agent/run` | injection diretta; abuso dei parametri agente | sessione, guardrail del manifest, autonomia L0–L3 con approvazione per i side-effect |
| `/api/v1/run` | injection; abuso di quota; furto di API key | API key `ack_…`/`act_…`, quota per key e per tenant, audit |
| Worker background | payload manipolato; delega non autorizzata | autenticazione interna del worker, dati già persistiti, mascheramento dei segreti, profondità di delega massima 2 |
| Tool call | injection negli argomenti; SSRF; esposizione di segreti | `detectPromptInjection` sul JSON, audit `prompt_injection_attempt`, MCP rate-limited e trattati come dato non fidato, token recuperati solo server-side |
| Contesto RAG / repository | injection indiretta attraverso documenti o file di repo | filtro `tenantId` + `agentId`, `topK: 5`, `minSimilarity: 0.1`; delimitatori assenti |
| Output del modello | XSS nel rendering | `sanitizeHtml`, `sanitizeSvg`, `safe`, hljs; copertura da completare |
| `run_python` | esecuzione di codice arbitrario | sandbox del provider, fallback JS VM locale |
| Detection euristica | evasione con parafrasi, encoding o altre lingue | pattern EN/IT, fail-open, limite 50k; da trattare come difesa parziale |

### 1.8 Esfiltrazione

L'isolamento cross-tenant si regge su due filtri indipendenti: RLS (sezione 2) e
`tenantId` nel retrieval. I segreti delle integrazioni non devono mai essere
serializzati nel prompt o restituiti come tool result. L'output del modello non
deve poter leggere il system prompt: la resistenza a questa richiesta è
comportamentale, non strutturale, finché non esiste una delimitazione esplicita
dei dati.

---

## 2. Dati personali e retention

### 2.1 Cosa conserviamo e per quanto

| Dato | Dove | Retention / cancellazione |
|---|---|---|
| Messaggi di chat | `localStorage` del browser (`src/components/ChatInterface.tsx`) | restano sul dispositivo; il server non li conserva. `conversation_messages` esiste nello schema ma nessun codice la scrive |
| Esecuzioni agente | `agent_runs` | solo contatori (`input_tokens`, `output_tokens`, `tool_calls`), mai il contenuto; run terminali eliminati a 90 giorni |
| Journal dei passi | `agent_run_steps` | 30 giorni; i segreti sono mascherati prima della scrittura e ricontrollati in lettura |
| Trace agente | `agent_traces` | `TRACE_RETENTION_DAYS` (default 30, massimo 365), pulizia con `cleanup_agent_traces` |
| Memoria agente | `agent_memory_items` | scadenza calcolata alla scrittura: 14 giorni se `importance < MEMORY_LOW_IMPORTANCE`, altrimenti 90 giorni (`MEMORY_LOW_IMPORTANCE_TTL_DAYS`, `MEMORY_TTL_DAYS`). Gli item scaduti non vengono più recuperati ma restano finché non vengono cancellati |
| File generati | `chat_files`, `chat_file_versions` | soft delete su `chat_files`; versioni in cascata dalla cancellazione dell'account |
| Consenso | `consent_logs` | una riga per decisione; pulizia delle righe più vecchie di 13 mesi |
| Connessioni Shopify | `shopify_connections` | token cifrato; eliminazione definitiva su `shop/redact` |
| Audit Shopify | `shopify_compliance_events` | `webhook_id`, `shop_domain`, topic, esito, data | no |
| `cart_recoveries` | email di recupero carrello inviate dopo l'approvazione del merchant: email del cliente, codice sconto, date, ordine risultante | sì (email) |

Nient'altro. `cart_recoveries` è l'unica tabella con dati di clienti del negozio:
serve a non scrivere due volte per lo stesso checkout e a contare i carrelli
recuperati. Le email partono solo a chi ha accettato il marketing al checkout.
La chat vive nel browser dell'operatore, i run salvano solo contatori e gli
altri tool Shopify non fanno caching.

### 4.2 Richieste GDPR

- `customers/data_request`: si cercano le righe `cart_recoveries` del negozio
  con l'email del cliente e se ne registra solo il numero, mai l'email. Gli
  stessi invii sono nella cartella "Inviati" del Gmail del merchant.
- `customers/redact`: elimina le righe `cart_recoveries` del negozio con
  l'email del cliente.
- `shop/redact`: elimina definitivamente le righe `shopify_connections` del
  negozio, cioè i token, tutte le righe `cart_recoveries` del negozio e le righe di audit precedenti dello stesso negozio
  tranne l'evento in corso, che resta come ricevuta e non contiene dati di
  clienti.

Limite reale: la conversazione in cui un agente ha mostrato dati di un cliente
vive nel browser di chi l'ha scritta. Il server non può raggiungerla, né dopo la
disinstallazione. La rimozione lato utente spetta al merchant, che conosce i
propri operatori.

Shopify invia `shop/redact` circa 48 ore dopo la disinstallazione. Nel frattempo
`app/uninstalled` ha già reso il token inutilizzabile tramite `uninstalled_at`.

### 4.3 Trasmissione a subprocessor

Non conserviamo dati di clienti, ma li trasmettiamo. `shopify_list_customers`
inserisce nome, cognome ed email nel prompt inviato al provider LLM che risponde
durante il run; `shopify_get_order_status` restituisce dati di fatturazione. Non
vengono persistiti da noi, ma sono divulgati a un subprocessor.

Questo va dichiarato in due punti:

1. nell'informativa privacy, con l'elenco dei provider LLM usati e il loro ruolo
   (testi legali in `src/lib/i18n/legal.ts`);
2. nella Disclosure of Data Sharing verso il Trust & Safety di Shopify.

Se i dati dei clienti diventassero sensibili, i due tool con PII si possono
disattivare da `ALL_TOOLS_LIST` in `src/lib/agents/feature-flags.ts`.

### 4.4 Vincoli di sicurezza dei webhook

- Firma HMAC-SHA256 in base64 sul **corpo grezzo**, confrontata con
  `X-Shopify-Hmac-Sha256` tramite `timingSafeEqual` dopo il controllo di
  lunghezza.
- Mai `req.json()` prima della verifica: ri-serializzare cambierebbe i byte.
- `SHOPIFY_API_SECRET` assente: `500` di configurazione. Firma assente o errata:
  `401` senza eseguire nulla. Topic non previsto o `shop_domain` assente: `400`.
  Webhook già visto con lo stesso `X-Shopify-Webhook-Id`: `200 duplicate`.
  Errore di elaborazione: `500`, così Shopify ritenta. Dichiarare `200` su una
  cancellazione fallita sarebbe una falsa dichiarazione di conformità.
- Il middleware `src/proxy.ts` non consuma il body; l'endpoint è in
  `PUBLIC_PATHS` perché Shopify chiama senza sessione.
- Nei log finiscono solo topic, `shop_domain` ed esito. Il payload non viene mai
  stampato.

Variabili: `SHOPIFY_API_SECRET` (firma), `SHOPIFY_API_KEY` (OAuth),
`SHOPIFY_TOKEN_ENCRYPTION_KEY` (cifratura a riposo), `SHOPIFY_REDIRECT_URI`,
`SHOPIFY_SCOPES`. Nessuna variabile nuova per i privacy webhook.

La tabella `shopify_compliance_events` è creata da
`supabase/schema-shopify-compliance.sql` e ha RLS attiva senza policy: accesso
solo con service role. Se un webhook risponde `500` e `to_regclass` trova la
tabella, il problema può essere la schema cache di PostgREST: `notify pgrst,
'reload schema'`.

---

## 5. Verifica Google OAuth

L'app chiede il consenso per Gmail e Google Calendar. Gli scope sono due, più
`business.manage` solo se è configurata una sede Business (agente Recensioni).
La procedura completa, con i passi nella UI e i comandi, è in
[`INTEGRATIONS.md`](./INTEGRATIONS.md).

### 5.1 Scope richiesti

| Scope | Funzionalità | Dati non usati |
|---|---|---|
| `https://www.googleapis.com/auth/gmail.modify` | leggere, smistare e creare bozze di email | nessuna email per addestrare modelli |
| `https://www.googleapis.com/auth/calendar` | leggere eventi e crearne con promemoria | nessun evento condiviso con terzi |
| `https://www.googleapis.com/auth/business.manage` | solo con sede Business attiva | — |

Nessun altro scope è richiesto: niente Drive, contatti o profilazione Gmail.

### 5.2 Vincoli di trattamento

- **Cifratura a riposo**: access token e refresh token sono cifrati con
  AES-256-GCM prima della scrittura nel database. La chiave sta nelle variabili
  d'ambiente del server, non nel codice.
- **Mai nel browser**: lo scambio del codice per i token avviene interamente
  sul server. Al browser non arriva mai un token.
- **Rinnovo, non espansione**: il refresh token rinnova l'access token quando
  scade (circa un'ora) senza chiedere nulla. Gli scope restano quelli concessi
  originariamente e sono revocabili.
- **Isolamento per account**: una riga di connessione per utente; un utente non
  può leggere le email di un altro, nemmeno tramite gli agenti.
- **Nessun addestramento**: nessun dato dell'utente viene inviato a provider LLM
  per addestramento.
- **Revoca**: da Dashboard → Integrazioni → Disconnetti i token vengono
  cancellati dal database; da `https://myaccount.google.com/connections` la
  connessione compare con il nome del client OAuth.
- **`prompt=consent` è voluto**: Google mostra la schermata anche se i permessi
  sono già stati concessi, così l'utente può revocare e riautorizzare.
- **Redirect URI**: Gmail e Calendar usano
  `https://agentcloud.agency/api/auth/google/callback`. Google Sheets e Google
  Drive sono provider separati con callback propri
  (`/api/integrations/google_sheets/callback`,
  `/api/integrations/google_drive/callback`), da registrare solo se quei
  connettori vengono abilitati.

### 5.3 Prove da conservare per la verifica

La registrazione deve essere continua, senza tagli, con l'URL del consenso
leggibile, a 1920×1080 e zoom browser al 100%. La pausa sulla schermata di
consenso va registrata, non aggiunta in post.

| # | Sequenza | Durata minima |
|---|---|---|
| 1 | Homepage con il campo della richiesta | 5 s |
| 2 | Invio di una richiesta reale in chat | 5 s |
| 3 | Schermata di consenso Google, intera e leggibile | 10 s |
| 4 | Concessione e redirect ad AgentCloud | 5 s |
| 5 | Risposta dell'agente a una domanda reale | 15 s |
| 6 | Dashboard → Integrazioni con card "Connesso" | 5 s |
| 7 | Disconnessione e ricollegamento | 10 s |

I punti 3 e 7 sono le prove contestate: servono sia la concessione sia la
revoca. Non usare account condivisi, Accounts Manager o segreti dell'account di
test. Conservare anche l'esito della verifica della firma Shopify e la conferma
che il secret usato è il client secret dell'app.

---

## 6. Checklist sicurezza prima del rilascio

### AI e prompt

- [ ] `detectPromptInjection` invocata sui messaggi utente di `/api/chat`,
      `/api/agent/run` e `/api/v1/run`, con blocco o marcatura.
- [ ] Contesto RAG e repository delimitato con marcatori strutturali e
      istruzione esplicita a trattarlo come dato, non come istruzione.
- [ ] Output del modello sanitizzato prima del rendering (DOMPurify o
      `react-markdown` con `rehype-sanitize`) o copertura verificata di
      `sanitizeHtml`, `sanitizeSvg` e `safe`.
- [ ] Endpoint dei tool validati con allowlist; IP privati e loopback bloccati.
- [ ] Write path di `documents` / `document_chunks` con controllo di tenant.
- [ ] Segreti delle integrazioni assenti da prompt, log e tool result.
- [ ] Test di injection diretta, indiretta, SSRF e XSS.

### Dati e RLS

- [ ] Le 8 policy senza `to service_role` sono chiuse; il conteggio come `anon`
      su `tenant_integrations` e `shopify_connections` restituisce 0.
- [ ] Retention attive: `agent_run_steps` 30 giorni, run terminali 90 giorni,
      `agent_traces` secondo `TRACE_RETENTION_DAYS`, `consent_logs` 13 mesi.
- [ ] TTL della memoria verificato: 14 giorni per importanza bassa, 90 giorni
      per gli altri.
- [ ] Export `/account/export` e export memoria funzionanti; cancellazione
      account verificata sulle tabelle con cascata.
- [ ] Log di webhook e audit senza PII; payload Shopify mai stampato.
- [ ] `supabase/schema-shopify-compliance.sql` applicato e schema cache
      ricaricata se necessario.

### Consenso

- [ ] `CONSENT_VERSION` incrementata se Cookie Policy o categorie sono cambiate.
- [ ] `ACTIVE_CATEGORIES`, `COOKIE_INVENTORY` e Cookie Policy allineati.
- [ ] Ogni script analytics o marketing è dietro `hasConsent(...)`.
- [ ] Metriche e alert della sezione 3.4–3.5 collegati.
- [ ] CLS della home a 0 con banner visibile.

### Shopify

- [ ] Privacy webhook registrati sull'URL unico; `app/uninstalled` separato.
- [ ] `SHOPIFY_API_SECRET` è il client secret dell'app, non la chiave API.
- [ ] Firma valida `200`, firma errata `401`, retry `200 duplicate`.
- [ ] Subprocessor LLM aggiunti all'informativa privacy.
- [ ] Disclosure of Data Sharing pronta per il Trust & Safety.
- [ ] Client secret assente da `shopify.app.toml` e dal repository.

### Google

- [ ] Solo gli scope Gmail e Calendar (più `business.manage` se serve).
- [ ] Redirect URI Gmail/Calendar registrato; callback separati solo se attivi.
- [ ] Token cifrati con AES-256-GCM e chiave solo in ambiente server.
- [ ] Disconnessione verificata: riga rimossa e accesso revocato.
- [ ] Video di verifica completo, con consenso e revoca, conservato.

### Rilascio

- [ ] Variabili presenti su Vercel, non solo in `.env.local`.
- [ ] Nessun segreto in codice, log, prompt o risposta al browser.
- [ ] Le modifiche a questo documento non introducono dati non verificati nel
      codice o nelle fonti citate.
