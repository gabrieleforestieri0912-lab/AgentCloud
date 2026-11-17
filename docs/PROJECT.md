# AgentCloud

**v0.5.0** — Piattaforma di agenti AI: marketplace, chat, dashboard, billing **Stripe + PayPal** (Klarna/Amazon Pay) con overage, **79 integrazioni** (22 disponibili + 57 Prossimamente), backend Claude (Anthropic), **Shopify + Google OAuth multi-tenant + generic integrations (Notion/Slack/HubSpot/Google Sheets/GitHub/ClickUp/Asana)**, account unificato e i miei abbonamenti, interfaccia disponibile in 15 lingue.

---

## Stack

- **Next.js 16.2.9** (Turbopack) — framework
- **React 19.2.4** — UI
- **Tailwind CSS v4** — styling (`@theme`-based)
- **TypeScript ^5** — type safety
- **Supabase Auth** — autenticazione (email + password, Google OAuth, **accesso con codice via email**, sessioni `@supabase/ssr`)
- **Supabase** — database (billing, usage, rate limits, `tenant_integrations`) + form storage
- **Stripe + PayPal** — checkout dinamico, abbonamenti, customer portal, **overage billing** (Billing Meter), **Klarna** e **Amazon Pay** abilitati su Stripe Checkout
- **Anthropic Claude** — backend LLM unico (agenti `/api/agent/run`, chat `/api/chat`), risposte in **streaming parola per parola** + indicatore *Sta lavorando su* app collegata
- **Resend** — email transazionali
- **Simple Icons** — icone brand originali (42 integrazioni/hero) · **Lucide** — icone UI

---

## Struttura (sintesi)

```
src/
├── proxy.ts                 # Supabase session middleware (route pubbliche vs protette, waitlist-only)
├── app/
│   ├── layout.tsx           # Metadata dinamici, LanguageProvider + CartProvider
│   ├── page.tsx             # Homepage (hero + sezioni landing)
│   ├── dashboard/page.tsx   # Dashboard (server, dati reali Supabase)
│   ├── dashboard/integrations/page.tsx # Integrazioni 42 app (generic OAuth, stato connesso, tenant_integrations)
│   ├── dashboard/subscriptions/page.tsx # I miei abbonamenti (attivi, storico, Stripe portal + PayPal)
│   ├── chat/page.tsx        # Chat generica (Claude + indicatore Sta lavorando su app collegata)
│   ├── agents/page.tsx      # Marketplace filtrato dai feature flag
│   ├── agents/[slug]/page.tsx        # Dettaglio agente (localizzato, già acquistato → Apri in chat)
│   ├── agents/[slug]/deploy/         # Gate server + wizard client (connesso via integrations status API)
│   ├── agent/[id]/page.tsx  # Chat di un agente (protetto)
│   ├── a/[slug]/            # Pagina pubblica agente + chat embed
│   ├── account/page.tsx     # Account unificato (profilo + piano + connessioni + impostazioni) — /settings redirect
│   ├── cart/page.tsx        # Carrello (agenti + bundle, svuota fixato, badge rosso)
│   ├── bundles/page.tsx     # Bundle con pricing coerente (sconti 12/22/35%)
│   ├── login | signup | waitlist | contact | privacy | terms
│   └── api/
│       ├── agent/run/       # POST — esecuzione agente (Claude) + tool, limiti e rate limit
│       ├── billing/webhook/ # POST — webhook Stripe (attivazione, rinnovo, cancellazione)
│       ├── billing/paypal/create|webhook/ # PayPal Billing Subscriptions (mirror Stripe)
│       ├── billing/payment-link/ · billing/portal/ · billing/notify-expiring/
│       ├── checkout/        # Stripe Checkout Session (prezzo dinamico, Klarna/Amazon Pay)
│       ├── cart/ · cart/checkout/ # Carrello multi-agente (Stripe Checkout con Klarna/Amazon Pay)
│       ├── integrations/[provider]/{authorize,callback,disconnect} + status # Generic OAuth 7 provider
│       ├── user/owned/      # GET owned slugs per badge Già acquistato
│       ├── admin/           # Admin API (Bearer ADMIN_API_TOKEN)
│       ├── email/send/      # Admin-only
│       ├── notifications/   # Campanella (elenco + read)
│       ├── shopify/ · google/ # OAuth multi-tenant legacy (shopify_connections, google_connections)
│       └── waitlist | contact | sitemap
├── components/              # Navbar (cart icon-only prima di campanella, pannelli link migliorati), ChatInterface (working-on), AgentCard (Già acquistato), IntegrationsGrid (41), BundleCard, CartProvider…
└── lib/
    ├── i18n/                # dictionaries (it/en), locale, api-errors, agentCatalog
    ├── billing/ · stripe/ · paypal/ # pricing, overage, PayPal REST (sandbox/live)
    ├── agents/ · integrations/ # registry, feature-flags, generic providers (notion/slack/hubspot/google_sheets/github/clickup/asana)
    ├── brands.ts            # 42 brand (simple-icons + custom Microsoft)
    ├── integrations.ts      # Catalogo 79 integrazioni (22 disponibili + 57 Prossimamente: Microsoft/Google suite)
    └── site-url.ts          # getSiteUrl()
```

---

## Routes

