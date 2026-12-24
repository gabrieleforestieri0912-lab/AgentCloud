# Operazioni

Documento unico per mettere in esercizio AgentCloud: ambienti e deploy,
variabili d'ambiente, setup Supabase, installazione della CLI con relativa
diagnostica e controlli da fare prima di un rilascio.

Per l'architettura (rotte, tabelle, flussi applicativi) vedi
[ARCHITECTURE.md](./ARCHITECTURE.md); per la configurazione dei singoli
provider OAuth vedi [INTEGRATIONS.md](./INTEGRATIONS.md). Prezzi e piani non
sono trattati qui.

## Indice

1. [Ambienti e deploy](#1-ambienti-e-deploy)
2. [Variabili d'ambiente](#2-variabili-dambiente)
3. [Supabase](#3-supabase)
4. [CLI: installazione e troubleshooting](#4-cli-installazione-e-troubleshooting)
5. [Controlli pre-rilascio](#5-controlli-pre-rilascio)

---

## 1. Ambienti e deploy

### 1.1 Produzione: Vercel

La produzione gira su **Vercel**. L'ambiente di produzione vero è quello di
Vercel, non il file `.env` locale: una variabile presente solo in locale è un
deploy che parte ma non funziona.

Regole:

- le variabili vanno salvate su Vercel (dashboard oppure
  `vercel env add <nome> production`), oltre che in `.env.local` per lo
  sviluppo;
- i segreti server (service role, chiavi di cifratura, webhook secret) non
  devono mai finire in variabili `NEXT_PUBLIC_*`;
- il deploy passa dal branch di produzione collegato al progetto Vercel; in
  alternativa si usa la CLI Vercel dalla root del repo;
- il rollback si fa dalla dashboard Vercel (Deployments → deployment
  precedente → Promote/Rollback).

Comandi di base:

```bash
npm install
npm run dev        # sviluppo
npm run build      # build di produzione (con typecheck)
npm run start      # avvio della build in locale
```

I job pianificati sono gli stessi su entrambe le piattaforme; quando se ne
aggiunge o toglie uno vanno aggiornati **insieme** `vercel.json` e
`wrangler.jsonc` (più la tabella `routes` di `custom-worker.ts`):

| Job | Route | Orario (UTC) | Vercel (`vercel.json`) | Cloudflare (`wrangler.jsonc`) |
|---|---|---|---|---|
| Rinnovo token connettori | `/api/cron/refresh-connectors` | `0 3 * * *` | sì | sì |
| Avvisi abbonamenti in scadenza | `/api/billing/notify-expiring` | `27 8 * * *` | sì | sì |
| Worker coda agenti | `/api/agents/worker` | ogni minuto | no: lo guida pg_cron (§3.5) | sì (`* * * * *`) |

Tutte le route verificano `Authorization: Bearer $CRON_SECRET`, che Vercel
invia da solo quando la variabile `CRON_SECRET` è impostata.

Il cron `/api/cron/refresh-connectors` gira una volta al giorno e rinnova i
token dei connettori. Non è il canale di schedulazione degli agenti: quello è
pg_cron su Supabase (vedi §3.5).

### 1.2 Alternativa conservata: Cloudflare Workers / OpenNext

Cloudflare Workers è stato l'ambiente di produzione precedente ed è **conservato
di proposito**: su Cloudflare si potrebbe tornare, quindi nulla di quella
configurazione va eliminato o "ripulito" come obsoleto.

File e script da non rimuovere:

- `wrangler.jsonc` (nome worker, binding `ASSETS`, `placement`, `crons`);
- `open-next.config.ts`;
- `custom-worker.ts` con l'handler `scheduled()` per i Cron Trigger;
- gli script `deploy`, `deploy:publish` e `preview` in `package.json`;
- `wrangler` in `devDependencies`;
- `public/_headers` (cache degli asset statici).

Perché è stato necessario cambiare: l'account è sul piano **Workers Free**, che
consente **10 ms di CPU per richiesta HTTP**. Un'app Next.js in SSR costa
tipicamente 30-800 ms di CPU per richiesta, quindi il limite viene superato per
costruzione. La piattaforma concede una tolleranza agli isolati appena avviati,
poi li uccide e il client riceve `HTTP 503` con body `error code: 1102`. Questo
spiega i periodi in cui il sito "tornava a funzionare" da solo e i rollback che
sembravano risolutivi.

Comandi Cloudflare:

```bash
npm run preview         # opennextjs-cloudflare build + preview locale
npm run deploy          # build OpenNext
npm run deploy:publish  # build + deploy
npx wrangler deployments list
npx wrangler rollback <versionId>
npx wrangler tail agentcloud
```

Nota: in `package.json` `deploy` mappa la build OpenNext e `deploy:publish` fa
build + deploy. La procedura con check di salute e auto-rollback descritta in
[`docs/OPERATIONS.md`](./OPERATIONS.md) si applica al flusso di deploy Cloudflare: prima
del deploy legge la versione attiva, dopo il deploy attende 10 s ed esegue 30
richieste con concorrenza 3; oltre il 25% di errori attende 90 s e ripete il
round di conferma; se anche la conferma supera il 25% esegue
`wrangler rollback` alla versione precedente.

Esiti: `exit 0` = sito sano e nuova versione confermata; `exit 1` = deploy
ripristinato automaticamente, correggere il codice e ridistribuire.

I Cron Trigger in `wrangler.jsonc` sono `"27 8 * * *"` (notifiche abbonamenti
in scadenza) e `"* * * * *"` (worker della coda agenti). Restano configurati
anche se oggi la schedulazione reale è pg_cron + pg_net su Supabase.

Se si attiva il piano Workers Paid il limite CPU sale a 30 s per richiesta e la
classe di errore 1102 scompare senza toccare il codice.

### 1.3 Prerequisiti di deploy

- Node.js e npm installati; dipendenze allineate (`npm install`).
- Progetto Supabase raggiungibile e schemi applicati (§3.2).
- Variabili d'ambiente presenti su Vercel per **Production e Preview**.
- Webhook dei provider puntati sull'host canonico (vedi §5).
- `NEXT_PUBLIC_SITE_URL` valorizzata con l'host pubblico: determina canonical,
  sitemap, embed, portal e i redirect OAuth quando manca una variabile
  specifica per provider.

---

## 2. Variabili d'ambiente

Riferimento completo: `.env.example` (solo nomi) e la sezione Environment
Variables di `docs/ARCHITECTURE.md`. In locale si copia in `.env.local`; in
produzione si impostano su Vercel. La colonna **Solo server** indica le
variabili che non devono mai essere esposte al client.

### 2.1 Core e Supabase

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | sì | no | URL del progetto Supabase, usato dal client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sì | no | Anon key Supabase, usata dal client |
| `SUPABASE_SERVICE_ROLE_KEY` | sì | sì | Bypassa RLS per billing, usage, rate limit e `tenant_integrations` |
| `NEXT_PUBLIC_SITE_URL` | sì in produzione | no | Canonical, sitemap, robots, embed, portal e redirect OAuth. Fallback: `NEXT_PUBLIC_URL` → `http://localhost:3000` |
| `NEXT_PUBLIC_URL` | no (legacy) | no | Fallback storico di `NEXT_PUBLIC_SITE_URL`, mantenuto per compatibilità |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | no | no | Documentata ma non ancora usata nel codice |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | no | no | Client ID pubblico per il JS SDK PayPal |

### 2.2 AI e runtime agenti

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `ANTHROPIC_API_KEY` | sì | sì | Backend Claude (chat e agenti) |
| `AGENT_LLM_PROVIDER` | no | sì | Backend del runtime: `xt`/`xkiro`/`openai` oppure `anthropic`. Default: xKiro se `XT_API_KEY`/`XKIRO_API_KEY` è configurata, altrimenti Anthropic |
| `XT_API_KEY` / `XKIRO_API_KEY` | no | sì | Chiave del gateway OpenAI-compatible xKiro |
| `XT_API_BASE` / `XKIRO_API_BASE` | no | sì | Base URL del gateway (default `https://api.openai.com/v1`) |
| `XT_MODEL` / `XKIRO_MODEL` | no | sì | Modello del gateway (default `gpt-4o-mini`, formato `vendor/model`) |
| `AGENT_LLM_MODEL` | no | sì | Modello Claude quando non è specificato per richiesta (default `claude-sonnet-5`) |
| `AGENT_MAX_TOKENS` | no | sì | `max_tokens` per chiamata LLM (default `4096`) |
| `AGENT_SANDBOX` | no | sì | `on` accende la sandbox della chat e i video (Vercel Sandbox, a consumo). Assente: spente |
| `AGENT_ANON_RATE_LIMIT` | no | sì | Richieste/minuto per IP sui preview anonimi (default `30`) |
| `AGENTCLOUD_VERTICAL` | no | sì | Verticale del marketplace e dei tool: `shopify` \| `services` \| `full` (default `shopify`) |
| `PERPLEXITY_API_KEY` | no | sì | `web_search`/`scrape_page` nei run in background |
| `EMBEDDINGS_PROVIDER` | no | sì | Provider embeddings RAG: `openai` \| `hash`. Default `openai` se c'è una chiave, altrimenti hash deterministico (solo dev/test) |
| `EMBEDDINGS_API_KEY` | no | sì | Chiave del provider embeddings |
| `EMBEDDINGS_API_BASE` | no | sì | Endpoint OpenAI-compatibile senza slash finale (default `https://api.openai.com/v1`) |
| `EMBEDDINGS_MODEL` | no | sì | Modello embeddings (default `text-embedding-3-small`) |
| `EMBEDDINGS_DIMENSIONS` | no | sì | Dimensione del vettore (default `1536`) |

### 2.3 Email

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `RESEND_API_KEY` | sì | sì | Email transazionali via Resend; è anche la password dello SMTP Supabase (§3.3) |
| `QUOTE_FROM_EMAIL` | no | sì | Mittente delle email dei preventivi degli agenti |
| `EMAIL_WEBHOOK_SECRET` | sì se usi il webhook | sì | Bearer per `POST /api/email/webhook`; senza, l'endpoint risponde 401/404 |

### 2.4 Billing: Stripe e PayPal

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `STRIPE_SECRET_KEY` | sì | sì | Chiave segreta Stripe (`sk_live_…` in produzione) |
| `STRIPE_WEBHOOK_SECRET` | sì | sì | Verifica della firma dei webhook Stripe (`whsec_…`) |
| `STRIPE_OVERAGE_PRICE_ID` | no | sì | Prezzo metered per l'overage; se assente l'overage è disabilitato e si riceve 429 al plafond |
| `STRIPE_OVERAGE_METER_EVENT` | no | sì | Nome evento del Billing Meter (default `agentcloud_token_overage`) |
| `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` | no, se PayPal è attivo | sì | Credenziali REST PayPal (`BAA_…`/`EJk…` live, `BAAR…` sandbox) |
| `PAYPAL_MODE` | no | sì | `sandbox` \| `live` per il client REST PayPal |
| `PAYPAL_WEBHOOK_ID` | no | sì | Verifica della firma del webhook PayPal; senza, il webhook viene rifiutato (fail-closed) |
| `PAYPAL_PLAN_<AGENTE_UPPER>` | no | sì | Billing Plan PayPal già creato (`P-…`); altrimenti viene creato al volo |

Il checkout usa `price_data` dinamico (`priceCents`), quindi non serve un
`STRIPE_PAYMENT_LINK`. I metodi di pagamento abilitati su `checkout` e
`cart/checkout` sono `card`, `klarna`, `amazon_pay`.

### 2.5 Admin, accesso e piano gratuito

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `ADMIN_API_TOKEN` | sì | sì | Bearer delle API admin |
| `ADMIN_EMAILS` | sì | sì | Email separate da virgola: chi compare riceve `profiles.role = 'admin'` al primo accesso |
| `ACCESS_CODE` | no | sì | Codice della fase waitlist che sblocca piattaforma e agenti (tenant condiviso `__tenant__`) |
| `GUEST_COUNTER_SECRET` | no | sì | Firma il cookie del contatore dei messaggi gratuiti per gli ospiti; fallback su `INTEGRATIONS_STATE_SECRET` / `TENANT_STORE_KEY` |
| `FREE_MESSAGES_PER_DAY` | no | sì | Messaggi al giorno della demo senza account (default `5`); il piano Free usa crediti, non messaggi |
| `AGENTCLOUD_CLI_SECRET` | no | sì | Firma HMAC dei code usa-e-getta del login CLI (`/api/cli/authorize` → `/api/cli/token`); fallback su `INTEGRATIONS_STATE_SECRET` |

### 2.6 Cifratura e firma

Generare i valori con `openssl rand -hex 32`. Non usare mai i default di
sviluppo in produzione.

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `TENANT_STORE_KEY` | sì in produzione | sì | Cifratura dello store tenant locale; niente default `dev-*` in produzione |
| `INTEGRATIONS_TOKEN_ENCRYPTION_KEY` | sì con le integrazioni | sì | Cifratura AES-256-GCM dei token dei connettori e firma dello state OAuth; fallback su `TENANT_STORE_KEY` |
| `INTEGRATIONS_STATE_SECRET` | no | sì | Segreto di firma degli state OAuth |
| `TOKEN_ENCRYPTION_KEY` | sì con i connettori | sì | Chiave unificata per i connettori OAuth (AES-256-GCM) |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | sì con il vault | sì | Cifratura dei token in `oauth_connections`; fallback su `TENANT_STORE_KEY`; in produzione il vault fallisce chiuso se manca |
| `SHOPIFY_TOKEN_ENCRYPTION_KEY` | sì con Shopify | sì | Cifratura dei token in `shopify_connections` |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | sì con Google | sì | Cifratura dei token in `google_connections` |

### 2.7 Cron, worker e retention

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `CRON_SECRET` | sì per la schedulazione | sì | Auth del worker agenti: `Bearer $CRON_SECRET`, header `x-vercel-cron-authorization` o `Bearer $ADMIN_API_TOKEN`. Lo stesso valore va nel vault Supabase (§3.5) |
| `TRACE_RETENTION_DAYS` | no | sì | Retention dei trace agenti in giorni (default `30`, massimo `365`) |

### 2.8 Shopify

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `SHOPIFY_API_KEY` | sì con Shopify | no | Client ID dell'app pubblica |
| `SHOPIFY_API_SECRET` | sì con Shopify | sì | Client secret, verifica HMAC e session token |
| `SHOPIFY_REDIRECT_URI` | sì con Shopify | no | Deve coincidere byte per byte con l'Allowed redirection URL (`https://www.<dominio>/api/shopify/callback`) |
| `SHOPIFY_SCOPES` | sì con Shopify | no | Deve coincidere con gli scope dichiarati in `shopify.app.toml` |
| `SHOPIFY_WEBHOOK_ADDRESS` | sì con Shopify | no | Endpoint dei webhook (`https://www.<dominio>/api/shopify/webhooks`) |
| `SHOPIFY_TOKEN_ENCRYPTION_KEY` | sì con Shopify | sì | Cifratura dei token per merchant |
| `SHOPIFY_AGENT_SLUG` | no | no | Slug dell'agente usato nel verticale Shopify |

### 2.9 Google (Gmail, Calendar, Sheets, Drive, Docs, Forms, Analytics)

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `GOOGLE_CLIENT_ID` | sì con Google | no | Client OAuth delle integrazioni, **separato** dal client del sign-in |
| `GOOGLE_CLIENT_SECRET` | sì con Google | sì | Secret del client delle integrazioni |
| `GOOGLE_REDIRECT_URI` | sì con Google | no | Redirect del flusso Gmail/Calendar: `https://<host>/api/auth/google/callback` |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | sì con Google | sì | Cifratura dei token Gmail/Calendar |
| `GOOGLE_SCOPES` | no | no | Override degli scope (default `gmail.modify calendar spreadsheets`) |
| `GOOGLE_DRIVE_SCOPES` | no | no | Scope Drive, default documentato in `integrations/catalog.ts` |
| `GOOGLE_SHEETS_SCOPES` | no | no | Scope Sheets |
| `GOOGLE_DOCS_SCOPES` | no | no | Scope Docs (default `drive.file` + `documents`) |
| `GOOGLE_FORMS_SCOPES` | no | no | Scope Forms (default `forms.body` + `forms.responses.readonly` + `drive.file`) |
| `GOOGLE_ANALYTICS_SCOPES` | no | no | Scope GA4 (default `analytics.readonly`) |
| `GOOGLE_SITE_VERIFICATION` | no | no | Token del meta tag di Google Search Console, emesso in `layout.tsx` |
| `GOOGLE_BUSINESS_ACCOUNT_ID` / `GOOGLE_BUSINESS_LOCATION_ID` | no | no | Se impostati abilitano lo scope `business.manage` (restricted) |

### 2.10 Microsoft 365, Outlook e altri provider

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `MS_CLIENT_ID` / `MS_CLIENT_SECRET` | no | sì | App Entra ID per Microsoft 365 e Outlook |
| `MS_TENANT_ID` | no | no | `common` \| `organizations` \| `consumers` \| dominio/GUID (default `common`) |
| `MS_REDIRECT_URI` | no | no | Deve coincidere con il redirect registrato; se assente si usa `NEXT_PUBLIC_SITE_URL` + `/api/integrations/microsoft/callback` |
| `MS_SCOPES` | no | no | Override degli scope delegati (default `offline_access User.Read Files.ReadWrite Notes.ReadWrite`) |
| `MS_SHAREPOINT` | no | no | `1` aggiunge `Sites.ReadWrite.All` (opt-in) |
| `MS_OUTLOOK_SCOPES` | no | no | Override degli scope Outlook (default `offline_access User.Read Mail.Read Mail.ReadWrite Calendars.ReadWrite Mail.Send`) |
| `AIRTABLE_CLIENT_ID` / `AIRTABLE_CLIENT_SECRET` / `AIRTABLE_SCOPES` | no | sì | OAuth Airtable (PKCE obbligatorio) |
| `TRELLO_API_KEY` / `TRELLO_API_SECRET` / `TRELLO_SCOPES` | no | sì | OAuth Trello; `TRELLO_API_SECRET` serve alla revoca |
| `TRELLO_TOKEN_EXPIRATION` | no | no | `never` \| `30days` \| `<N>days` (default `30days`) |
| `WOOCOMMERCE_APP_NAME` / `WOOCOMMERCE_SCOPE` | no | no | Nome mostrato nella schermata di autorizzazione WooCommerce; le chiavi per store stanno cifrate in `tenant_integrations` |
| `MAILCHIMP_CLIENT_ID` / `MAILCHIMP_CLIENT_SECRET` | no | sì | OAuth Mailchimp |
| `NOTION_OAUTH_CLIENT_ID` / `NOTION_OAUTH_CLIENT_SECRET` | no | sì | OAuth Notion |
| `HUBSPOT_CLIENT_ID` / `HUBSPOT_CLIENT_SECRET` | no | sì | OAuth HubSpot |
| `SLACK_CLIENT_ID` / `SLACK_CLIENT_SECRET` / `SLACK_BOT_SCOPES` | no | sì | OAuth Slack |
| `CLICKUP_CLIENT_ID` / `CLICKUP_CLIENT_SECRET` | no | sì | OAuth ClickUp |
| `ASANA_CLIENT_ID` / `ASANA_CLIENT_SECRET` | no | sì | OAuth Asana |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | no | sì | OAuth GitHub |
| `WHATSAPP_API_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` | no | sì | Invio messaggi WhatsApp Cloud API |
| `WHATSAPP_APP_SECRET` / `WHATSAPP_VERIFY_TOKEN` | no | sì | Webhook `/api/whatsapp/webhook`; senza `WHATSAPP_APP_SECRET` l'endpoint risponde 401 |
| `LEAD_CAPTURE_ENDPOINT` / `SLACK_WEBHOOK_URL` | no | sì | Lead capture opzionale |

I provider marcati "Prossimamente" in `.env.example` (Meta, TikTok, Calendly,
Zendesk, Atlassian, Figma, Dropbox, Strava, Spotify, Zoom e chiavi API
semplici) sono segnaposto: si compilano quando il connettore viene
implementato. Il setup passo per passo di ogni provider è in
[INTEGRATIONS.md](./INTEGRATIONS.md).

### 2.11 MCP

| Variabile | Obbligatoria | Solo server | A cosa serve |
|---|---:|:---:|---|
| `FIGMA_MCP_CLIENT_ID` / `FIGMA_MCP_CLIENT_SECRET` | no | sì | Client OAuth statico per server MCP Figma senza registrazione dinamica |
| `SLACK_MCP_CLIENT_ID` / `SLACK_MCP_CLIENT_SECRET` | no | sì | Client OAuth statico per server MCP Slack |
| `GITHUB_MCP_CLIENT_ID` / `GITHUB_MCP_CLIENT_SECRET` | no | sì | Client OAuth statico per server MCP GitHub |
| `MCP_CONNECT_TIMEOUT_MS` | no | sì | Timeout dell'handshake MCP (default `15000`) |
| `MCP_CALL_TIMEOUT_MS` | no | sì | Timeout di una singola chiamata a un tool (default `30000`) |
| `MCP_USER_CALLS_PER_MINUTE` | no | sì | Chiamate ai tool per utente al minuto (default `60`) |
| `MCP_CONNECTION_CALLS_PER_MINUTE` | no | sì | Chiamate per singola integrazione al minuto (default `30`) |
| `MCP_ALLOW_HTTP_LOCALHOST` | no | sì | `true` solo in sviluppo: ammette server MCP su `http://` verso il loopback |
| `MCP_STDIO_ALLOWED_COMMANDS` | no | sì | Allowlist dei comandi stdio separati da virgola; assente = stdio disabilitato |

Lasciare vuoti i client MCP statici per i server che supportano la Dynamic
Client Registration: in quel caso il client viene registrato al volo.

---

## 3. Supabase

### 3.1 Auth: URL, SMTP e accesso con codice

In **Supabase → Authentication → URL Configuration**:

- **Site URL** = `NEXT_PUBLIC_SITE_URL`;
- **Redirect URLs**: `<host>/auth/callback` e
  `http://localhost:3000/auth/callback`.

In **Authentication → SMTP** (per l'accesso con codice via email):

- host `smtp.resend.com`;
- user `resend`;
- password = `RESEND_API_KEY`;
- mittente = un dominio verificato su Resend.

In **Authentication → Email Templates**, il template **Magic Link** deve
contenere `{{ .Token }}`: di default c'è solo `{{ .ConfirmationURL }}` e senza
il token l'email arriva senza codice. L'OTP è a **6 cifre** (default GoTrue);
se lo si cambia vanno aggiornati `maxlength` e validazione in `/login` e nel
pannello dell'estensione.

Il flusso usa `signInWithOtp({ email, options: { shouldCreateUser: false } })`
e `verifyOtp({ email, token, type: "email" })`. `shouldCreateUser: false`
impedisce la creazione di account per email sconosciute; il messaggio mostrato
è sempre generico (anti-enumerazione).

### 3.2 Schemi SQL, in ordine

Tutti gli schemi si applicano a mano nel **SQL Editor** di Supabase. La cartella
`supabase/migrations/` è ignorata da Git: la fonte di verità sono i file
`supabase/schema-*.sql`, idempotenti e rieseguibili. Dopo ogni deploy vanno
rieseguiti.

Catena principale:

| # | File | Cosa crea / note |
|---:|---|---|
| 1 | `supabase/schema.sql` | Core: `profiles` + trigger `handle_new_user`, `agents_registry`, `subscriptions`, `user_agents`, `agent_runs`, `waitlist`, `agent_notifications`, `rate_limits` con le RPC `bump_rate_limit` e `cleanup_rate_limits` |
| 2 | `supabase/schema-shopify-oauth.sql` | `shopify_connections` (token cifrati AES-256-GCM) |
| 3 | `supabase/schema-google-oauth.sql` | `google_connections` (Gmail/Calendar) |
| 4 | `supabase/schema-integrations.sql` | `tenant_integrations` con CHECK sui provider e RLS |
| 5 | `supabase/schema-integrations-batch2.sql` | Allarga il CHECK ai provider del secondo batch; ordine indifferente rispetto al 4 |
| 6 | `supabase/schema-integrations-docs.sql`, `schema-integrations-forms.sql`, `schema-integrations-outlook.sql`, `schema-integrations-analytics.sql` | Allargano lo stesso CHECK per `google_docs`, `google_forms`, `microsoft_outlook`, `google_analytics`; ordine indifferente tra loro, dopo il 4 |
| 7 | `supabase/schema-agent-pillars.sql` | `oauth_connections`, `documents`, `document_chunks`, `agent_traces`, indici, RLS e `cleanup_agent_traces`. Va dopo `schema.sql` (usa `public.touch_updated_at`) |
| 8 | `supabase/schema-agent-memory.sql` | `agent_memory_items` per la memoria degli agenti (modulo memoria) |
| 9 | `supabase/schema-admin-role.sql` | Ammette `role = 'admin'`, seed degli account pre-lancio, revoca dell'UPDATE generico su `profiles.role` |
| 10 | `supabase/schema-profiles-role-guard.sql` | Trigger che impedisce l'autopromozione ad admin; va dopo il 9 |
| 11 | `supabase/schema-shopify-compliance.sql` | `shopify_compliance_events` per audit/idempotenza dei webhook GDPR Shopify |
| 12 | `supabase/schema-agents.sql` | Tabelle degli agenti autonomi (`agent_schedules`, job, run, step, approvazioni) e publication Realtime |
| 13 | `supabase/schema-agents-fase4.sql` | Colonna `consumed` su `agent_approvals` (consumo once-only) |
| 14 | `supabase/schema-agents-scheduler.sql` | Job pg_cron che chiama il worker; richiede pg_cron, pg_net e il vault secret (§3.5) |
| 15 | `supabase/schema-rls-service-role-fix.sql` | Abilita RLS e crea le policy `service_role` su tutte le tabelle; va dopo che le tabelle esistono |
| 16 | `supabase/schema-mcp.sql` | `mcp_connections` |
| 17 | `supabase/schema-connector-connections.sql` | Connessioni dei connettori OAuth e stato `needs_reauth` |
| 18 | `supabase/schema-skills.sql` → `schema-skills-separation.sql` → `schema-skills-agent-target.sql` | Competenze: tabelle, poi colonne `scope`/`body_md`/`status`/`created_by`, poi `agent_target` |
| 19 | `supabase/schema-coupon-uses.sql` | Contatore usi dei coupon condiviso tra le istanze (`coupon_uses`, funzioni `consume_coupon`/`release_coupon`). Senza, in produzione il coupon risulta esaurito |
| 20 | `supabase/schema-credit-ledger.sql` | Registro crediti, in sola lettura per gli utenti (scrive solo il server). `schema-credit-ledger-readonly.sql` serve solo a correggere database creati con la versione precedente; se la tabella non esiste non fa nulla |
| 21 | `supabase/schema-artifact-apps.sql` | Artefatti installati come app desktop (`artifact_apps`), con versione incrementata dal trigger. Senza, "Installa come App" risponde con un errore |
| 22 | `supabase/schema-integrations-vps.sql` | Allarga il CHECK di `tenant_integrations` a `vps` e a tutto il catalogo. Va dopo il 4, 5 e 6. Senza, il collegamento della VPS non si salva |

Moduli aggiuntivi, ognuno con la propria documentazione: waitlist e referral
(`schema-waitlist*.sql`, `schema-referral-message-bonus.sql`), network
marketing (`schema-network-marketing.sql` + seed), conversazioni e file di chat
(`schema-conversations.sql`, `schema-chat-sharing.sql`). Applicare solo i
moduli effettivamente usati.

### 3.3 Trigger, RLS e Realtime

- `schema.sql` crea il trigger `handle_new_user`: ogni utente di `auth.users`
  ottiene una riga in `profiles`. L'ID utente è il UUID `auth.users.id`.
- Gli admin si riconoscono lato server da `ADMIN_EMAILS` oppure da
  `profiles.role = 'admin'`; al primo accesso chi è in `ADMIN_EMAILS` riceve il
  ruolo. `schema-profiles-role-guard.sql` impedisce a un utente di scriversi il
  ruolo via PostgREST.
- RLS è attiva su tutte le tabelle. L'app legge e scrive con il **service
  role**; le policy restano come difesa in profondità.
- `tenant_integrations` usa `tenant_id text`: UUID dell'utente oppure
  `__tenant__` per l'admin entrato con codice. Le policy confrontano
  `auth.uid()::text = tenant_id`.
- `rate_limits` ha RLS deny-all: vi accede solo il service role tramite le RPC.
- `shopify_compliance_events` ha RLS attiva senza policy: solo service role.
- `schema-rls-service-role-fix.sql` è la correzione centralizzata: abilita RLS
  e ricrea le policy `to service_role` su `tenant_integrations`,
  `shopify_connections`, `google_connections`, `profiles`, `subscriptions`,
  `user_agents`, `agent_runs`, `agent_notifications`, `carts`, `cart_items` e
  le tabelle waitlist.
- `schema-agents.sql` aggiunge le tabelle degli agenti alla publication
  `supabase_realtime`, se esiste (come su Supabase hostato). Serve al live
  refresh di Mission Control; in locale il blocco salta da solo.

### 3.4 Storage

Non ci sono bucket Supabase Storage da creare: nessun codice usa
`supabase.storage`.

- Gli allegati della chat restano nel browser (`localStorage`) e i file
  generati sono persistiti nelle tabelle `chat_files` / `chat_file_versions`
  con RLS per account.
- La knowledge base RAG usa `documents` e `document_chunks` in Postgres, con
  embedding `jsonb` e similarità coseno calcolata in applicazione: **non serve
  pgvector**.
- I token non stanno mai in chiaro: le colonne contengono l'envelope
  `{ data, iv, tag }` prodotto dalla cifratura applicativa.

### 3.5 Agenti autonomi: pg_cron, pg_net e vault

Prerequisiti, una volta sola:

1. **Database → Extensions**: abilitare `pg_cron` e `pg_net`.
2. Creare il secret nel vault con lo **stesso valore** di `CRON_SECRET` del
   deploy:

```sql
select vault.create_secret(
  '<valore-di-CRON_SECRET>',
  'AGENTS_WORKER_CRON_SECRET'
);
```

3. Applicare `supabase/schema-agents-scheduler.sql`. Il file crea (o
   ricrea, in modo idempotente) il job `agentcloud-agents-worker` con
   schedule `* * * * *`, che chiama:

```
POST https://<host>/api/agents/worker?maxJobs=3
Authorization: Bearer <secret letto dal vault>
```

L'host si legge da `current_setting('app.site_url', true)`; se assente usa
`https://www.agentcloud.agency`. Per cambiarlo:

```sql
alter database current_database() set app.site_url = 'https://<host>';
```

Il job non duplica la logica applicativa: Postgres fa solo da timer, il worker
Next avanza gli `agent_schedules` e consuma la coda `agent_jobs` con
`SKIP LOCKED`.

Senza pg_cron si può guidare lo stesso worker con un cron Vercel che chiama
`/api/agents/worker` con l'header `x-vercel-cron-authorization`. Il worker
accetta `Bearer $CRON_SECRET`, `x-vercel-cron-authorization` o
`Bearer $ADMIN_API_TOKEN`.

Verifica del percorso:

1. creare uno schedule e usare "Esegui ora";
2. il run deve apparire in Mission Control (`/dashboard/runs`);
3. il Replay deve mostrare i passi;
4. far fallire deliberatamente 3 volte uno schedule e verificare la pausa
   automatica con email.

### 3.6 Google sign-in: redirect URI

Il pulsante "Continua con Google" usa
`supabase.auth.signInWithOAuth({ provider: "google", redirectTo: <origin>/auth/callback })`:
è **Supabase** a costruire la URL di Google e a metterci il proprio callback.

Il sign-in va su un **client OAuth dedicato**, separato da quello di
Gmail/Calendar/Sheets:

| | Sign-in (Supabase Auth) | Gmail/Calendar/Sheets (integrazione) |
|---|---|---|
| Chi lo configura | Dashboard Supabase | `.env` (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) |
| Redirect URI | `https://umnvmlfzclkuorwnevpu.supabase.co/auth/v1/callback` | `https://<host>/api/auth/google/callback` + `https://<host>/api/integrations/google_sheets/callback` |
| Scope | `openid`, `userinfo.email`, `userinfo.profile` | `gmail.modify`, `calendar`, `spreadsheets` |
| Client ID | solo dashboard Supabase | `GOOGLE_CLIENT_ID` |

Setup:

1. **Google Cloud Console → Credentials → Create credentials → OAuth client
   ID**, tipo **Web application**.
   - Nome suggerito: `AgentCloud – Sign in with Google (Supabase)`.
   - **Authorized JavaScript origins**: `https://<host>` (es.
     `https://www.agentcloud.agency`) e `http://localhost:3000`.
   - **Authorized redirect URIs**:
     `https://<project-ref>.supabase.co/auth/v1/callback` — per questo progetto
     `https://umnvmlfzclkuorwnevpu.supabase.co/auth/v1/callback`. Nessun altro
     URI: `/auth/callback` dell'app passa da Supabase, non da qui.
2. **Supabase → Authentication → Providers → Google**: abilitare e incollare
   Client ID / Secret del **nuovo** client.
3. **Supabase → Authentication → URL Configuration**: Site URL =
   `NEXT_PUBLIC_SITE_URL`; Redirect URLs `<host>/auth/callback` e
   `http://localhost:3000/auth/callback`.
4. Lasciare invariati `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: restano il
   client delle integrazioni. Le credenziali del sign-in non vanno in `.env`.

Se manca la redirect URI di Supabase in Google Cloud Console, il login fallisce
con **`Error 400: redirect_uri_mismatch`**. Tenere i due client separati evita
anche che il consenso dei soli scope sensibili condizioni il sign-in.

Verifica rapida della URI inviata a Google:

```bash
curl -s -o /dev/null -D - \
  "https://<project-ref>.supabase.co/auth/v1/authorize?provider=google&redirect_to=<host>%2Fauth%2Fcallback" \
  -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" | grep -i '^location'
# → redirect_uri=https://<project-ref>.supabase.co/auth/v1/callback
```

---

## 4. CLI: installazione e troubleshooting

La CLI AgentCloud (`agentcloud`) è un pacchetto npm globale. Su macOS e Linux
c'è lo script rapido `cli/install.sh` (`curl | sh`), su Windows si passa da npm
o da WSL2.

### 4.1 Requisiti

- **Node.js >= 20** — il campo `engines` di `agentcloud-cli` lo richiede; la CLI
  si rifiuta di partire su versioni precedenti (ink 6 e altre dipendenze non
  funzionano con Node 18).
- **npm** — arriva con Node, ma alcune distribuzioni Linux lo distribuiscono in
  un pacchetto separato.
- **Connessione a Internet** — l'installazione scarica da `registry.npmjs.org`;
  login e chat parlano con `www.agentcloud.agency`.

```bash
node -v    # atteso: v20.x o superiore
npm -v
```

Se `node -v` è sotto la 20, aggiornare **prima** di installare. Con Node
vecchio l'installazione npm avverte ma procede (`npm warn EBADENGINE`) e poi la
CLI non si avvia; lo script rapido blocca prima di `npm install` con
`agentcloud: ERRORE: Trovato Node 18.x: serve la 20+`.

### 4.2 Installazione

macOS e Linux (script rapido):

```bash
curl -fsSL https://raw.githubusercontent.com/gabrieleforestieri0912-lab/AgentCloud/main/cli/install.sh | sh
```

Windows nativo, PowerShell o cmd:

```powershell
npm i -g agentcloud-cli
agentcloud --version
```

Windows con WSL2:

```powershell
wsl --install
# riavviare, aprire Ubuntu, poi:
```

```bash
curl -fsSL https://raw.githubusercontent.com/gabrieleforestieri0912-lab/AgentCloud/main/cli/install.sh | sh
```

Aggiornare Node:

```bash
# nvm (Unix)
nvm install 20 && nvm use 20
nvm alias default 20

# fnm
fnm install 20 && fnm use 20

# Homebrew (macOS)
brew install node        # oppure: brew upgrade node

# nvm-windows (terminale come amministratore)
nvm install 20
nvm use 20
```

### 4.3 Diagnostica

```bash
agentcloud doctor
```

Se la CLI non è installata:

```bash
curl -fsSL https://raw.githubusercontent.com/gabrieleforestieri0912-lab/AgentCloud/main/cli/install.sh | sh -s --diagnose
```

La diagnostica stampa OS, versioni di Node/npm, prefisso npm, PATH, spazio e
permessi sulla home: nessun token, nessuna credenziale.

### 4.4 Linux: EACCES su `npm install -g`

Sintomo:

```
npm ERR! code EACCES
npm ERR! syscall mkdir
npm ERR! path /usr/local/lib/node_modules/agentcloud-cli
```

Causa: il prefisso npm (`/usr/local` con Node di sistema, `/usr` con alcune
distro) appartiene a root, mentre `npm install -g` gira con i tuoi permessi.
**Non usare `sudo npm install -g`**: i pacchetti di proprietà di root eseguono
script di installazione arbitrari e corrompono i permessi di `~/.npm` e della
cartella globale.

Via (a), prefisso utente:

```bash
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global

# bash:
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.bashrc
# zsh:
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc

export PATH="$HOME/.npm-global/bin:$PATH"   # vale finché non riapri il terminale
```

```fish
# fish:
fish_add_path ~/.npm-global/bin
npm config set prefix ~/.npm-global
```

Poi riavviare l'installazione con lo script rapido.

Via (b), nvm: ogni versione vive in `~/.nvm` con il suo prefisso, quindi i
permessi non sono più un problema.

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
exec "$SHELL"
nvm install 20
nvm use 20
curl -fsSL https://raw.githubusercontent.com/gabrieleforestieri0912-lab/AgentCloud/main/cli/install.sh | sh
```

### 4.5 Linux: Node troppo vecchio (18.x)

Causa tipica: su Ubuntu/Debian la versione di Node nella repo della distro è
congelata (Ubuntu 24.04 include Node 18), quindi `apt upgrade` non porta mai
alla 20. Non mescolare i gestori.

```bash
# se Node viene da apt o snap, disinstallarlo prima:
sudo apt-get remove -y nodejs libnode-dev
sudo snap remove node

# NodeSource (Node gestito da apt):
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
exec "$SHELL"
nvm install 20 && nvm alias default 20
```

Fedora/RHEL: `sudo dnf install nodejs`, previa verifica con `dnf info nodejs`;
su flussi di modulo vecchi:

```bash
sudo dnf module reset nodejs && sudo dnf module enable nodejs:20
sudo dnf install nodejs
```

Arch:

```bash
sudo pacman -S nodejs npm
```

### 4.6 Linux: snap confinato

Sintomo: le installazioni globali con `npm i -g` "spariscono" o danno errori di
permesso anche dove la home è scrivibile. Controllare `which node`: se il
percorso è `/snap/…`, è lo snap confinato.

```bash
sudo snap remove node
nvm install 20 && nvm use 20
```

Con SELinux in enforcing (Fedora/RHEL) un EACCES con permessi POSIX corretti può
dipendere dallo security context: `ls -Z $(which node)`. Non risultano casi
osservati con questa CLI; se capita, aprire una issue con `agentcloud doctor`.

### 4.7 macOS

Xcode Command Line Tools mancanti (`xcode-select: note: No developer tools
were found`): servono a Homebrew, non alla CLI, che è tutta JavaScript.

```bash
xcode-select --install
brew install node
```

Homebrew e nvm vanno bene entrambi, ma non insieme: `which -a node` per capire
quale vince; se serve, `brew uninstall node`.

Apple Silicon sotto Rosetta: `node -p "process.arch"` risponde `x64` invece di
`arm64`. Usare Homebrew nativo:

```bash
/opt/homebrew/bin/brew install node
```

zsh è la shell predefinita: le aggiunte al PATH vanno in `~/.zshrc`, non in
`~/.bashrc`.

```zsh
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Con bash su macOS il file di login è `~/.bash_profile`.

### 4.8 Windows

`curl | sh` non funziona in PowerShell/cmd (`sh` non esiste): usare npm o WSL2.

Execution Policy:

```
npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because
running scripts is disabled on this system.
```

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
npm i -g agentcloud-cli
```

Oppure saltare lo script PowerShell:

```powershell
npm.cmd i -g agentcloud-cli
```

`agentcloud` non riconosciuto: i binari globali stanno in `%APPDATA%\npm`; se
quella cartella non è nel PATH il comando non viene trovato.

```powershell
"$env:APPDATA\npm"
[Environment]::SetEnvironmentVariable("Path",
  $env:Path + ";" + "$env:APPDATA\npm", "User")
```

Poi riaprire il terminale: il PATH si legge all'avvio della shell.

Vecchio host console (`conhost`): la TUI si disegna male. Usare Windows
Terminal, oppure il loop riga per riga:

```powershell
wt.exe
$env:AGENTCLOUD_NO_TUI = "1"
agentcloud chat
```

Per renderlo permanente:
`[Environment]::SetEnvironmentVariable("AGENTCLOUD_NO_TUI","1","User")`.

Percorsi utente con spazi o accenti (`C:\Users\Paolo Neri`): spostare prefix e
cache fuori dalla home.

```powershell
npm config set prefix "C:\npm\global"
npm config set cache  "C:\npm\cache"
```

Poi aggiungere `C:\npm\global` al PATH.

### 4.9 Problemi comuni

`agentcloud: command not found` dopo l'installazione: la cartella `bin` del
prefisso npm non è nel PATH della shell corrente. Tre controlli in ordine:

1. riaprire il terminale;
2. verificare dove sta il binario:

```bash
npm config get prefix
ls "$(npm config get prefix)/bin" | grep agentcloud
```

e aggiungere quella `bin` al file di inizializzazione giusto (`~/.bashrc`,
`~/.zshrc`, `fish_add_path`, `setx PATH` su Windows);

3. chiamare il binario col percorso completo:

```bash
"$(npm config get prefix)/bin/agentcloud" --version
```

`curl` mancante (`sh: curl: command not found`):

```bash
sudo apt-get install curl          # Ubuntu/Debian
sudo dnf install curl              # Fedora/RHEL
sudo pacman -S curl                # Arch
apk add curl                       # Alpine

# alternativa con wget:
wget -qO- https://raw.githubusercontent.com/gabrieleforestieri0912-lab/AgentCloud/main/cli/install.sh | sh
```

Errori SSL / proxy aziendale (`SELF_SIGNED_CERT_IN_CHAIN`,
`UNABLE_TO_VERIFY_LEAF_SIGNATURE`, `ETIMEDOUT`, `ENOTFOUND`, `curl: (60)`):

```bash
export HTTPS_PROXY=http://proxy.aziendale:porta
export HTTP_PROXY=http://proxy.aziendale:porta

npm config set proxy http://proxy.aziendale:porta
npm config set https-proxy http://proxy.aziendale:porta
```

Se il proxy sostituisce il certificato:

```bash
npm config set cafile /percorso/della/ca.pem
```

Evitare `npm config set strict-ssl false` come soluzione fissa: disattiva la
verifica per tutte le operazioni npm. Se serve per un test, rimuoverla subito:

```bash
npm config delete strict-ssl
```

Cache npm corrotta o installazione parziale (`EINTEGRITY`, `Unexpected end of
file`, CLI che si spezza dentro `dist/`):

```bash
npm uninstall -g agentcloud-cli
npm cache verify
npm i -g agentcloud-cli
agentcloud --version
```

`npm cache clean --force` solo se `verify` non basta: svuota la cache di tutti i
progetti.

Conflitti tra più Node/npm (`node -v` diverso a seconda del terminale):

```bash
which -a node      # macOS/Linux
where.exe node     # Windows
```

Lasciare una sola sorgente e disinstallare le altre:

```bash
sudo apt-get remove -y nodejs   # copia apt
sudo snap remove node           # copia snap
brew uninstall node             # copia brew
nvm alias default 20
```

Spazio o permessi sulla home insufficienti (`ENOSPC`): l'installazione scrive
in `~/.npm`, nel prefisso globale e in `~/.agentcloud`.

```bash
df -h ~
[ -w "$HOME" ] && echo "home scrivibile" || echo "home NON scrivibile"
```

Liberare spazio o spostare prefix e cache fuori dalla home. Se la home non è
scrivibile ed è davvero tua:

```bash
sudo chown -R "$(whoami)": "$HOME"
```

---

## 5. Controlli pre-rilascio

Checklist unica da eseguire prima di ogni deploy in produzione.

### 5.1 Codice

- [ ] `npm run build` passa (include il typecheck).
- [ ] `npm run typecheck` (`tsc --noEmit`) senza errori.
- [ ] `npm run lint` senza errori.
- [ ] `npm test` verde (gira anche in CI: `.github/workflows/web.yml`).
- [ ] Nessun segreto o valore di sviluppo committato; `.env.local` non è tracciato.
- [ ] Le modifiche a rotte pubbliche/protette rispettano `public-paths.ts` (le pagine legali devono restare pubbliche per la verifica OAuth).

### 5.2 Variabili d'ambiente

- [ ] Tutte le variabili del §2 sono presenti su Vercel per **Production e Preview**, non solo in `.env.local`.
- [ ] `NEXT_PUBLIC_SITE_URL` punta all'host canonico di produzione.
- [ ] `TENANT_STORE_KEY` è una stringa casuale, non un default `dev-*`.
- [ ] `OAUTH_TOKEN_ENCRYPTION_KEY` (o `TENANT_STORE_KEY`) presente: in produzione il vault fallisce chiuso senza.
- [ ] `INTEGRATIONS_TOKEN_ENCRYPTION_KEY`, `SHOPIFY_TOKEN_ENCRYPTION_KEY`, `GOOGLE_TOKEN_ENCRYPTION_KEY` presenti se i rispettivi connettori sono attivi.
- [ ] `CRON_SECRET` presente e identico al vault secret Supabase.
- [ ] `ADMIN_API_TOKEN` e `ADMIN_EMAILS` valorizzati.
- [ ] Chiavi Stripe **live** e `STRIPE_WEBHOOK_SECRET` aggiornato.

### 5.3 Webhook

- [ ] Stripe: webhook con i 4 eventi `checkout.session.completed`, `invoice.paid`, `customer.subscription.updated`, `customer.subscription.deleted`.
- [ ] Stripe: metered price per l'overage creato e referenziato da `STRIPE_OVERAGE_PRICE_ID`.
- [ ] PayPal: webhook configurato e `PAYPAL_WEBHOOK_ID` del modo corretto (`sandbox`/`live`).
- [ ] `POST /api/email/webhook` protetto da `EMAIL_WEBHOOK_SECRET`.
- [ ] WhatsApp: `WHATSAPP_VERIFY_TOKEN` e `WHATSAPP_APP_SECRET` allineati alla dashboard Meta.
- [ ] Shopify: Allowed redirection URLs = `SHOPIFY_REDIRECT_URI` (host **www**), stessi scope in `shopify.app.toml` e `SHOPIFY_SCOPES`; i 3 topic GDPR e `app/uninstalled` configurati nel Partner Dashboard.

### 5.4 Email

- [ ] Dominio mittente verificato su Resend.
- [ ] SMTP Supabase puntato a `smtp.resend.com` con password `RESEND_API_KEY` e mittente del dominio verificato.
- [ ] Template "Magic Link" con `{{ .Token }}` (altrimenti l'accesso con codice arriva senza codice).
- [ ] `RESEND_API_KEY` presente; `EMAIL_WEBHOOK_SECRET` se il webhook è attivo.

### 5.5 Supabase

- [ ] Schemi del §3.2 rieseguiti nell'ordine indicato, incluso il trigger `handle_new_user`.
- [ ] `schema-rls-service-role-fix.sql` applicato dopo la creazione delle tabelle.
- [ ] `schema-profiles-role-guard.sql` applicato dopo `schema-admin-role.sql`.
- [ ] Site URL = `NEXT_PUBLIC_SITE_URL`; Redirect URLs con `<host>/auth/callback` e `http://localhost:3000/auth/callback`.
- [ ] Provider Google in Supabase abilitato con il client dedicato al sign-in.
- [ ] Redirect URI `https://umnvmlfzclkuorwnevpu.supabase.co/auth/v1/callback` registrata su Google Cloud Console.
- [ ] Realtime attivo per le tabelle degli agenti (Mission Control).

### 5.6 Cron e agenti

- [ ] Estensioni `pg_cron` e `pg_net` abilitate su Supabase.
- [ ] Vault secret `AGENTS_WORKER_CRON_SECRET` creato con lo stesso valore di `CRON_SECRET`.
- [ ] Job `agentcloud-agents-worker` presente e attivo (`select * from cron.job;`).
- [ ] `app.site_url` corretto per il database di produzione.
- [ ] Cron Vercel `/api/cron/refresh-connectors` e `/api/billing/notify-expiring` attivi (`vercel.json`) e token dei connettori rinnovati.
- [ ] In assenza di pg_cron, cron alternativo che chiama `/api/agents/worker` con `x-vercel-cron-authorization`.
- [ ] Verifica manuale: schedule → "Esegui ora" → run in Mission Control → Replay con i passi.
- [ ] Verifica della pausa automatica dopo 3 fallimenti consecutivi.

### 5.7 Connettori

- [ ] App Google **non** in modalità Testing: con Testing i refresh token scadono dopo 7 giorni.
- [ ] Verifica Google completata per gli scope sensibili; privacy policy e termini pubblicati e collegati nella schermata di consenso.
- [ ] Redirect URI di produzione registrati presso ogni provider (vedi [INTEGRATIONS.md](./INTEGRATIONS.md)).
- [ ] `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET` e i client ID/secret impostati su Vercel (Production e Preview).
- [ ] `supabase/schema-connector-connections.sql` applicato.
- [ ] Revoca da un account Google/Notion testata: la connessione passa a `needs_reauth` e l'interfaccia lo mostra.
- [ ] Server MCP configurati con OAuth 2.1 e registrazione dinamica del client, se prevista.

### 5.8 Smoke test dopo il deploy

- [ ] `/` e le pagine legali rispondono senza login.
- [ ] Login con Google, email/password e codice via email funzionano.
- [ ] `/dashboard`, `/chat` e un agente rispondono con la sessione.
- [ ] Un acquisto di prova arriva al webhook e attiva `subscriptions` + `user_agents`.
- [ ] Il worker degli agenti risponde 200 con `Bearer $CRON_SECRET`.
- [ ] `npx wrangler deployments list` (solo se si usa Cloudflare) mostra la versione attesa.
