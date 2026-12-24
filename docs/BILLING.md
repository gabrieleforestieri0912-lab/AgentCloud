# Billing e piani

Come AgentCloud guadagna: piani di piattaforma, piano gratuito, abbonamenti ai
singoli agenti, pool di token e overage. Prezzi e funzionalità correnti vivono
in `src/lib/plans.ts` e `src/lib/i18n/pricing.ts`: se questo documento e il
codice divergono, vince il codice.

## Indice

1. [Il modello in una riga](#1-il-modello-in-una-riga)
2. [Piani di piattaforma](#2-piani-di-piattaforma)
3. [Piano gratuito](#3-piano-gratuito)
4. [Abbonamenti ai singoli agenti](#4-abbonamenti-ai-singoli-agenti)
5. [Pool di token e usage tracking](#5-pool-di-token-e-usage-tracking)
6. [Overage billing](#6-overage-billing)
7. [Configurazione Stripe](#7-configurazione-stripe)
8. [Clienti esistenti (grandfathering)](#8-clienti-esistenti-grandfathering)
9. [Mappa del codice](#9-mappa-del-codice)

---

## 1. Il modello in una riga

> **Un account nuovo parte dal piano Free, con il solo assistente e 50 crediti al
> giorno. La prova gratuita è chiusa ai nuovi iscritti.**

Due modelli di ricavo, separati:

- **Piani di piattaforma** (Free, Basic, Pro, Max): crediti/token mensili
  condivisi da tutte le superfici.
- **Abbonamenti ai singoli agenti**: prezzo mensile per agente, con plafond
  token e overage.

## 2. Piani di piattaforma

Quattro piani condivisi dai verticali. I prezzi pagati sono in EUR, IVA esclusa.

| Piano | Mensile | Annuale (equivalente mensile) | Addebito annuo |
| --- | --- | --- | --- |
| **Free** | €0 | — | — |
| **Basic** | €9,99/mese | €7,99/mese | €95,88 |
| **Pro** | €24,99/mese | €19,99/mese | €239,88 |
| **Max** | €69,99/mese | €55,99/mese | €671,88 |

L'annuale mostrato nella pagina piani è l'equivalente mensile; il checkout
addebita l'intero importo annuo.

| Piano | Agenti | Consumo mensile | Canali | Store | Supporto |
| --- | --- | --- | --- | --- | --- |
| **Free** | Solo l'assistente | 50 crediti al giorno | Web chat | 1 | Community |
| **Basic** | 3 agenti di un verticale | 1.000 crediti/mese | Web chat, email | 1 | Email |
| **Pro** | Tutti gli agenti core di un verticale | 5.000 crediti/mese | Web chat, email, WhatsApp, Instagram | 1 | Prioritario |
| **Max** | Entrambi i verticali | 20.000 crediti/mese | Web chat, email, WhatsApp, Instagram | Multipli | SLA dedicato |

L'agente che usa il browser dell'app desktop (navigare, cliccare, screenshot) è
compreso solo in Pro e Max (`hasProPlan` in `src/lib/sandbox/subscription.ts`).
Le immagini create in chat richiedono un abbonamento attivo e consumano 20
crediti l'una (`src/lib/agents/image-tool.ts`); il costo reale lo addebita Vercel
AI Gateway, che vuole una carta sull'account Vercel. Senza, la chat risponde che
il servizio non è disponibile e non scala crediti.

Il piano Free non richiede carta. Basic e Pro coprono un verticale scelto; Max
include entrambi i verticali e gli agenti autonomi.

## 3. Piano gratuito

Tre superfici, un solo contatore, un solo numero.

| Superficie | Endpoint | Consuma il contatore |
| --- | --- | --- |
| Demo della home | `/api/chat` con `surface: "demo"` | sì |
| Chat generica in `/chat` | `/api/chat` | sì |
| Chat con un agente | `/api/agent/run` | sì |
| Pagine agente pubbliche | `/api/agent/run` | sì |

Per gli abbonati il vincolo non è il numero di messaggi ma il pool di token del
piano (`src/lib/billing/token-pool.ts`).

### Prova e piano Free

- **Prova**: chiusa per chi si registra da `TRIAL_CLOSED_DATE`
  (`src/lib/billing/trial.ts`). Chi si era registrato prima la finisce: 7 giorni
  dalla registrazione, tutti gli agenti, 1.000 crediti. Chi si è registrato prima di
  `SEVEN_DAY_TRIAL_DATE` tiene i 14 giorni che gli erano stati promessi.
- **Senza prova, o a prova finita** (per tempo o per crediti) l'account passa al piano Free,
  senza scadenza: solo l'assistente (slug `assistant`), con
  `FREE_CREDITS_PER_DAY` crediti al giorno e nessun limite di messaggi. 1 credito
  = 1.000 token (ingresso + uscita), minimo 1 a messaggio; l'ultimo messaggio
  può superare di poco il tetto. Gli altri agenti rispondono 402
  `TRIAL_ENDED` o `TRIAL_CREDITS_USED`.

### Regole

- **Soglie**: piano Free `FREE_CREDITS_PER_DAY` = 50, cioè ~50k token/giorno per
  utente (a dicembre 2026 un messaggio all'assistente ne usa in media 9k); demo
  senza account `FREE_MESSAGES_PER_DAY` (variabile d'ambiente, default 5).
- **Contatore server-side**: un refresh non lo azzera, un'altra scheda non lo
  aggira. Reset a mezzanotte UTC.
- **La chat generica consuma**: usa il provider vero, quindi è dentro lo stesso
  numero. Se un domani deve essere omaggio, si esclude lo slug `assistant` dal
  conteggio in `checkFreeUsage`.
- **La demo non consuma il pool** degli abbonati: gira sul provider economico
  (`provider: "xt"`, default di `AGENT_LLM_PROVIDER`) e per un abbonato è
  illimitata.
- **Ospiti: contatore per dispositivo, non solo per IP.** Il cookie firmato dal
  server (HMAC) è il metro esatto quando c'è; il bucket `free-chat` su
  `rate_limits` è la rete di sicurezza per bot e client senza cookie. Chi
  cancella i cookie **e** cambia IP aggira il contatore; il danno è limitato dal
  provider economico.
- **402 `FREE_LIMIT_REACHED`**: la chat apre il paywall, la home il modal di
  accesso. La UI mostra il residuo dal server ("4 / 5 messaggi gratuiti rimasti
  oggi").

### Bonus referral

Chi non ha un abbonamento attivo e finisce i 5 messaggi può accumulare un pool
una tantum: **3 messaggi per ogni persona che completa la registrazione** dal
suo link (`/signup?ref=<codice>`).

- I crediti non si ricaricano a mezzanotte e non scadono; tetto di sicurezza 300
  messaggi.
- Il limite del giorno diventa `5 + crediti disponibili`; i crediti si consumano
  solo dopo i 5 base.
- Il referral conta al completamento dell'auth (`auth_method_completed = true`),
  non alla visita del link. Solo utenti autenticati.
- Chi si abbona non brucia il pool.
- Il link e il contatore compaiono nel banner paywall della chat.
- Moltiplicatore e tetto: `src/lib/billing/referral-bonus.ts`; schema:
  `supabase/schema-referral-message-bonus.sql`.

## 4. Abbonamenti ai singoli agenti

Ogni agente del marketplace può essere attivato singolarmente con un
abbonamento mensile (checkout dalla card dell'agente). Prezzi allineati tra
catalogo (`src/lib/agents.ts`), runtime (`src/lib/agents/registry.ts`) e
bootstrap DB (`supabase/schema.sql`). Il catalogo è la fonte di verità.

| Agente | Prezzo mensile | Categoria | Compito principale |
| --- | --- | --- | --- |
| Shopify Agent | €9,99 | E-commerce & Finance | Gestione store e vendite |
| Lead Capture Agent | €4,99 | Marketing & Sales | Cattura e notifica lead |
| Support Agent | €9,99 | Customer Service | Assistenza clienti 24/7 |
| Copywriter | €7,99 | Design & Content | Copy che converte |
| Email Manager | €9,99 | Business & Ops | Smistamento posta, bozze e impegni |
| Personal Assistant | €7,99 | Business & Ops | Organizzazione giornata |
| SEO Content Agent | €9,99 | Marketing & Sales | Contenuti e posizionamento |
| Calendar Booking Agent | €4,99 | Business & Ops | Prenotazioni e slot |
| Business Manager | €8,99 | Business & Ops | Report, pianificazione e decisioni |
| Finance Manager | €8,99 | E-commerce & Finance | Fatture, spese e cash flow |

Gli importi addebitati sono il campo `priceCents` del catalogo.

## 5. Pool di token e usage tracking

- **Piani**: il pool è un budget di token condiviso; tutto ciò che costa token
  (chat generica inclusa) esce dallo stesso budget. Il consumo è visibile sopra
  l'input ("212.3k / 1.0M token") e nelle card della dashboard.
- **Agenti singoli**: ogni conversazione è registrata in `agent_runs` con
  `user_id`, `agent_slug`, `input_tokens`, `output_tokens`, `started_at`,
  `finished_at`. Il plafond mensile somma i token reali (input + output).
- **Enforcement** prima di ogni run:

  ```typescript
  import { assertRunAllowed } from "@/lib/billing/usage-tracking";

  const check = await assertRunAllowed(userId, agentSlug);
  if (!check.allowed) {
    return check.message; // 402 non abbonato / 429 tetto di sicurezza
  }
  ```

  Se `check.overage === true` il run parte e viene addebitato come overage
  dopo l'esecuzione.

- Righe legacy con `conversationLimit` vengono mappate automaticamente: 300
  conversazioni → 300.000 token, 1.000 → 1.000.000.

## 6. Overage billing

> **Spento di default.** Senza `OVERAGE_BILLING_ENABLED=true` il run si ferma
> al plafond (429 `LIMIT_EXCEEDED`), il webhook non aggancia il Price metered e
> i testi pubblici promettono "nessun addebito extra". Riaccenderlo richiede
> anche di aggiornare Termini, Politica di Rimborso e note prezzi degli agenti.

Con l'interruttore acceso, quando il plafond token mensile è superato il run non
viene bloccato: i token extra sono addebitati via Stripe.

1. Il customer paga con Checkout Session dinamica (`/api/checkout` o
   `/api/cart/checkout`) → subscription ricorrente mensile.
2. Il webhook allega un Price metered (`STRIPE_OVERAGE_PRICE_ID`) alla
   subscription e salva l'id in
   `user_agents.config.stripeSubscriptionItemId`.
3. Ogni run oltre il plafond: `recordUsageAndReportOverage` calcola **solo
   l'incremento** sopra l'allowance e lo riporta come meter event
   (`billing.meterEvents.create`, `identifier` unico per run contro i retry).
4. Stripe somma gli eventi del periodo e fattura a fine periodo, con dunning
   automatico in caso di carta rifiutata.

| Parametro | Valore |
| --- | --- |
| Tariffa | €0,30 per 1.000 token extra (arrotondata per eccesso) |
| Tetto | 2x il token allowance dell'abbonamento agente |

Il prezzo reale è nel Price metered di Stripe (`STRIPE_OVERAGE_PRICE_ID`);
`OVERAGE_RATE_PER_1000_TOKENS` in `pricing.ts` è il mirror per copy e calcoli.
Se l'overage non è configurabile (nessuna subscription o Price mancante), resta
il blocco 429 al plafond. L'allowance è sul mese di calendario, il meter sul
periodo di subscription: lo sfasamento di pochi giorni è accettato in v1.

```typescript
import { recordUsageAndReportOverage } from "@/lib/billing/usage-tracking";

await recordUsageAndReportOverage({
  user_id: userId,
  agent_slug: agentId,
  conversation_id: conversationId,
  tokens_input: inputTokens,
  tokens_output: outputTokens,
});
```

## 7. Configurazione Stripe

### Interruttore degli acquisti

`NEXT_PUBLIC_PAYMENTS_ENABLED=true` apre i checkout (Stripe e PayPal). Senza,
le API di checkout rispondono 503 `payments_paused` (il GET dei piani reindirizza)
e la UI porta a `/contact?topic=activate`, che mostra l'avviso e preseleziona
l'oggetto "Vendite". Admin e beta tester restano esclusi dal checkout come prima.
Codice: `src/lib/billing/payments-status.ts`. È una variabile `NEXT_PUBLIC_`:
cambiarla richiede un nuovo deploy.

Prima di accenderlo: dati del venditore (ragione sociale, indirizzo, P.IVA) nei
testi legali e nel footer, e URL dei Termini impostato nella dashboard Stripe
(Impostazioni → Dettagli pubblici). Ogni Checkout Session chiede il consenso ai
Termini (`consent_collection`, testo in `src/lib/billing/checkout-consent.ts`) e
Stripe rifiuta la sessione se quell'URL manca.

Gli agenti "coming soon" (`isAvailable` falso) non si possono acquistare, né
singolarmente né dal carrello.

Il checkout degli agenti è dinamico (`price_data` con `unit_amount =
priceCents`) in `src/app/api/checkout/route.ts` e
`src/app/api/cart/checkout/route.ts`: prodotti e prezzi ricorrenti non vanno
creati a mano. Il checkout dei piani usa gli importi di `src/lib/plans.ts`;
l'annuale usa l'intero importo con intervallo yearly. L'unico Price creato
manualmente è quello metered dell'overage.

```env
# Stripe metered overage price; i prezzi dei piani sono in src/lib/plans.ts
STRIPE_OVERAGE_PRICE_ID=price_...
```

## 8. Clienti esistenti (grandfathering)

I clienti con abbonamenti attivi ai vecchi prezzi restano grandfathered: il
loro addebito non cambia, i nuovi piani valgono solo per i nuovi checkout.
Documentare il caso in `user_agents.config`:

```sql
UPDATE user_agents
SET config = jsonb_set(config, '{legacyPricing}', 'true')
WHERE user_id = 'user_123';
```

La pianificazione storica della migrazione è in
[`archive/archive/archive/billing-migration.md`](archive/archive/archive/billing-migration.md); non descrive il
flusso attuale.

## 9. Mappa del codice

| File | Ruolo |
| --- | --- |
| `src/lib/plans.ts` | piani, prezzi e crediti correnti |
| `src/lib/i18n/pricing.ts` | copy della pagina prezzi |
| `src/lib/billing/pricing.ts` | tariffe, mirror dell'overage |
| `src/lib/billing/token-pool.ts` | pool token dei piani |
| `src/lib/billing/usage-tracking.ts` | enforcement diritto → pool → overage |
| `src/lib/billing/free-window.ts` | soglie `FREE_CREDITS_PER_DAY` e `FREE_MESSAGES_PER_DAY`, finestra giornaliera |
| `src/lib/billing/free-limit.ts` | contatore run/IP |
| `src/lib/billing/free-usage.ts` | decisione "posso scrivere?" e residuo |
| `src/lib/billing/guest-counter.ts` | cookie firmato del contatore dispositivo |
| `src/lib/billing/referral-bonus.ts` | crediti referral e codice invito |
| `src/app/api/chat/route.ts` | enforcement demo/chat e quota nel flusso SSE |
| `src/app/api/agent/run/route.ts` | enforcement free/pool per gli agenti |
| `src/app/api/v1/run/route.ts` | stessa regola per le API key |
| `src/app/api/agent/limit/route.ts` | residuo, bonus e codice invito per la UI |

Variabili principali: `FREE_MESSAGES_PER_DAY` (default 5),
`GUEST_COUNTER_SECRET` (fallback a `INTEGRATIONS_STATE_SECRET` /
`TENANT_STORE_KEY`), `STRIPE_OVERAGE_PRICE_ID`.