| Path | Pagina | Accesso |
|------|--------|---------|
| `/` | Homepage | Pubblico |
| `/agents`, `/agents/[slug]`, `/agents/[slug]/deploy` | Marketplace / dettaglio / deploy | Pubblico |
| `/a/[slug]` | Chat pubblica agente (embed) | Pubblico |
| `/waitlist`, `/contact`, `/about`, `/integrations`, `/privacy`, `/terms`, `/refunds`, `/login`, `/signup` | Landing/legal/auth | Pubblico |
| `/apps` | Indice "App ed estensioni" (4 card → pagine client) | Pubblico |
| `/cli`, `/extension`, `/desktop`, `/mobile` | Pagina dedicata di ogni client, con installazione e istruzioni (i18n IT/EN/ES/DE/FR) | Pubblico |
| `/features/[slug]` | Dettaglio funzionalità (`agents`, `integrations`, `chat`, `dashboard`) — link "Vedi dettagli" in home | Pubblico |
| `/shopify` | Pannello dell'app incapsulata (App Bridge + session token), `application_url` dell'app Shopify | Pubblico (lo apre l'admin Shopify, il merchant può non avere un account) |
| `/cli/auth` | Autorizzazione CLI (token al server locale su 127.0.0.1) | Protetto (eccezione in `public-paths.ts`) |
| `/chat` | Chat generica (con indicatore app collegata) | Protetto (Supabase) |
| `/agent/[id]` | Chat agente | Protetto (Supabase) |
| `/dashboard` | Dashboard | Protetto |
| `/dashboard/integrations` | Integrazioni 42 app (generic OAuth) | Protetto |
| `/dashboard/subscriptions` | I miei abbonamenti (attivi, storico) | Protetto |
| `/account` | Account unificato (profilo + impostazioni) — `/settings` redirect | Protetto |
| `/cart`, `/bundles` | Carrello + Bundle (pricing coerente) | Pubblico (carrello sync) |

**API pubbliche**: `agent/run` (anon limitato), `billing/webhook`, `billing/paypal/webhook`, `billing/payment-link`, `checkout`, `cart`, `cart/checkout` (Klarna/Amazon Pay), `user/owned`, `email/webhook`, `email/send` (Bearer admin), `whatsapp/webhook`, `chat`, `embed/[slug]`, `notifications`, `shopify/install`, `shopify/callback`, `shopify/webhooks`, `shopify/status`, `shopify/session` (session token), `admin/tenants` (Bearer admin), `waitlist`, `contact`, `sitemap`.
**API protette (Supabase)**: `billing/portal`, `billing/paypal/create` (ri-verifica sessione), `integrations/[provider]/{authorize,callback,disconnect,status}` (generic OAuth, signed state).

---

## Design System

### Brand Colors
- **CTA azzurri**: `#1F4FE0` — bottoni e accenti principali della landing
- **brand**: `#038bfe` — scala di accento e decorazioni
- **pink**: `#e879a8` · **purple**: `#c084fc` · **orange**: `#f97316` · **indigo**: `#a78bfa`
- **neutral**: grigi — testo, bordi, background

### Layout
- `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` · sezioni `py-24` · `rounded-xl/2xl/full`
- **Ultra-wide (≥1920px)**: breakpoint custom `3xl` (`--breakpoint-3xl` in `globals.css`) — contenitori principali fino a `3xl:max-w-[1720px]`, griglie marketplace/features a 4 colonne; sotto i 1920px i layout restano invariati
- La landing usa il tema chiaro, inclusa la sezione Integrazioni (pannello a tema chiaro su ogni tema). Le pagine interne supportano i temi chiaro e scuro.

### Tema chiaro / scuro
- Il tema è una classe su `<html>` (`light` | `dark`) scritta da `themeInitScript()` prima dell'idratazione: per questo `<html>` ha `suppressHydrationWarning` (senza, React ri-renderizza l'albero e il tema lampeggia).
- Entrambi i temi sono supportati. La landing adotta il chiaro, compresa la sezione Integrazioni; il layer `html.light` in `globals.css` applica i token `--ac-*` (inchiostro, superfici, azzurro).
- Tre casi da ricordare quando si aggiunge stile:
  1. classi normali (`bg-neutral-900`, `text-white`) → coperte dal layer;
  2. **valori arbitrari** (`bg-white/[0.02]`, `border-white/[0.06]`) → vanno mappati a mano nel layer, altrimenti restano bianchi su bianco;
  3. **colori passati come prop/attributo SVG** (grafici Recharts, loghi dei marchi) → non sono classi Tailwind: si gestiscono con CSS mirato (vince sugli attributi di presentazione) o con una classe marker, come `.brand-mark-themed` in `BrandIcon`.

### Font
- Primary: **Manrope** (400–900) · Fallback: **Inter**

### Animazioni
- `fade-in-up`, `fade-in-left`, `fade-in-right`, `scale-in` (reveal on scroll)
- Stagger `animate-stagger-1..6` (80ms) · typing indicator `typing-pulse`

---

## i18n

- **Quindici lingue**: `en` (default), `it`, `es`, `de`, `fr`, `zh`, `ja`, `ru`, `fi`, `ro`, `hu`, `ar`, `sk`, `pl`, `el` — switch nella navbar e in `WaitlistForm` (cookie `agentcloud_locale`, URL invariati; senza cookie si usa paese/Accept-Language, mappa in `constants.ts`).
- Dizionari completi in `src/lib/i18n/dictionaries.ts` (`Dictionary = typeof it`).
- Overlay italiani per tutto il catalogo agenti in `agentCatalog.ts` + `localizeAgent`.
- Errori delle API localizzati via `src/lib/i18n/api-errors.ts` (legge la stessa cookie).
- Testi legali (privacy, termini, rimborsi) **tutti** in `src/lib/i18n/legal.ts` (`getLegalDocument`): i documenti per esteso in `it`/`en` e le traduzioni complete `es`/`de`/`fr`, usati **solo** dalle pagine server `/privacy`, `/terms`, `/refunds`, così non entrano nel bundle client. Nel dizionario restano unicamente i link incrociati (`legal.see*`) e le tre `legal.<documento>.backHome`: nessun corpo di documento, nessuna lettura di `.sections` dall'interfaccia (il test lo impedisce).
  - `LegalTranslation` non è `Partial`: se a una lingua manca un campo il typecheck fallisce, invece di far ricadere l'italiano o l'inglese sotto un'altra lingua.

### Non mischiare le lingue

Regola: una stringa in `es`/`de`/`fr` è **solo** nella sua lingua. Ammessi unicamente prestiti e nomi propri che nelle altre lingue si scrivono davvero così (`Dashboard`, `Marketplace`, `Basic`, `Pro`, `Max`, `Gmail`, i nomi degli agenti demo) e i segnaposto (`{n} min`).

Regola (da verificare in review, nessun test automatico presente): una stringa in `es`/`de`/`fr` è **solo** nella sua lingua. Ammessi unicamente prestiti e nomi propri che nelle altre lingue si scrivono davvero così (`Dashboard`, `Marketplace`, `Basic`, `Pro`, `Max`, `Gmail`, i nomi degli agenti demo) e i segnaposto (`{n} min`).

