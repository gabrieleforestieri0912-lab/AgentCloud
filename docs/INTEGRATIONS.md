# Integrazioni

Come AgentCloud collega app esterne: MCP e OAuth nativo, setup dei provider,
quote e scope, Shopify, WooCommerce, verifica Google e checklist di go-live.
Per i dettagli di sicurezza/retention vedi [`SECURITY.md`](./SECURITY.md), per il
deploy [`OPERATIONS.md`](./OPERATIONS.md).

## Indice

1. [Modello di integrazione](#1-modello-di-integrazione)
2. [Provider generici: setup OAuth](#2-provider-generici-setup-oauth)
3. [Quote, limiti e scope](#3-quote-limiti-e-scope)
4. [Shopify](#4-shopify)
5. [WooCommerce](#5-woocommerce)
6. [Verifica Google OAuth (Trust & Safety)](#6-verifica-google-oauth-trust--safety)
7. [Go-live: checklist unica](#7-go-live-checklist-unica)

---

## 1. Modello di integrazione

Due livelli con lo stesso contratto:

- **MCP (Model Context Protocol)** — standard per collegare app esterne:
  pagina utente `/dashboard/apps`, registro `src/lib/mcp/registry.ts`,
  moduli `src/lib/mcp/*`, API `src/app/api/mcp/*`, tabella
  `public.mcp_connections` (`supabase/schema-mcp.sql`).
- **OAuth nativo** — per le app senza server MCP: OAuth2 + API REST dirette
  (`src/lib/integrations/api-proxy.ts` per GitHub/ClickUp/Asana, chiamate
  dirette alle API). Layer multi-tenant su `tenant_integrations`.

Architettura del layer nativo:

- adapter in `src/lib/integrations/providers/<provider>.ts` (interfaccia
  `IntegrationProvider` in `src/lib/integrations/types.ts`);
- riga in `tenant_integrations` (token cifrati app-level);
- voce in `IMPLEMENTED_PROVIDERS` (`src/lib/integrations/catalog.ts`);
- voce nel catalogo `src/lib/integrations.ts` con `available: true`.

Provider disponibili (13): **Notion, Slack, HubSpot, Google Sheets, GitHub,
ClickUp, Asana, Google Drive, Airtable, Trello, WooCommerce, Mailchimp,
Microsoft 365**. Il catalogo unico (`src/lib/integrations.ts`) alimenta la
pagina pubblica, la dashboard e le skill.

App live nel catalogo: 22 su 79 totali (le altre "Prossimamente"). Le
integrazioni generiche usano OAuth multi-tenant: un solo client OAuth per
tutti gli utenti, token cifrati con `TOKEN_ENCRYPTION_KEY`.

Riferimenti: `src/lib/integrations/providers/*`, `src/lib/integrations/catalog.ts`,
`supabase/schema-integrations.sql`, `supabase/schema-mcp.sql`.

## 2. Provider generici: setup OAuth

Setup per i 7 provider "core" (Notion, Slack, HubSpot, Google Sheets, GitHub,
ClickUp, Asana). Gli altri 6 (Drive, Airtable, Trello, WooCommerce, Mailchimp,
Microsoft 365) seguono lo stesso pattern con le proprie env.

### Variabili d'ambiente

| Provider | Env richieste | Note |
| --- | --- | --- |
| Notion | `NOTION_OAUTH_CLIENT_ID`, `NOTION_OAUTH_CLIENT_SECRET` | redirect `.../api/integrations/notion/callback` |
| Slack | `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET`, `SLACK_SIGNING_SECRET` | webhook signing |
| HubSpot | `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` | |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_SCOPES` | tool agente via API diretta |
| ClickUp | `CLICKUP_CLIENT_ID`, `CLICKUP_CLIENT_SECRET` | |
| Asana | `ASANA_CLIENT_ID`, `ASANA_CLIENT_SECRET`, `ASANA_SCOPES` | |
| Google Sheets | riusa il Google client (`GOOGLE_CLIENT_ID`/`SECRET`) | redirect `.../api/integrations/google_sheets/callback` |
| Batch 2 (Drive, Airtable, Trello, WooCommerce, Mailchimp, Microsoft, Google Docs/Forms/Analytics) | `AIRTABLE_CLIENT_ID/SECRET`, `TRELLO_API_KEY` (+ `TRELLO_API_SECRET`), `WOO…`, `MAILCHIMP…`, `MS_…`, `GOOGLE_DOCS_/FORMS_/ANALYTICS_` | `MS_TENANT_ID` default `common`; `MS_SHAREPOINT=1` abilita SharePoint |

### Procedura generale

1. Crea l'app OAuth presso il provider (app pubblica, non personale).
2. Registra il redirect URI di produzione: `https://<host>/api/integrations/<provider>/callback`.
3. Inserisci client id/secret in Vercel (Production e Preview).
4. Imposta `TOKEN_ENCRYPTION_KEY` (cifratura dei token at-rest).
5. Verifica il flusso: `/dashboard/integrations` → "Connetti" → consenso → stato
   `connected`.
6. Per server MCP esterni: OAuth 2.1 con registrazione dinamica del client.

### Cifra dei token

I token vivono in `tenant_integrations` cifrati app-level. La chiave
`TOKEN_ENCRYPTION_KEY` è obbligatoria in produzione; senza di essa le
connessioni non si possono cifrare/salvare.

## 3. Quote, limiti e scope

Tabella riassuntiva (fonte: catalogo corrente; i valori sono quelli in vigore).

| Provider | Costo API | Quote | Scope scelti | Note |
| --- | --- | --- | --- | --- |
| Microsoft Outlook (Graph) | Gratuito (mai metered) | 10.000 req/10 min per app+mailbox, 4 concorrenti | `offline_access User.Read Mail.Read Mail.ReadWrite Calendars.ReadWrite Mail.Send` (delegati) | Publisher verification gratuita; `Mail.Send` in chiaro perché il tool richiede approvazione |
| Google (Gmail/Sheets/Drive) | Gratuito entro quote | Per-progetto; Gmail: 250 quota units/user/sec | `gmail.readonly`, `gmail.compose`, `spreadsheets`, `drive.file` (minimi) | App in Testing ha refresh token di 7 giorni |
| Notion | Gratuito | Interno, rate limit per integrazione | `read_content`, `update_content`, `insert_content` | |
| Slack | Gratuito | Tier-based, generosi | `chat:write`, `channels:read`, `users:read` | signing secret obbligatorio |
| HubSpot | Gratuito | 100 req/10 sec (private app) | `crm.objects.contacts.read/write`, `crm.objects.deals.read` | |
| GitHub | Gratuito | 5.000 req/h (autenticato) | `repo`, `read:org` (minimi) | tool agente via API diretta |
| ClickUp | Gratuito | 100 req/min | `task:read`, `task:write` | |
| Asana | Gratuito | 150 req/min | `default` (lettura/scrittura task) | |
| Airtable | Gratuito | 5 req/sec per base | `data.records:read/write` | |
| Trello | Gratuito | 300 req/10 sec | `read`, `write` | API key + secret |
| WooCommerce | Gratuito (self-hosted) | Dipende dall'host | `read`, `write` (REST API) | vedi §5 |
| Mailchimp | Gratuito entro piano | 10 req/sec | `read`, `write` | |
| Microsoft 365 / Graph (non Outlook) | Gratuito entro quote | Come Outlook | scope per risorsa (files, sites) | |

Per i limiti esatti e aggiornati consulta la documentazione del provider; la
tabella è un orientamento, non un contratto.

## 4. Shopify

### 4.1 OAuth multi-tenant

App pubblica installabile da qualsiasi merchant. Tabelle:
`shopify_connections` (token cifrati AES-256-GCM). Schema:
`supabase/schema-shopify-oauth.sql`. Flusso: install → callback → webhooks.

Env: `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_SCOPES`,
`TENANT_STORE_KEY` (cifratura).

### 4.2 App embedded (App Bridge)

L'app gira dentro l'amministratore Shopify (iframe). Pezzi coinvolti:

| Dove | Cosa |
| --- | --- |
| `src/app/layout.tsx` | `<meta name="shopify-api-key">` + script App Bridge da CDN |
| `src/app/shopify/page.tsx` | pagina incapsulata (`application_url` in `shopify.app.toml`) |
| `src/app/shopify/embedded-app.tsx` | pannello: chiede il session token e chiama il backend |

Il session token è JWT HS256 con `aud`, `exp`/`nbf`, `dest`/`iss`: il backend
lo verifica. Verificare che la firma e la scadenza siano controllate.

### 4.3 Privacy webhooks (compliance)

Un solo URL per i tre topic di conformità; Shopify manda `X-Shopify-Topic` e
l'endpoint smista. Conserviamo solo lo stretto necessario (dati di contatto
minimi, nessun payload commerciale). Firma HMAC verificata. Checklist Partner
Dashboard: privacy policy e ToS pubblicati e collegati, endpoint registrati,
scadenza token gestita.

Riferimenti: `src/lib/shopify/compliance.ts`, `docs/` (questo file). I vincoli
di retention e GDPR sono in [`SECURITY.md`](./SECURITY.md).

### 4.4 Go-live Shopify

- App non in modalità Testing (refresh token 7 giorni).
- Verifica dell'app completata per gli scope sensibili.
- Privacy policy e ToS pubblicati.
- Redirect URI di produzione registrati.
- Webhook di conformità registrati e testati (revoca → `needs_reauth`).

## 5. WooCommerce

WooCommerce **non** funziona come le altre integrazioni: non c'è un campo dove
incollare una "API key" nel flusso OAuth standard, perché WooCommerce è
self-hosted.

Differenze:

| | Gmail, Slack, Notion, HubSpot | WooCommerce |
| --- | --- | --- |
| Auth | OAuth centralizzato | REST API key generata nel pannello del merchant |
| Token | Cifrati in `tenant_integrations` | Chiave/secret del merchant, cifrati allo stesso modo |
| Setup | Un clic | Il merchant genera consumer key/secret e li incolla |

Setup passo-passo:

1. Il merchant apre WooCommerce → Impostazioni → Avanzate → API REST → Aggiungi
   chiave. Permessi: Lettura/Scrittura. Copia consumer key e consumer secret.
2. In AgentCloud: `/dashboard/integrations` → WooCommerce → incolla key/secret
   e l'URL del sito.
3. Verifica: stato `connected`, chiamata di test al catalogo prodotti.

Troubleshooting: se la card resta in attesa, le credenziali non sono ancora
arrivate — ricarica la pagina. Controlla i permessi (servono Lettura/Scrittura,
non solo Lettura) e che il sito sia raggiungibile pubblicamente (no
autenticazione HTTP). Dettagli: `src/lib/integrations/providers/woocommerce.ts`.

## 6. Verifica Google OAuth (Trust & Safety)

Per usare Gmail/Drive in produzione serve la verifica dell'app Google per gli
scope sensibili. Serve tempo (settimane): avviare in anticipo.

Punti chiave:

- App **non** in modalità Testing (i refresh token scadono dopo 7 giorni):
  passare a *In production*.
- Privacy policy e ToS pubblicati e collegati nella schermata di consenso.
- Redirect URI di produzione registrati (incluso
  `https://<project-ref>.supabase.co/auth/v1/callback` per il sign-in).
- Video che mostri **il consenso OAuth per intero** (non saltare il passaggio
  di autorizzazione).
- Publisher verification per gli scope sensibili.

Vincoli di trattamento e prove da conservare sono in
[`SECURITY.md`](./SECURITY.md). La procedura passo-passo (UI Google Cloud,
troubleshooting `redirect_uri_mismatch`, popup bloccati) resta nella
documentazione operativa del progetto.

## 7. Go-live: checklist unica

- [ ] App Google non in modalità Testing; verifica completata per gli scope
      sensibili.
- [ ] Privacy policy e ToS pubblicati e collegati.
- [ ] Redirect URI di produzione registrati presso ogni provider.
- [ ] `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, client id/secret impostati su
      Vercel (Production e Preview).
- [ ] Cron attivo e funzionante (`/api/cron/refresh-connectors`, giornaliero).
- [ ] Per server MCP: OAuth 2.1 con registrazione dinamica del client.
- [ ] Revoca da account Google/Notion testata: la connessione passa a
      `needs_reauth` e l'interfaccia lo mostra.
- [ ] Shopify: webhooks di conformità registrati e testati.
- [ ] WooCommerce: test end-to-end con un sito reale.
- [ ] Quote e limiti verificati sui provider usati.
