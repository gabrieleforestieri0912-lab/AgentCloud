# Architettura di AgentCloud

AgentCloud è una piattaforma di agenti AI con un nucleo web (Next.js su Vercel,
Supabase come persistenza, Anthropic Claude come backend LLM) e quattro client
che consumano gli stessi contratti: browser, mobile Flutter, estensione Chrome e
CLI. Questa pagina descrive come sono fatte le parti e come si parlano. Non
contiene procedure operative, prezzi, catalogo integrazioni né configurazione
degli agenti: per quelli valgono i documenti dedicati.

## Indice

1. [Panoramica e stack](#1-panoramica-e-stack)
2. [Struttura dell'app](#2-struttura-dellapp)
3. [Dati e persistenza](#3-dati-e-persistenza)
4. [Autenticazione e sessioni](#4-autenticazione-e-sessioni)
5. [Rate limiting e protezioni di base](#5-rate-limiting-e-protezioni-di-base)
6. [Client multi-piattaforma](#6-client-multi-piattaforma)
7. [Design system e UI](#7-design-system-e-ui)
8. [Deploy e ambienti](#8-deploy-e-ambienti)

## 1. Panoramica e stack

Il centro è la web app in `src/`: definisce agenti, prezzi, integrazioni e il
contratto API/SSE. I client non hanno logica di catalogo propria, la leggono dal
server. Lo stato condiviso (account, abbonamenti, ownership, token OAuth,
consumo) vive su Supabase; i segreti dei provider restano lato server.

```
                         ┌───────────────────────────────┐
                         │    AgentCloud Core (src/)     │
                         │ Next.js / Supabase / Claude   │
                         └───────────────┬───────────────┘
                                         │ REST + SSE
             ┌────────────────┬──────────┴─────────┬────────────────┐
             ▼                ▼                    ▼                ▼
      Web (browser)     Mobile (Flutter)    Chrome Extension     CLI (Node)
```

| Componente | Tecnologia | Ruolo |
|---|---|---|
| Framework | Next.js 16 (Turbopack; versione esatta in `package.json`) | Routing, SSR, route API |
| UI | React 19.2.4, Tailwind CSS v4 (`@theme`) | Interfaccia e design system |
| Linguaggio | TypeScript ^5 | Type safety end-to-end |
| Auth | Supabase Auth + `@supabase/ssr` | Password, Google OAuth, OTP via email |
| Database | Supabase (Postgres) | Billing, usage, rate limit, integrazioni, form |
| Pagamenti | Stripe e PayPal | Checkout, abbonamenti, portal, overage |
| LLM | Anthropic Claude | `/api/agent/run` e `/api/chat`, risposte in streaming |
| Email | Resend | Transazionali e OTP (via SMTP Supabase) |
| Icone | Simple Icons (brand), Lucide (UI) | Marchi e interfaccia |

Il runtime applica una separazione netta: il browser usa la anon key e la
sessione cookie; le route server usano la service role key per billing, usage,
rate limit e `tenant_integrations`. Le policy RLS restano attive come difesa in
profondità (vedi [sezione 3](#3-dati-e-persistenza)).

## 2. Struttura dell'app

```
src/
├── proxy.ts                 # gate di sessione Supabase (pubbliche vs protette)
├── app/
│   ├── layout.tsx           # metadata, LanguageProvider, CartProvider, App Bridge
│   ├── page.tsx             # landing
│   ├── dashboard/           # dashboard, integrazioni, abbonamenti
│   ├── account/             # account unificato
│   ├── chat/, agent/[id]/   # chat di piattaforma e chat di un agente
│   ├── agents/[slug]/       # marketplace e dettaglio, deploy
│   ├── a/[slug]/            # pagina pubblica + chat embed
│   └── api/                 # route server (vedi tabella)
├── components/              # UI condivisa e componenti di dominio
└── lib/                     # i18n, billing, agenti, integrazioni, Supabase
```

### Route pubbliche

| Path | Scopo |
|---|---|
| `/` | Homepage e sezioni di landing |
| `/agents`, `/agents/[slug]`, `/agents/[slug]/deploy` | Marketplace, dettaglio, wizard di deploy |
| `/a/[slug]` | Pagina pubblica dell'agente con chat embed |
| `/features/[slug]` | Dettaglio funzionalità (`agents`, `integrations`, `chat`, `dashboard`) |
| `/apps` | Indice dei client (web, mobile, estensione, desktop) |
| `/cli`, `/extension`, `/desktop`, `/mobile` | Pagina di ogni client, con istruzioni |
| `/shopify` | Pannello dell'app Shopify incapsulata (App Bridge + session token) |
| `/waitlist`, `/contact`, `/about`, `/integrations` | Marketing e form pubblici |
| `/privacy`, `/terms`, `/refunds`, `/cookie-policy` | Documenti legali |
| `/login`, `/signup` | Accesso e registrazione |
| `/cart`, `/bundles` | Carrello e bundle, con sync lato client |

Le pagine legali e di marketing devono restare raggiungibili senza login: la
verifica OAuth di Google richiede che la home non rediriga a `/login`.

### Area autenticata

| Path | Scopo | Note |
|---|---|---|
| `/chat` | Chat generica con indicatore dell'app collegata | Sessione Supabase |
| `/agent/[id]` | Chat di un agente specifico | Sessione Supabase |
| `/dashboard` | Dashboard con dati reali | Sessione Supabase |
| `/dashboard/integrations` | Stato delle connessioni OAuth del tenant | `tenant_integrations` |
| `/dashboard/subscriptions` | Abbonamenti attivi e storico | Stripe portal + PayPal |
| `/account` | Profilo, piano, connessioni, impostazioni | `/settings` reindirizza qui |
| `/cli/auth` | Autorizzazione della CLI, token al server locale | Eccezione esplicita in `public-paths.ts` |

Il gate è in `src/proxy.ts`: applica `PUBLIC_PATHS`
(`src/lib/public-paths.ts`) prima del controllo di sessione. Le rotte non
pubbliche rimandano a `/login` o, in modalità waitlist, a `/waitlist`.

### API

| Rotte | Metodo | Auth | Scopo |
|---|---|---|---|
| `/api/agent/run` | POST | Anonimo con limite, oppure sessione/Bearer | Esecuzione agente in SSE |
| `/api/chat` | POST | Sessione o Bearer | Chat interattiva in SSE |
| `/api/extension/session` | GET | Sessione o Bearer | Sessione e agenti posseduti per estensione/CLI |
| `/api/user/usage` | GET | Sessione o Bearer | Consumo token del mese e piano |
| `/api/user/owned` | GET | Pubblico | Slug posseduti per il badge "Già acquistato" |
| `/api/checkout`, `/api/cart`, `/api/cart/checkout` | POST | Pubblico | Checkout Stripe a prezzo dinamico |
| `/api/billing/webhook`, `/api/billing/paypal/webhook` | POST | Firma del provider | Attivazione, rinnovo, cancellazione |
| `/api/billing/payment-link`, `/api/billing/notify-expiring` | GET/POST | Pubblico | Payment link e avvisi di scadenza |
| `/api/billing/portal`, `/api/billing/paypal/create` | GET/POST | Sessione Supabase | Customer portal e sottoscrizione PayPal |
| `/api/integrations/[provider]/{authorize,callback,disconnect,status}` | GET/POST | Sessione Supabase, state firmato | OAuth generico dei 7 provider |
| `/api/shopify/{install,callback,webhooks,status,session}` | GET/POST | State CSRF, HMAC, session token | App Shopify pubblica e incapsulata |
| `/api/webhooks/shopify/compliance`, `/api/webhooks/shopify/app-uninstalled` | POST | HMAC-SHA256 | Conformità GDPR e disinstallazione |
| `/api/auth/google/{connect,callback}` | GET | Sessione Supabase | OAuth Gmail/Calendar |
| `/api/notifications`, `/api/notifications/read` | GET/POST | Sessione Supabase | Elenco della campanella e stato di lettura |
| `/api/admin/*`, `/api/email/send` | — | Bearer `ADMIN_API_TOKEN` | Amministrazione e invio email |
| `/api/waitlist`, `/api/contact`, `/api/sitemap`, `/api/embed/[slug]`, `/api/email/webhook`, `/api/whatsapp/webhook` | vari | Pubblico | Form, embed, webhook email e WhatsApp |

### Componenti chiave

| Componente | Ruolo |
|---|---|
| `src/components/ChatInterface.tsx` | Streaming, tool, conferma umana (HITL) lato web |
| `src/components/DashboardShell.tsx` | Navigazione e layout dell'area autenticata |
| `src/components/AgentCard.tsx`, `MarketplaceGrid.tsx` | Card agente, badge "Già acquistato", CTA in chat |
| `src/components/IntegrationsGrid.tsx` | Griglia delle integrazioni e stato connesso |
| `src/components/CartProvider.tsx` | Carrello con `localStorage` e merge server |
| `src/components/BrandIcon.tsx` | Loghi brand con trattamento tema (`.brand-mark-themed`) |
| `src/components/ui/{Button,Card,PageTitle}.tsx` | Primitive del design system |
| `src/components/decor.tsx` | Sfondi, grana, connettori decorativi, sempre `aria-hidden` |
| `src/lib/theme-script.ts` | Scrittura della classe tema prima dell'idratazione |

## 3. Dati e persistenza

Lo schema è mantenuto in file SQL rieseguibili dentro `supabase/`. Non esiste
una pipeline di migrations come fonte di verità: `supabase/migrations/` è
ignorata da `.gitignore` e può divergere dagli schema. Dopo ogni deploy gli
schema vanno rieseguiti.

| File | Contenuto |
|---|---|
| `supabase/schema.sql` | Tabelle core, trigger `handle_new_user`, RPC dei rate limit |
| `supabase/schema-shopify-oauth.sql` | `shopify_connections` |
| `supabase/schema-shopify-compliance.sql` | `shopify_compliance_events` |
| `supabase/schema-google-oauth.sql` | `google_connections` |
| `supabase/schema-integrations.sql` | `tenant_integrations` e policy RLS |
| `supabase/schema-agent-pillars.sql` | `oauth_connections`, `documents`, `document_chunks`, `agent_traces`, `cleanup_agent_traces` |
| `supabase/schema-admin-role.sql` | Ruolo admin derivato da `ADMIN_EMAILS` |

`schema-agent-pillars.sql` va applicato prima di usare vault OAuth, RAG
persistente e trace: senza tabelle il codice ricade sui fallback in memoria in
sviluppo e fallisce in produzione.

### Tabelle principali

| Tabella | Scopo |
|---|---|
| `profiles` | Profilo utente, `stripe_customer_id`, `role`, `auth_method_completed` |
| `agents_registry` | Mirror server-side del catalogo agenti |
| `subscriptions` | Ledger Stripe/PayPal, una riga per subscription × agente |
| `user_agents` | Ownership autoritativa: limiti e stato per utente × agente |
| `agent_runs` | Log delle esecuzioni e conteggio token |
| `waitlist` | Iscrizioni ai form pubblici |
| `agent_notifications` | Notifiche agenti e badge di lettura |
| `carts`, `cart_items` | Carrello: un carrello `active` per utente, bundle in `localStorage` |
| `shopify_connections` | Token Shopify cifrati, con `uninstalled_at` |
| `shopify_compliance_events` | Audit dei webhook di conformità, idempotenza |
| `google_connections` | Token Gmail/Calendar cifrati |
| `tenant_integrations` | Connessioni dei 7 provider generici, `unique(tenant_id, provider)` |
| `oauth_connections` | Token degli agenti per `tenant_id + agent_id + provider` |
| `documents`, `document_chunks` | Knowledge base RAG, embedding in `jsonb` |
| `agent_traces` | Trace per tenant, `spans` in `jsonb`, retention configurata |
| `rate_limits` | Bucket di rate limiting, PK `(bucket, key, window_start)` |

Scelte da conoscere prima di toccare i dati:

- **Nessun `pgvector`**: gli embedding sono `jsonb` e la similarità coseno è
  calcolata in applicazione.
- **Identità del tenant**: `tenant_id` è testo, di norma l'UUID di
  `auth.users.id`; l'admin via codice usa il valore condiviso `__tenant__`.
- **Token cifrati a livello applicativo** con AES-256-GCM, mai in chiaro nel
  database. Le chiavi sono dedicate per famiglia (`shopify_connections`,
  `google_connections`, `tenant_integrations`, `oauth_connections`); in
  produzione il vault fallisce chiuso se la chiave manca.
- **Retention delle trace**: `TRACE_RETENTION_DAYS` (default 30, massimo 365) e
  cleanup tramite `cleanup_agent_traces`.

### RLS e accesso

L'app legge e scrive con la service role, quindi le policy non sono l'unico
controllo: sono la seconda barriera. Le eccezioni rilevanti:

- `tenant_integrations`: policy `auth.uid()::text = tenant_id`; il valore
  `__tenant__` copre l'accesso admin via codice.
- `rate_limits`: RLS deny-all, accesso solo tramite RPC e service role.
- `shopify_compliance_events`: RLS attiva senza policy, quindi solo service
  role lato server.

Funzioni SQL dei rate limit, definite in `schema.sql`:

- `bump_rate_limit(p_bucket, p_key, p_window_start) → int`: incremento atomico
  con `insert … on conflict … count + 1`, restituisce il nuovo contatore.
- `cleanup_rate_limits(p_older_than) → void`: elimina le finestre scadute.

`profiles` viene popolata dal trigger `handle_new_user`; l'ID utente è l'UUID di
`auth.users.id`. Chi compare in `ADMIN_EMAILS` riceve `profiles.role = 'admin'`
al primo accesso (`src/lib/admin-access.ts`).

## 4. Autenticazione e sessioni

Supabase Auth gestisce tre metodi, tutti disponibili su `/login`:

| Metodo | Flusso | Note |
|---|---|---|
| Email + password | Form su `/login`, `/signup` | Metodo storico, sempre attivo |
| Google OAuth | `signInWithOAuth` con redirect a `/auth/callback` | Client OAuth dedicato al sign-in |
| Codice via email (OTP) | Codice a 6 cifre, senza password | `shouldCreateUser: false` |

Le sessioni web sono SSR con `@supabase/ssr`:
`src/lib/supabase/server.ts` per il server, `client.ts` per il browser,
`src/proxy.ts` per il gate. I client non browser usano
`Authorization: Bearer <supabase_access_token>`.

### Accesso con codice via email

1. L'utente inserisce l'email su `/login` o nel pannello dell'estensione.
2. Il client chiama `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })`.
3. L'utente riceve un codice a 6 cifre e lo conferma con
   `supabase.auth.verifyOtp({ email, token, type: "email" })`.
4. La sessione risultante è una normale sessione Supabase: supera sia il gate
   cookie del proxy sia il Bearer dell'estensione.

`shouldCreateUser: false` impedisce la creazione di account per email
sconosciute. Il messaggio mostrato è sempre generico, anche se l'invio fallisce,
per non rivelare quali email esistono. I passi successivi condivisi con il login
da password (riscatto waitlist, `profiles.auth_method_completed`, referral,
redirect) stanno in `completeSignIn()`.

Prerequisiti lato Supabase, da configurare in dashboard e non nel codice:

- SMTP custom verso Resend (`smtp.resend.com`, utente `resend`, password uguale
  a `RESEND_API_KEY`, mittente su dominio verificato).
- Template email "Magic Link" con `{{ .Token }}`: il default contiene solo
  `{{ .ConfirmationURL }}` e la mail arriva senza codice.
- OTP a 6 cifre (default GoTrue). Se cambia, vanno aggiornati `maxlength` e
  validazione in `/login` e nel pannello dell'estensione.

### Google sign-in

Il pulsante "Continua con Google" usa
`signInWithOAuth({ provider: "google", redirectTo: "<origin>/auth/callback" })`.
Supabase costruisce l'URL di Google e inserisce il proprio callback, non quello
dell'app. Servono due client Google distinti:

| | Sign-in (Supabase Auth) | Gmail/Calendar/Sheets (integrazione) |
|---|---|---|
| Configurazione | Dashboard Supabase | Variabili d'ambiente del server |
| Redirect URI | `https://<project-ref>.supabase.co/auth/v1/callback` | `/api/auth/google/callback` e `/api/integrations/google_sheets/callback` |
| Scope | `openid`, `userinfo.email`, `userinfo.profile` | `gmail.modify`, `calendar`, `spreadsheets` |
| Client ID | Solo dashboard Supabase | Variabile server |

In Google Cloud Console il client di sign-in deve avere come redirect URI solo
quella di Supabase e come JavaScript origin il sito e `http://localhost:3000`.
In Supabase, "Site URL" è `NEXT_PUBLIC_SITE_URL` e tra i redirect URL va
`<host>/auth/callback`. Se manca la URI di Supabase in Google Cloud, il login
fallisce con `Error 400: redirect_uri_mismatch`.

### Gate delle sessioni e accesso speciale

- `PUBLIC_PATHS` è applicata dal proxy prima del controllo di sessione. Le
  pagine protette rimandano a `/login`; prima del lancio la modalità waitlist
  rimanda a `/waitlist`.
- `/cli/auth` è protetta ma elencata come eccezione: dopo l'approvazione invia
  il token al server locale su `127.0.0.1`.
- `ACCESS_CODE` sblocca tutti gli agenti dalla waitlist senza acquisto.
- L'accesso admin via codice usa il tenant condiviso `__tenant__`, non ha un
  record in `auth.users` e non mostra il badge di piano su `/account`; i flussi
  Google e Sheets funzionano comunque grazie a `tenant_id text` e
  `hasPlatformAccess`.

## 5. Rate limiting e protezioni di base

Il rate limiting è distribuito e usa Supabase, quindi vale su tutte le istanze
(e non solo quella che ha ricevuto la richiesta). Lo stato sta in `rate_limits`,
gli incrementi passano da `bump_rate_limit`.

| Endpoint o azione | Limite | Comportamento |
|---|---|---|
| `/api/agent/run` anonimo | 30/min per IP | Burst filter in memoria + limite distribuito, header `Retry-After` |
| `/api/contact` | 5/h per IP | 429 con messaggio localizzato |
| `/api/waitlist` | 3/h per IP | L'email è comunque deduplicata dal database |
| Tool `scrape_page` | 20/min per IP | Bucket `chat-page-fetch`, errore del tool ma chat prosegue |

Il limite è fail-open: se il database non risponde, la richiesta passa. Un
guasto del rate limiter non deve fermare il traffico. La pulizia delle finestre
scadute avviene opportunisticamente su circa l'1% delle chiamate.

### Altre protezioni

| Protezione | Implementazione |
|---|---|
| SSRF nel fetch delle pagine | `src/lib/tools/web-fetch.ts`: solo `http`/`https`, host risolto, indirizzi privati e riservati bloccati a ogni redirect (seguiti a mano, max 3), timeout 15 s, tetto 2 MB in streaming, solo content-type testuali |
| Webhook Shopify | HMAC-SHA256 in base64 sul body grezzo letto con `req.text()`, confronto `timingSafeEqual` con length-check; 401 se manca o è errata, 400 se il topic è sconosciuto |
| Callback OAuth | `state` firmato e cookie CSRF; il callback verifica lo state prima dello scambio del codice |
| Session token Shopify | JWT HS256 verificato lato server con `SHOPIFY_API_SECRET`, `aud` uguale al client ID, `exp`/`nbf`, `dest` normalizzato a `*.myshopify.com` |
| Conferma umana (HITL) | Token firmato lato server: il client può solo approvare o annullare, non cambiare tool o argomenti |
| Enumerazione account | OTP con `shouldCreateUser: false` e risposta sempre generica |
| Segreti | Token OAuth cifrati a livello applicativo; client secret Shopify mai nel frontend; service role solo server |

Il tool `scrape_page` è esposto dal loop di `/api/chat` con un massimo di 3 giri
di tool. La direttiva `LINK_ANALYSIS_DIRECTIVE`
(`src/lib/agents/output-format.ts`) impone al modello di rispondere sul
contenuto letto e di dichiarare il fallimento invece di inventarlo. I provider
che non supportano i tool ricadono su una chiamata senza tool.

## 6. Client multi-piattaforma

| Client | Tecnologia | Autenticazione | Casi d'uso |
|---|---|---|---|
| Web (`src/`) | Next.js 16, React 19 | Cookie di sessione Supabase | Marketplace, chat, dashboard, integrazioni, billing |
| Mobile (`mobile/`) | Flutter 3.x, Dart | Bearer, token in `flutter_secure_storage` | Dashboard, chat SSE, marketplace; annunciata, non ancora sugli store |
| Estensione (`extension/`) | JavaScript, Manifest V3 | Cookie o Bearer, OTP e Google nel side panel | Agenti sulla pagina attiva, contesto su richiesta, chat SSE |
| CLI (`cli/`) | Node.js, TypeScript, Commander.js | Email/password Supabase, credenziali in `~/.agentcloud/credentials.json` | `agentcloud run`, `chat`, `usage`, comandi admin |

L'estensione non ha popup: un unico side panel persistente; il click sull'icona
lo apre o lo porta in primo piano. Il contesto della pagina (titolo, URL,
selezione) viene letto solo su richiesta. La CLI non salva mai la password.

### Fonte di verità dei contratti

La piattaforma web è l'autorità. I client vanno allineati a mano a:

| Contratto | File |
|---|---|
| Agenti e prezzi | `src/lib/agents.ts` |
| Integrazioni | `src/lib/integrations.ts` |
| API/SSE e conferma umana | `src/app/api/agent/run/route.ts` |

Se un client diverge, il sintomo è un agente o un'integrazione che il client
mostra ma la piattaforma non ha più. Non esiste generazione automatica dei
contratti: l'allineamento è una responsabilità di review.

### API comuni

| Endpoint | Metodo | Scopo |
|---|---|---|
| `/api/agent/run` | POST | Esecuzione agentica in streaming |
| `/api/chat` | POST | Chat interattiva in streaming |
| `/api/extension/session` | GET | Sessione e agenti posseduti per estensione/CLI |
| `/api/user/usage` | GET | Consumo token del mese e piano |

Autenticazione: cookie di sessione per web ed estensione, Bearer con access token
Supabase per CLI e mobile.

### Contratto SSE di `/api/agent/run`

Richiesta:

```json
{ "agentId": "support-agent", "messages": [{ "role": "user", "content": "..." }], "files": {} }
```

Risposta `text/event-stream`, una riga JSON per evento:

| Evento | Payload | Significato |
|---|---|---|
| `text` | `{ content }` | Frammento di testo |
| `tool_start` | `{ toolName, toolInput }` | Tool avviato |
| `tool_done` | `{ toolName }` | Tool concluso |
| `file` | `{ filename, content }` | File prodotto |
| `connection` | `{ provider }` | Serve collegare un provider |
| `tool_confirm` | `{ toolName, toolInput, toolUseId, token }` | Richiesta di conferma |
| `awaiting_confirmation` | — | Fine stream, azione sospesa |
| `done` | `{}` | Completato |
| `error` | `{ message }` | Errore |

### Conferma umana (HITL)

Se il batch di tool contiene un'azione che modifica contenuto esistente (per
esempio `word_append`, `excel_write_range`, `onenote_append`), il server non
esegue nulla: emette `tool_confirm` con un token firmato e chiude lo stream con
`awaiting_confirmation`. Il client mostra Approva/Annulla; se approva, ripete la
stessa richiesta aggiungendo:

```json
{ "agentId": "...", "messages": ["..."], "approval": { "token": "<token firmato>" } }
```

Il flusso è implementato in `src/components/ChatInterface.tsx`,
`extension/sidepanel`, `cli/src/index.ts` e
`mobile/lib/src/screens/chat/chat_screen.dart`.

## 7. Design system e UI

Non c'è una libreria di componenti esterna. Il sistema vive in due punti e ogni
pagina deve attingere da lì.

### Token

Tutti i token sono custom properties in `src/app/globals.css`.

| Gruppo | Esempi | Uso |
|---|---|---|
| Superfici | `--surface`, `--surface-raised`, `--surface-sunken`, `--surface-glass-*`, `--surface-veil-*` | Sfondi, card, pannelli, overlay |
| Testo | `--ink`, `--ink-emphasis`, `--ink-quiet`, `--ink-muted`, `--ink-faint` | Gerarchia del testo |
| Bordi | `--line`, `--line-hair`, `--line-soft`, `--line-strong` | Hairline, card, divisori |
| Brand | `--color-brand-*` e utility `brand-*` | CTA, link, stati attivi |
| Layout | `--container-page`, `--container-wide`, `--container-narrow` | Larghezza massima dei contenitori |
| Movimento | `src/lib/motion.ts` (`reveal`, durate condivise) | Entrate e transizioni |

Regole:

- Nessun colore esadecimale o `rgb()` sparso nei componenti. Se manca un token,
  si aggiunge in `globals.css` con un nome semantico.
- Le utility semantiche (`surface-raised`, `surface-tint`, `border-line-hair`,
  `text-[var(--ink-muted)]`) sono preferite alle classi neutre di Tailwind. Per
  il testo corrente non si usa `text-neutral-*`.
- Il tema chiaro si ottiene ridefinendo i token sotto `html.light`; i componenti
  non contengono varianti di tema.
- I tre casi che sfuggono ai token: valori arbitrari (`bg-white/[0.02]`,
  `border-white/[0.06]`) da mappare a mano nel layer; colori passati come
  attributo SVG (grafici, loghi) da gestire con CSS mirato o classi marker come
  `.brand-mark-themed`; utility normali coperte dal layer.

### Componenti condivisi

| Componente | Uso |
|---|---|
| `src/components/ui/Button.tsx` | CTA e azioni |
| `src/components/ui/Card.tsx` | Contenitore con bordo e superficie |
| `src/components/ui/PageTitle.tsx` | Titolo con la scala tipografica del sito |
| `src/components/decor.tsx` | Sfondi, grana, connettori decorativi, sempre `aria-hidden` |

I bottoni pieni usano la classe `o3d-button`, che include il bersaglio minimo di
44px.

### Layout, tema e movimento

- Griglia: contenitori dai token `--container-*`; sezioni con `py-24` e raggi
  `rounded-xl`/`rounded-2xl`/`rounded-full`.
- Ultra-wide: breakpoint custom `3xl` (`--breakpoint-3xl`, 1920px) per
  contenitori fino a `3xl:max-w-[1720px]` e griglie a 4 colonne. Sotto i 1920px
  il layout resta invariato.
- Tema: la classe `light` o `dark` è scritta su `<html>` da `themeInitScript()`
  prima dell'idratazione. Per questo `<html>` ha `suppressHydrationWarning`:
  senza, React ri-renderizza e il tema lampeggia. Entrambi i temi sono
  supportati; la landing adotta il chiaro, inclusa la sezione integrazioni.
- Tipografia: Manrope 400-900 come primary, Inter come fallback.
- Animazioni: `fade-in-up`, `fade-in-left`, `fade-in-right`, `scale-in` per il
  reveal allo scroll; stagger `animate-stagger-1..6` a 80 ms; `typing-pulse` per
  l'indicatore di digitazione. Rispettare `prefers-reduced-motion`.

### Accessibilità

- Bersaglio minimo 44px per i controlli primari, 24px per i link testuali.
- Ogni icona decorativa è `aria-hidden`; le icone cliccabili hanno `aria-label`
  o testo visibile.
- Focus visibile su tutti gli elementi interattivi (`focus-visible:ring-*`).
- I testi secondari usano i token `--ink-*`, verificati per contrasto su tema
  chiaro e scuro.

### Internazionalizzazione

Quindici lingue: `en` (default), `it`, `es`, `de`, `fr`, `zh`, `ja`, `ru`, `fi`,
`ro`, `hu`, `ar`, `sk`, `pl`, `el`. La lingua è scelta da navbar e
`WaitlistForm` e salvata nel cookie `agentcloud_locale`; senza cookie si usa
paese o `Accept-Language`. Gli URL non cambiano.

- Dizionari in `src/lib/i18n/dictionaries.ts` (`Dictionary = typeof it`).
- Overlay italiani del catalogo agenti in `agentCatalog.ts` con
  `localizeAgent`.
- Errori API localizzati in `src/lib/i18n/api-errors.ts`, sulla stessa cookie.
- Testi legali completi in `src/lib/i18n/legal.ts` (`getLegalDocument`), usati
  solo dalle pagine server `/privacy`, `/terms`, `/refunds` per non entrarne nel
  bundle client.
- `LegalTranslation` non è `Partial`: un campo mancante fa fallire il typecheck
  invece di ricadere su un'altra lingua.
- Una stringa tradotta resta nella sua lingua. Sono ammessi solo prestiti e nomi
  propri realmente usati in quella lingua e i segnaposto come `{n} min`.

La lingua delle risposte degli agenti è decisa dal codice in
`src/lib/agents/language.ts` (`replyLanguage` → `detectLanguage`) e scritta nel
system prompt con `withLanguageDirective`: risponde nella lingua dell'ultimo
messaggio utente, altrimenti in quella della piattaforma. Non è lasciata al
modello, perché prompt e risultati dei tool contengono molto testo italiano.

### Aggiungere una sezione

1. Usare i token esistenti, senza nuovi colori.
2. Riusare `Button`, `Card`, `PageTitle` e `reveal` invece di reinventarli.
3. Verificare a 375px e 1440px, in tema scuro e chiaro.
4. Eseguire `npm run typecheck`, `npm run lint`, `npm run build` e provare il
   percorso a mano.

## 8. Deploy e ambienti

La produzione gira su **Vercel**. L'ambiente di produzione reale è quello di
Vercel, non il file `.env` locale: le variabili vanno impostate anche lì
(dashboard o `vercel env add <nome> production`). `NEXT_PUBLIC_SITE_URL`
alimenta canonical, sitemap, robots, embed e customer portal.

| Ambiente | Stato | Note |
|---|---|---|
| Produzione | Vercel | Ambiente canonico, dominio `www` |
| Alternativa | Cloudflare Workers | Conservata di proposito, non è il target attuale |
| Sviluppo | Locale, `npm run dev` | Supabase e Stripe possono puntare a risorse di test |

Cloudflare non è stato rimosso: `wrangler.jsonc`, `open-next.config.ts` e gli
script `deploy` / `deploy:publish` in `package.json` restano perché su
Cloudflare si potrebbe tornare. Il piano Workers Free ha 10 ms di CPU per
richiesta, mentre un'app Next.js in SSR ne consuma tipicamente 30-800 ms: il
limite viene superato per costruzione e il client vede `HTTP 503` con
`error code: 1102`. Il piano Paid alzerebbe il limite a 30 s e rimuoverebbe la
classe di errore.

`npm run deploy` su Cloudflare è protetto da auto-rollback: legge la versione
attiva, pubblica, attende la propagazione, esegue un health check su rotte reali
(30 richieste, concorrenza 3) e, se il primo round supera il 25% di errori,
ripete dopo 90 s. Se anche la conferma supera il 25%, esegue
`wrangler rollback` alla versione precedente. Exit 0 significa sito sano, exit 1
deploy ripristinato.

Dopo un deploy gli schema SQL in `supabase/` vanno rieseguiti, compreso il
trigger `handle_new_user`. Webhook Stripe, prezzi metered, SMTP Supabase e
template OTP sono configurazioni esterne al repository. I passi operativi, le
variabili d'ambiente complete e l'installazione della CLI sono in
[`docs/OPERATIONS.md`](OPERATIONS.md).

Fuori da questo documento, per scelta: prezzi e piani
([`docs/BILLING.md`](BILLING.md)), integrazioni e relativi setup
(`docs/INTEGRATIONS.md`), agenti e feature flag ([`docs/PRODUCT.md`](PRODUCT.md)).