La regola prevede quattro casi da controllare: chiavi mancanti/in più, stringhe lunghe copiate da `it` o `en`, **parole inglesi isolate** rimaste tali (`Password`, `Tools`, `Custom`), e frasi quasi identiche alla fonte (l'inglese con una parola cambiata, come era `es.dashboard.googleConnectDesc` al 86% di parole in comune). Aggiungendo una stringa tradotta non serve toccare altro; se invece è un prestito legittimo, va aggiunto a `LOANWORDS`.

### Lingua delle risposte degli agenti

- L'agente risponde nella lingua **dell'ultimo messaggio dell'utente** e, quando quel messaggio non ne indica una (una parola sola, un nome proprio, un numero, un'emoji), nella lingua della **piattaforma** (cookie `agentcloud_locale`).
- La lingua la decide il codice in `src/lib/agents/language.ts` (`replyLanguage` → `detectLanguage`) e viene scritta in chiaro nel system prompt (`withLanguageDirective`), **non** lasciata al modello: i prompt degli agenti e i risultati dei tool contengono molto testo in italiano, e senza un ordine esplicito la risposta seguiva quel materiale (piattaforma tedesca + messaggio in inglese ⇒ risposta in italiano).
- Vale per tutte le chiamate al modello: `/api/chat` (agenti e chat di piattaforma, quest'ultima costruita già nella lingua della risposta) e `/api/agent/run`.
- Rilevamento, default e direttive sono implementati in `src/lib/agents/language.ts` (`replyLanguage` → `detectLanguage`, nessun test automatico presente).

## Autenticazione

- **Supabase Auth** offre tre metodi, tutti disponibili su `/login`: email + password, **Google OAuth** e **accesso con codice via email (OTP)**.
- Sessioni SSR con `@supabase/ssr`: `src/lib/supabase/server.ts` (server), `client.ts` (browser), proxy in `src/proxy.ts`.
- `profiles` popolati automaticamente dal trigger `handle_new_user` (vedi `schema.sql`).
- ID utente = UUID `auth.users.id` (niente più `user_2…` di Clerk).

### Accesso con codice via email (OTP)

- Flusso senza password: l'utente inserisce l'email, riceve un **codice a 6 cifre** e lo conferma. Lato client: `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })` per l'invio e `supabase.auth.verifyOtp({ email, token, type: "email" })` per la conferma. `shouldCreateUser: false` impedisce di creare account per email sconosciute; il messaggio mostrato è **sempre generico** (anti-enumerazione), anche se l'invio fallisce.
- Disponibile sia su `/login` (`src/app/login/page.tsx`) sia nel **pannello dell'estensione** (`extension/sidepanel`), che chiama direttamente le REST `POST /auth/v1/otp` e `POST /auth/v1/verify` con la anon key. La sessione che ne esce è una sessione Supabase normale: passano sia il gate di `src/proxy.ts` (cookie) sia il `Bearer` dell'estensione.
- I passi post-accesso condivisi con il login da password (riscatto waitlist, `profiles.auth_method_completed`, referral, redirect) sono in `completeSignIn()` in `src/app/login/page.tsx`.
- **Prerequisiti Supabase** (dashboard, non `.env`):
  1. **SMTP custom → Resend** (Authentication → SMTP): host `smtp.resend.com`, user `resend`, password = `RESEND_API_KEY`, mittente = dominio verificato su Resend. Così la mail parte davvero dal dominio di Resend.
  2. Il **template email "Magic Link"** deve contenere `{{ .Token }}` (di default c'è solo `{{ .ConfirmationURL }}`): senza il token l'email arriva **senza codice**.
  3. L'OTP è a **6 cifre** (default GoTrue). Cambiandolo vanno aggiornati `maxlength` e validazione nel pannello e in `/login`.

### Google sign-in (redirect URI)

Il pulsante «Continua con Google» usa `supabase.auth.signInWithOAuth({ provider: "google", redirectTo: <origin>/auth/callback })`: Supabase costruisce la URL di Google e ci mette il **proprio** callback, non quello dell'app.

**Usa un client OAuth dedicato per il sign-in, separato da quello di Gmail/Calendar/Sheets.** Sono due flussi diversi e vanno tenuti su due client Google distinti:

| | Sign-in (Supabase Auth) | Gmail/Calendar/Sheets (integrazione) |
|---|---|---|
| Chi lo configura | Dashboard Supabase | `.env` (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) |
| Redirect URI | `https://<project-ref>.supabase.co/auth/v1/callback` | `https://<host>/api/auth/google/callback` + `https://<host>/api/integrations/google_sheets/callback` |
| Scope | `openid`, `userinfo.email`, `userinfo.profile` (non sensibili) | `gmail.modify`, `calendar`, `spreadsheets` (sensibili) |
| Client ID | solo nella dashboard Supabase | `GOOGLE_CLIENT_ID` |

#### Setup del client dedicato al sign-in

1. **Google Cloud Console** → Credentials → **Create credentials → OAuth client ID**, tipo **Web application**.
   - Nome suggerito: `AgentCloud – Sign in with Google (Supabase)`.
   - **Authorized JavaScript origins**: `https://<host>` (es. `https://www.agentcloud.agency`) e `http://localhost:3000`.
   - **Authorized redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback`
     (per questo progetto: `https://umnvmlfzclkuorwnevpu.supabase.co/auth/v1/callback`).
     Nessun altro URI: la callback dell'app `/auth/callback` va su Supabase, **non** qui.
2. **Supabase** → Authentication → **Providers → Google**: abilita e incolla **Client ID / Secret** del *nuovo* client. Non usare più le credenziali di Gmail/Calendar.
3. **Supabase** → Authentication → **URL Configuration**: **Site URL** = `NEXT_PUBLIC_SITE_URL`; in **Redirect URLs** `<host>/auth/callback` (e `http://localhost:3000/auth/callback`).
4. **Lascia invariato** `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `.env`: restano il client di Gmail/Calendar/Sheets. Le credenziali del sign-in **non** vanno in `.env`, restano solo nella dashboard Supabase.

> ⚠️ Se manca la redirect URI di Supabase in Google Cloud Console, il login Google fallisce con **`Error 400: redirect_uri_mismatch`** («Access blocked: This app's request is invalid»). Tenere i due client separati evita anche che il consenso dei soli scope sensibili (Gmail/Calendar) condizioni il sign-in.

Verifica rapida della URI inviata a Google:

```bash
curl -s -o /dev/null -D - \
  "https://<project-ref>.supabase.co/auth/v1/authorize?provider=google&redirect_to=<host>%2Fauth%2Fcallback" \
  -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" | grep -i '^location'
# → redirect_uri=https://<project-ref>.supabase.co/auth/v1/callback
```

---

## Billing

- **Piani della landing**: Free, Basic, Pro e Max. Prezzi, crediti e limiti commerciali sono definiti in `src/lib/plans.ts`; copy e confronto localizzati sono in `src/lib/i18n/pricing.ts`. I prezzi annuali in UI sono equivalenti mensili, mentre il checkout usa l'importo annuale completo.
- **Stripe + PayPal** — Checkout Session dinamico (`priceCents` agente) con **Klarna** e **Amazon Pay** abilitati (`payment_method_types: card,klarna,amazon_pay` in `checkout` e `cart/checkout`), Payment links via `billing/payment-link`, PayPal Billing Subscriptions via `billing/paypal/create` + webhook `billing/paypal/webhook` (mirror Stripe su `subscriptions`/`user_agents`, `config.paypal`).
- **Attivazione:** webhook `checkout.session.completed` (Stripe) / `BILLING.SUBSCRIPTION.ACTIVATED` (PayPal) → `subscriptions` + `user_agents` (status `active`, `current_period_end`), carrello svuotato, badge *Già acquistato* + bottone *Apri in chat* su marketplace/dettaglio.
- **Limiti token** mensili per agente (`tokenLimit`).
- **Overage:** oltre allowance → Billing Meter (`agentcloud_token_overage`, €0,30/1.000) fino a **cap 2x** (429).
- **Gestione:** `I miei abbonamenti` (`/dashboard/subscriptions`) + Customer Portal Stripe (`/api/billing/portal`), PayPal via dashboard PayPal; `cancel_at_period_end` visibile; webhook `canceled` → `user_agents` `canceled`.
- Senza `STRIPE_OVERAGE_PRICE_ID` overage disabilitato (429 al plafond).

---

## Rate limiting (distribuito)

Backed da **Supabase** (tabella `rate_limits` + RPC atomici) — vale su tutte le istanze, a differenza dei limiti in-memory.

| Endpoint | Limite | Note |
|----------|--------|------|
| `/api/agent/run` (anonimi) | **30/min per IP** | burst filter in-memory + limite distribuito; header `Retry-After` |
| `/api/contact` | **5/h per IP** | 429 localizzato |
| `/api/waitlist` | **3/h per IP** | email comunque deduplicata dal DB |
| letture pagina in chat (`scrape_page`) | **20/min per IP** | bucket `chat-page-fetch`; superato il tetto il tool risponde con un errore e la chat va avanti |

- **Fail-open**: se il DB non è raggiungibile la richiesta passa (un guasto al rate limiter non blocca mai il traffico).
- La pulizia delle finestre scadute avviene opportunisticamente (~1% delle chiamate).

## Lettura di pagine web (tool `scrape_page`)

Quando l'utente incolla un link, l'agente deve poterlo **leggere**: il tool
`scrape_page` è la via. Il server scarica la pagina e passa il testo al
modello, che risponde sul contenuto reale.

- `src/lib/tools/web-fetch.ts`: fetch protetto. Solo `http`/`https`, host
  risolto e **indirizzi privati o riservati bloccati** (loopback, rete
  privata, link-local, metadata cloud) — controllati a ogni redirect, che
  segue a mano (max 3). Timeout 15s, tetto 2 MB letti in streaming,
  User-Agent da browser (molti siti rispondono 403 a quelli non umani),
  solo content-type testuali (HTML, testo, markdown, JSON, XML). Estrae
  titolo e testo leggibile, e restituisce un messaggio d'errore comprensibile
  quando la pagina non è leggibile.
- Loop dei tool in `/api/chat`: la route passava `tools: []`, quindi in chat
  nessun link era leggibile. Ora il modello può chiedere `scrape_page`
  (max 3 giri) e la risposta poggia sul contenuto reale della pagina.
- Direttiva di prompt `LINK_ANALYSIS_DIRECTIVE` (`lib/agents/output-format.ts`):
  se il messaggio contiene un URL, il modello legge la pagina e risponde da
  ciò che ha letto; se la lettura fallisce, lo dice e non inventa il
  contenuto.
- I provider che non supportano i tool (backend economico della demo hero)
  ricadono su una chiamata senza tool: la chat non si rompe.

---

## Database

Schema in `supabase/schema.sql` + `supabase/schema-shopify-oauth.sql` + `supabase/schema-google-oauth.sql` + `supabase/schema-integrations.sql` + `supabase/schema-agent-pillars.sql` (unica fonte, rieseguibile). **Migrations folder rimossa** (`supabase/migrations/` ignorata via `.gitignore`) — single-file schema. Dopo deploy **rieseguire** gli schema.

`supabase/schema-agent-pillars.sql` crea le tabelle dei pilastri agenti (`oauth_connections`, `documents`, `document_chunks`, `agent_traces`), gli indici, le policy RLS e la funzione `cleanup_agent_traces`. Va applicato **prima** di usare vault OAuth, RAG persistente e trace persistenti: senza le tabelle il codice ricade sui fallback in memoria (dev) o fallisce in produzione.

| Tabella | Scopo |
|---------|-------|
| `profiles` | Profilo utente + `stripe_customer_id` |
| `agents_registry` | Mirror server-side del catalogo |
| `subscriptions` | Ledger Stripe/PayPal (una riga per subscription × agente, `stripe_subscription_id` riusato per PayPal `I-...`) |
| `user_agents` | Ownership autoritativa (limiti e stato per utente × agente, `config.paypal` per PayPal) |
| `agent_runs` | Log + conteggio token |
| `waitlist` | Form pubblici |
| `agent_notifications` | Azioni agenti — campanella, `read` badge |
| `shopify_connections` | OAuth Shopify multi-tenant (AES-256-GCM, `user_id text` per `__tenant__`) |
| `google_connections` | OAuth Google (Gmail/Calendar) multi-tenant |
| `tenant_integrations` | **Generic 7 provider** (`notion,slack,hubspot,google_sheets,github,clickup,asana`) — `tenant_id text` (uuid o `__tenant__` per admin via code), `unique(tenant_id,provider)`, RLS `auth.uid()::text = tenant_id`, cifratura app-level, `metadata` |
| `carts`, `cart_items` | Carrello (uno `active` per utente, bundle gestiti via `localStorage` + merge, `status` converted) |
| `oauth_connections` | Token OAuth degli agenti per `tenant_id + agent_id + provider`, cifrati AES-256-GCM app-level (`token-vault.ts`) |
| `documents`, `document_chunks` | Knowledge base del pilastro RAG: documenti per agente e chunk con embedding `jsonb` (cosine calcolato in app, nessuna estensione pgvector) |
| `agent_traces` | Trace persistenti per tenant (`spans` jsonb) con retention `TRACE_RETENTION_DAYS` e cleanup `cleanup_agent_traces` |
| **`rate_limits`** | Bucket rate limiting — PK `(bucket, key, window_start)`, RLS deny-all |

**RPC rate limits** (definiti in `schema.sql`):
- `bump_rate_limit(p_bucket, p_key, p_window_start) → int` — incremento atomico (`insert … on conflict … count+1`), ritorna il nuovo contatore.
- `cleanup_rate_limits(p_older_than) → void` — elimina le finestre scadute.

Auth: gli utenti sono gestiti da **Supabase Auth** (UUID di `auth.users.id`, colonne `user_id text`); l'app legge/scrive col **service role** e le policy RLS restano come difesa in profondità.

---

## Environment Variables (produzione)

### Client (`NEXT_PUBLIC_*`)

| Variabile | Obbligatoria | Note |
|-----------|:---:|------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | |
| `NEXT_PUBLIC_SITE_URL` | ✅ (prod) | canonical/sitemap/robots/embed/portal. Fallback: `NEXT_PUBLIC_URL` → `http://localhost:3000` |
| `NEXT_PUBLIC_URL` | legacy | fallback di `NEXT_PUBLIC_SITE_URL` (mantenuto per compatibilità) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | – | documentata ma non ancora usata nel codice |

### Server — core

| Variabile | Obbligatoria | Note |
|-----------|:---:|------|
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | billing/usage/rate limits + `tenant_integrations` |
| `ANTHROPIC_API_KEY` | ✅ | Claude |
| `RESEND_API_KEY` | ✅ | email |
| `QUOTE_FROM_EMAIL` | – | mittente dei preventivi degli agenti (default `preventivi@agentcloud.agency`) |

| `STRIPE_SECRET_KEY` | ✅ | `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | ✅ | `whsec_…` |
| `STRIPE_OVERAGE_PRICE_ID` | ⚠️ | senza → overage disabilitato |
| `STRIPE_OVERAGE_METER_EVENT` | – | default `agentcloud_token_overage` |
| `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` | – (se PayPal attivo) | `BAA_...`/`EJk...` live, `BAAR...` sandbox, REST `PAYPAL_MODE=sandbox|live` |
| `PAYPAL_WEBHOOK_ID` | – | `53242420YL...` / `WH-...` |
| `ADMIN_API_TOKEN` | ✅ | admin API |
| `ADMIN_EMAILS` | ✅ | email admin separate da virgola: chi ci compare riceve `profiles.role = 'admin'` al primo accesso. Vedi `src/lib/admin-access.ts` e `supabase/schema-admin-role.sql` |
| `ACCESS_CODE` | – | waitlist (sblocca tutti gli agenti) |

### Billing

| Variabile | Note |
|-----------|------|
| `PAYPAL_PLAN_<AGENTE_UPPER>` | opzionale: `P-...` PayPal Billing Plan già creato, altrimenti creato al volo via `lib/paypal/client` |
| Checkout | `payment_method_types: card,klarna,amazon_pay` su `checkout` e `cart/checkout` (Klarna/Amazon Pay abilitati via Dashboard + codice) — checkout Stripe dinamico via `price_data` (`priceCents`), nessun `STRIPE_PAYMENT_LINK` necessario |

### Tools / integrazioni (solo se attivi)

| Variabile | Uso |
|-----------|-----|
| `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_SCOPES`, `SHOPIFY_REDIRECT_URI`, `SHOPIFY_WEBHOOK_ADDRESS`, `SHOPIFY_TOKEN_ENCRYPTION_KEY` | OAuth Shopify (public app) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `GOOGLE_SCOPES` (= `gmail.modify calendar spreadsheets`) | OAuth Google (Gmail/Calendar/Sheets) |
| `NOTION_OAUTH_CLIENT_ID/SECRET` (`3d5d87...`), `SLACK_CLIENT_ID/SECRET` + `SLACK_SIGNING_SECRET`, `HUBSPOT_CLIENT_ID/SECRET` (`575f16...`), `GITHUB_CLIENT_ID/SECRET` (+ `GITHUB_SCOPES`), `CLICKUP_CLIENT_ID/SECRET`, `ASANA_CLIENT_ID/SECRET` (+ `ASANA_SCOPES`), `GOOGLE_SHEETS` riusa Google client | Generic 7 provider (`tenant_integrations`, tool agente via `lib/integrations/api-proxy.ts`) — setup in `docs/integrations-setup.md`, redirect `.../api/integrations/<provider>/callback` |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | JS SDK PayPal (client, non secret) |
| `LEAD_CAPTURE_ENDPOINT`, `SLACK_WEBHOOK_URL` | Lead capture (opzionale) |
| `AIRTABLE_CLIENT_ID/SECRET`, `TRELLO_API_KEY` (+ `TRELLO_API_SECRET`), `WOO…`, `MAILCHIMP…`, `MS_…`, `GOOGLE_DOCS_/FORMS_/ANALYTICS_` (riuseranno il Google client se servono override) | Batch 2 (`google_drive`, `airtable`, `trello`, `woocommerce`, `mailchimp`, `microsoft`, `microsoft_outlook`, `google_docs`, `google_forms`, `google_analytics`) — setup in `docs/integrations-setup.md`. `MS_TENANT_ID` default `common`; `MS_SHAREPOINT=1` abilita SharePoint |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | WhatsApp Cloud API — webhook `/api/whatsapp/webhook` (`WHATSAPP_VERIFY_TOKEN`) + invio `lib/whatsapp/send.ts` |
| `META_APP_ID/SECRET`, `TIKTOK_CLIENT_KEY/SECRET`, `CALENDLY…`, `ZENDESK…`, `ATLASSIAN…`, `FIGMA…`, `DROPBOX…`, `STRAVA…`, `SPOTIFY…`, `ZOOM…` + chiavi API semplici (`OPENROUTER_API_KEY`, `GOOGLE_MAPS_API_KEY`, `ELEVENLABS_API_KEY`, `DEEPL_API_KEY`, …) | Prossimamente (placeholder già pronti in `.env`): si riempiono quando il connettore viene implementato. **Esclusi**: Semrush, Apollo.io, Funnel.io, Consensus, Gamma, Sigma Computing, Adobe, Namecheap, Higgsfield (API a pagamento) |

| `TENANT_STORE_KEY` + `INTEGRATIONS_TOKEN_ENCRYPTION_KEY` / `GOOGLE_TOKEN_ENCRYPTION_KEY` | Cifratura AES-256-GCM app-level per `shopify_connections`, `google_connections`, `tenant_integrations` — mai `dev-tenant-key` in prod |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | Cifratura AES-256-GCM dei token in `oauth_connections` (fallback `TENANT_STORE_KEY`); in produzione il vault fallisce chiuso se manca |
| `TRACE_RETENTION_DAYS` | Retention dei trace agenti in giorni (default `30`, max `365`) |
| `EMBEDDINGS_PROVIDER` / `EMBEDDINGS_API_KEY` / `EMBEDDINGS_API_BASE` / `EMBEDDINGS_MODEL` / `EMBEDDINGS_DIMENSIONS` | Embeddings RAG OpenAI-compatibili: senza chiave si usa il provider hash deterministico (solo dev/test) |

### Runtime / feature flags

| Variabile | Default | Note |
|-----------|---------|------|
| `GOOGLE_SITE_VERIFICATION` | – | token **tag HTML** di Google Search Console: emesso come `<meta name="google-site-verification">` in `layout.tsx` (verifica della proprietà per la revisione OAuth) |
| `AGENT_LLM_PROVIDER` | `xt` | backend del runtime agenti: `xt`/`xkiro`/`openai` (xKiro, OpenAI-compatible) o `anthropic` (Claude). Default: xKiro se `XT_API_KEY`/`XKIRO_API_KEY` è configurata, altrimenti Anthropic |
| `XT_API_KEY` / `XKIRO_API_KEY` | – | chiave xKiro (`sk-xt-…`) usata dal backend OpenAI-compatible |
| `XT_API_BASE` / `XKIRO_API_BASE` | `https://api.openai.com/v1` | base URL del gateway xKiro (di solito `https://api.xkiro.com/v1`) |
| `XT_MODEL` / `XKIRO_MODEL` | `gpt-4o-mini` | modello xKiro (formato `vendor/model`, es. `mistralai/mistral-small-2603`) |
| `AGENT_LLM_MODEL` | `claude-sonnet-5` | modello usato dal backend Claude quando non specificato per-request |
| `AGENT_MAX_TOKENS` | `4096` | max_tokens per chiamata LLM (Claude) |
| `AGENT_ANON_RATE_LIMIT` | `30` | richieste/min per IP per i preview anonimi |
| `AGENTCLOUD_VERTICAL` | `shopify` | `shopify` \| `services` \| `full` — filtra marketplace e tool |


> **Checklist produzione** (dettagli in `FEATURE_FLAGS.md`, `PRICING.md`):
> Google OAuth configurato in Supabase, webhook Stripe con i 4 eventi (`checkout.session.completed`, `invoice.paid`, `customer.subscription.updated`, `customer.subscription.deleted`), metered price per l'overage, `NEXT_PUBLIC_SITE_URL` valorizzata, dominio email verificato su Resend (**e SMTP di Supabase puntato a Resend, con il template "Magic Link" che include `{{ .Token }}`** per l'accesso con codice), riesecuzione di `supabase/schema.sql` (incluso il trigger `handle_new_user`).

---

## Comandi

```bash
npm run dev       # sviluppo
npm run build     # build produzione (con typecheck)
npm run start     # avvio produzione
npm run lint      # ESLint
npm run typecheck # tsc --noEmit
```

---

## Shopify (OAuth multi-tenant) — distribuzione PUBLIC APP

Il codice (`src/lib/shopify/*`, `/api/shopify/*`) supporta un'app **pubblica**
installabile da qualsiasi merchant. Passi manuali nel **Shopify Partner Dashboard**
(non automatizzabili da codice):

1. **App setup → App URL** = `NEXT_PUBLIC_URL` (`https://www.agentcloud.agency`).
2. **Allowed redirection URLs**: deve contenere **esattamente** il valore di
   `SHOPIFY_REDIRECT_URI`, cioè `https://www.agentcloud.agency/api/shopify/callback`
   (host **www**, stesso host di `NEXT_PUBLIC_URL` e di `SHOPIFY_WEBHOOK_ADDRESS`).
   Aggiungi anche la variante apex `https://agentcloud.agency/api/shopify/callback`
   per sicurezza: Shopify confronta l'URI **byte per byte** e qualsiasi
   discrepanza (apex vs `www`) fa fallire il flusso prima ancora del callback con
   *"redirect_uri must match an allowed redirection URL"* → l'utente vede
   "non si può collegare".
3. Imposta la **distribuzione su "Public"** e invia l'app per la **review Shopify**.
4. **Scopes**: sono dichiarati in `shopify.app.toml` e la CLI li sincronizza
   al deploy (7, comma-separated):
   `read_products,write_products,read_orders,read_inventory,write_inventory,read_customers,write_discounts`.
   L'env `SHOPIFY_SCOPES` (usata per l'URL di consenso OAuth) deve contenere
   **esattamente la stessa lista**, altrimenti il flusso non parte e appare
   `invalid_scope`. Sono rimossi tutti gli scope non usati da alcun tool
   (`write_orders`, `write_customers`, `read_content`/`write_content` e —
   prima ancora — `read_themes`/`write_themes`): chiedere meno scope riduce
   l'impegno di review (i `*_customers` sono *protected customer data*).
   Due note:
   - `write_discounts` serve a `shopify_create_discount`
     (`discountCodeBasicCreate` lo richiede esplicitamente);
   - `read_all_orders` è **protetto e soggetto ad approvazione Shopify**:
     finché l'approvazione della richiesta di accesso alla cronologia
     completa degli ordini non è stata concessa, il rilascio della versione
     app con quel scope viene rifiutato (verificato: errore di validazione
     CLI del 2026-10-25). Quando approvato, riaggiungerlo nel toml e
     nell'env; senza di esso `read_orders` copre solo gli ultimi 60 giorni.
5. **Webhook**: l'endpoint `SHOPIFY_WEBHOOK_ADDRESS`
   (`https://www.agentcloud.agency/api/shopify/webhooks`) è **auto-registrato** a
   ogni install (`app/uninstalled` via GraphQL). I 3 topic GDPR
   (`customers/data_request`, `customers/redact`, `shop/redact`) **non possono**
   essere creati via API: configurali a mano nel Dashboard (obbligatorio per la
   review) — il codice li prova e ignora i `userErrors`.
6. Inserisci **privacy policy** e **termini** richiesti da Shopify
   (`/privacy`, `/terms`, `/refunds` sono già pubblici).
7. Usa `SHOPIFY_API_KEY` / `SHOPIFY_API_SECRET` del Partner Dashboard.

Flusso runtime: `/api/shopify/install` (valida `shop`, CSRF state, redirect) →
`/api/shopify/callback` (verifica HMAC + exchange token form-encoded con fallback
JSON, cifrato AES-256-GCM in `shopify_connections`) → i tool dell'agente leggono
il token cifrato e lo revocano su 401 (APP_UNINSTALLED / shop/redact). La tabella
`shopify_connections` è creata da `supabase/schema-shopify-oauth.sql`
(rieseguire dopo il deploy).

### App incapsulata (App Bridge + session token) - `application_url = /shopify`

L'app è **embedded** (`embedded = true`) e `application_url` punta a
`https://www.agentcloud.agency/shopify`: non la landing di marketing ma il
pannello dell'app, che Shopify incapsula in un iframe dentro l'admin.

- **App Bridge**: caricato dal `<head>` del layout root (`src/app/layout.tsx`)
  come `<script>` **sincrono e primo script della pagina** (requisito
  Shopify: con `async`/`defer`/`next/script afterInteractive` il controllo non
  lo considera caricato). Nello stesso `<head>` il meta
  `<meta name="shopify-api-key" content="<client id>">`. Il client ID è
  pubblico (`src/lib/shopify/client.ts`); il **client secret non finisce mai
  nel frontend**.
- **Pannello `/shopify`** (`src/app/shopify/`): Shopify aggiunge `shop`,
  `host`, `embedded=1`, `id_token` all'URL. Il pannello chiede un
  **session token** ad App Bridge (`shopify.idToken()`) e lo manda al nostro
  endpoint. Testi in `src/lib/i18n/shopifyApp.ts` (IT/EN/ES/DE/FR).
- **Session token** (`src/lib/shopify/session-token.ts`): JWT HS256 firmato da
  Shopify, verificato lato server con `SHOPIFY_API_SECRET` (firma a tempo
  costante, `aud` = client ID, `exp`/`nbf`, `dest` normalizzato a
  `*.myshopify.com`, `iss` coerente). Il token exchange
  (session token → access token Admin API) è in `exchangeSessionToken`.
- **Endpoint `POST /api/shopify/session`**: pubblico (niente cookie: si
  autentica col session token), risponde `{ shop, shopName, userId, scope,
  connected }` e 401 (`missing_session_token` / `invalid_session_token`) se il
  token manca o non è valido.
- **iframe**: header `Content-Security-Policy: frame-ancestors
  https://admin.shopify.com https://*.myshopify.com` su `/shopify`
  (`next.config.ts`). Nessun `X-Frame-Options` DENY/SAMEORIGIN.
- Dopo aver cambiato `application_url` serve `shopify app deploy
  --allow-updates`, altrimenti il Dev Dashboard continua a puntare alla URL
  vecchia.

### Webhook di conformità Shopify (GDPR) + `app/uninstalled` dedicato

- `POST /api/webhooks/shopify/compliance` — i 3 topic GDPR:
  `customers/data_request` e `customers/redact` → audit + 200 (nessuna PII
  clienti persistita fuori da Shopify); `shop/redact` → hard delete di
  `shopify_connections` per `shop_domain` (l'account AgentCloud resta).
- `POST /api/webhooks/shopify/app-uninstalled` — stessa verifica HMAC;
  marca `uninstalled_at` (token revocato di fatto), dati conservati fino a
  `shop/redact`.
- Firma: HMAC-SHA256 in base64 sul body grezzo (`await req.text()`, mai
  `req.json()` prima), `timingSafeEqual` con length-check
  (`src/lib/shopify/verify-webhook.ts`): 401 se mancante/errata, 400 se topic
  sconosciuto. Nessuna PII nei log (solo topic, `shop_domain`, esito).
- Audit/idempotenza in `shopify_compliance_events` (migrazione
  `supabase/schema-shopify-compliance.sql`, RLS attiva senza policy: solo
  service role lato server). Senza tabella, audit degradato ma conformità
  intatta.
- URL da incollare nel Partner Dashboard (host canonico **www**): i 3 campi
  compliance → `https://www.agentcloud.agency/api/webhooks/shopify/compliance`,
  uninstall → `https://www.agentcloud.agency/api/webhooks/shopify/app-uninstalled`
  (versione webhook `2026-07`). Il vecchio `/api/shopify/webhooks` registrato
  via API resta attivo: non duplicare le sottoscrizioni.
- Test locale: `npm run dev` e un `curl` sull'endpoint
  (attesi 200/401/400; `SKIP` sull'idempotenza = tabella non applicata).

### Troubleshooting "Shopify non si collega"

Il ritorno a `/api/shopify/callback` (o alla pagina di partenza) include
`?shopify=error&reason=<motivo>` — è la prima cosa da guardare:

| `reason` | Causa | Fix |
|---|---|---|
| `invalid_shop` | manca/il dominio non è `*.myshopify.com` (link senza `shop=`, URL completo incollato) | usare `mio-negozio.myshopify.com`; i form ora normalizzano con `normalizeShopInput` |
| `config` | `SHOPIFY_API_KEY`/`SHOPIFY_API_SECRET` assenti nel deploy | verificare le env |
| `state_mismatch` | cookie CSRF non tornato (host apex/www diverso, sessione expirata, cookie cancellati) | allineare `SHOPIFY_REDIRECT_URI` all'host canonico **www** |
| `hmac` | `SHOPIFY_API_SECRET` diverso da quello del Partner Dashboard | re-copiare il secret |
| `token_exchange` / `no_token` | scambio code→token fallito | secret errato, o `redirect_uri` dell'exchange diversa da quella authorize |
| `store` | upsert su Supabase fallito | manca `SUPABASE_SERVICE_ROLE_KEY` o tabella `shopify_connections` non creata |
| *(nessun callback)* | Shopify rifiuta **prima** del redirect: `redirect_uri must match...` oppure `invalid_scope` | correggere **Allowed redirection URLs** e la lista **scopes** nel Dashboard |

Errore a metà flusso (sessione scaduta): la route reindirizza a
`/login?intent=shopify&next=<pagina di partenza>` così dopo il login si torna
dove si era rimasti.

---

## Google (Gmail + Calendar + Sheets) — OAuth multi-tenant

Gmail/Calendar/Sheets (stesso pattern Shopify: token AES-256-GCM in `google_connections` per Gmail/Calendar e `tenant_integrations` `google_sheets` per Sheets, RLS `auth.uid()::text = tenant_id` con `__tenant__` per admin via code). Codice `src/lib/google/*` + `src/lib/integrations/providers/googleSheets.ts`:

1. **Google Cloud Console** → OAuth consent screen (External), abilita **Gmail API**, **Calendar API**, **Sheets API**.
2. **Credentials → OAuth client ID** (Web): **Authorized redirect URIs** `https://<host>/api/auth/google/callback` (Gmail/Calendar) e `https://<host>/api/integrations/google_sheets/callback` (Sheets — **obbligatorio**: il flusso generico usa e verifica il proprio callback, senza questa URI si ottiene `redirect_uri_mismatch`). Il **Google sign-in è separato**: usa un client dedicato configurato nella dashboard Supabase (vedi [Google sign-in](#google-sign-in-redirect-uri)).
3. Scope: `gmail.modify`, `calendar`, `spreadsheets` (override `GOOGLE_SCOPES` = `gmail.modify calendar spreadsheets`).
4. Env: `GOOGLE_CLIENT_ID/SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `INTEGRATIONS_TOKEN_ENCRYPTION_KEY`.

Flusso: `/api/auth/google/connect` (Gmail/Calendar) o `/api/integrations/google_sheets/authorize` (Sheets) → callback → upsert cifrato. Refresh 5m (`lib/google/token.ts` per Gmail/Calendar, `lib/google/sheets.ts` per Sheets — gemello su `tenant_integrations`). I tool agente di Sheets sono `sheets_read_range`, `sheets_update_range`, `sheets_append_row`.

### "Google non ha verificato questa app" — cause e rimedi

Il warning dipende **solo** dalla configurazione del progetto in Google Cloud
Console, non dal codice. Gli scope richiesti (`gmail.modify`, `calendar`,
`spreadsheets`) sono tutti **sensibili**, quindi finché l'app non è verificata e
in produzione Google mostra la schermata "non verificato" a tutti. Checklist
nella **Google Cloud Console → OAuth consent screen** (stesso progetto del
`GOOGLE_CLIENT_ID` in env, client `789153861649-…`):

1. **Publishing status = "In production"**. Se è ancora **"Testing"**, solo i
   *test users* possono consensare e **tutti** gli altri vedono il warning
   (spesso è la causa esatta del "dice non verificato ma non è vero": la verifica
   era stata fatta, ma lo status è rimasto Testing, oppure su un **altro progetto**).
   ⚠️ Verifica è **per client_id**: se il client verificato è quello di Supabase
   (sign-in) e non questo, il warning resta.
2. **User consent → Test users**: se lo status è Testing, aggiungi gli email
   degli utenti reali, oppure passa In production.
3. **App information**: App name, logo, **App home page** (`https://www.agentcloud.agency`),
   **App domain di autorizzazione** (`agentcloud.agency` + `www.agentcloud.agency`),
   **privacy policy** (`https://www.agentcloud.agency/privacy`), **terms**
   (`https://www.agentcloud.agency/terms`), **Developer contact email**.
   Tutte le pagine legali sono già pubbliche (fuori da `PUBLIC_PATHS` gate).
4. **Scopes**: devono corrispondere a quelli realmente richiesti dal codice.
   `GOOGLE_SCOPES` in env aggiunge **spreadsheets** oltre a Gmail/Calendar: se la
   verifica è stata fatta solo per Gmail+Calendar, rimuovi `spreadsheets` da
   `GOOGLE_SCOPES` (o dichiarala in Console) e disabilita/abilita la **Sheets API**.
   `business.manage` (restricted) viene richiesto **solo** se `GOOGLE_BUSINESS_ACCOUNT_ID`
   + `GOOGLE_BUSINESS_LOCATION_ID` sono impostati: non lo sono, quindi non pesa.
5. **Domain verification**: già presente nel codice — meta tag
   `GOOGLE_SITE_VERIFICATION=googlea6268f8bf7c70352` in `layout.tsx` e file
   `public/googlea6268f8bf7c70352.html` servibili pubblicamente
   (`public-paths.ts`). Verifica anche in **Search Console** che il dominio sia
   verificato con lo stesso metodo.
6. **API abilitate**: Gmail API, Calendar API, Sheets API nel progetto.
7. Dopo la verifica, lo status "**Verified**" + **In production** rimuove il
   warning. Un eventuale ritorno del warning segnala che lo status è tornato in
   Testing o che si sta usando un client diverso.

Nota: `prompt=consent` è forzato per ottenere sempre un `refresh_token`; di
conseguenza la schermata di consenso completa (con eventuale banner di avviso)
viene mostrata **a ogni** ricollegamento. Il callback riusa il refresh token già
salvato se Google non ne emette uno nuovo, così una riconnessione non rompe il
flusso.

## Generic Integrations (Notion/Slack/HubSpot/Google Sheets/GitHub/ClickUp/Asana) — multi-tenant

Nuovo layer generico (separato da Shopify): tabella `tenant_integrations` (`tenant_id text` per `__tenant__`, `provider`, `status`, `access_token`/`refresh_token` cifrati, `unique(tenant_id,provider)`, RLS) + adapter `lib/integrations/providers/*` con interfaccia `IntegrationProvider` e tool agente (`lib/integrations/api-proxy.ts`, chiamate dirette alle API dei provider). Setup: `docs/integrations-setup.md` — redirect `.../api/integrations/<provider>/callback` (7 provider). UI: `/dashboard/integrations` (79 app, 22 disponibili + 57 Prossimamente, Microsoft/Google suite) e `/agents/[slug]` (card integrazioni con **Già connesso** se già in `tenant_integrations`).

Admin via codice (`ACCESS_CODE=T5PMY2R2`, `__tenant__`): nessun `auth.users`, connessioni su tenant condiviso, badge rimosso da `/account`, ma Google/Sheets ora funzionano anche da admin (fix `tenant_id text` + `hasPlatformAccess`).

## Billing — Stripe + PayPal

Stripe Checkout dinamico (`priceCents`) con **Klarna** e **Amazon Pay** (`payment_method_types: card,klarna,amazon_pay` su `checkout` e `cart/checkout`), PayPal Billing Subscriptions (`lib/paypal/client.ts` REST `sandbox|live` via `PAYPAL_MODE`, `PAYPAL_CLIENT_ID/SECRET`, `PAYPAL_WEBHOOK_ID=53242420YL...`) — `POST /api/billing/paypal/create` (riusa `PAYPAL_PLAN_*` o crea product/plan al volo) + webhook `POST /api/billing/paypal/webhook` mirror Stripe su `subscriptions`/`user_agents`. Gestione in **I miei abbonamenti** (`/dashboard/subscriptions`) + Stripe Customer Portal (`/api/billing/portal`).

## Account unificato + Carrello + Bundle

- **Pagine pubbliche senza login**: `PUBLIC_PATHS` (`src/lib/public-paths.ts`) è applicata dal proxy **prima** del controllo di sessione — home, marketing (`/about`, `/integrations`, `/bundles`), marketplace e legali (`/privacy`, `/terms`, `/refunds`) rispondono ai visitatori anonimi (requisito della verifica OAuth Google: la home non può stare dietro un redirect a `/login`); solo le pagine protette rimandano a `/login` (o `/waitlist` prima del lancio).
- **Account**: `/account` unifica profilo + piano/connessioni + impostazioni (lingua/notifiche/aspetto/privacy/dati) — `/settings` redirect a `/account`, nav `DashboardShell` aggiornata.
- **Carrello**: `CartProvider` con `localStorage` + `tenant_integrations` merge (bundle `bundle:slug` + `bundle_period_*`), badge rosso `bg-red-500` immediato, `Svuota carrello` pulisce anche `bundle_period_*`, checkout multi-agente `cart/checkout` con Klarna/Amazon Pay.
- **Bundle**: pricing coerente `calcPricing` con sconti `monthly 12% / quarterly 22% / yearly 35%` vs somma singoli (`€9,99/€14,99`), `BundleCard` `min-h-[100px] mode wait` senza overlap `AnimatedSavingsCounter`.
- **Marketplace**: `AgentCard` + `MarketplaceGrid` mostrano **Già acquistato** (emerald) e CTA **Apri in chat** (`/chat?agent=slug`) quando `user_agents` `status=active` (`GET /api/user/owned`), altrimenti `Aggiungi al carrello`.
