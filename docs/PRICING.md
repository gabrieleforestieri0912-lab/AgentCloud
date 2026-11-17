# Pricing Documentation

## Overview

AgentCloud has four subscription plans shared across its business verticals:
Free, Basic, Pro, and Max. Paid plans are priced in EUR, excluding VAT.

| Plan | Monthly billing | Annual billing (monthly equivalent) | Charged per year |
| ---- | --------------- | ------------------------------------ | --------------- |
| **Free** | €0 | — | — |
| **Basic** | €19.99/month | €15.99/month | €191.88 |
| **Pro** | €49.99/month | €39.99/month | €479.88 |
| **Max** | €149.99/month | €119.99/month | €1,439.88 |

The annual price shown on the plans page is the monthly equivalent; checkout
charges the full annual amount. Current plan features and the comparison are
defined in `src/lib/plans.ts` and `src/lib/i18n/pricing.ts`.

## Agent Pricing (abbonamento singolo)

Ogni agente del marketplace può anche essere attivato singolarmente con un
abbonamento mensile dedicato (checkout diretto dalla card dell'agente). I
prezzi riflettono la complessità del compito e sono allineati tra catalogo
(`src/lib/agents.ts`), runtime (`src/lib/agents/registry.ts`) e bootstrap del
DB (`supabase/schema.sql`).

| Agente                                  | Prezzo mensile | Categoria            | Compito principale                |
| --------------------------------------- | -------------- | -------------------- | --------------------------------- |
| Shopify Agent                           | €9,99/mese  | E-commerce & Finance | Gestione store e vendite           |
| Lead Capture Agent                      | €4,99/mese  | Marketing & Sales    | Cattura e notifica lead            |
| **Support Agent**                       | **€9,99/mese** | Customer Service | Assistenza clienti 24/7            |
| **Copywriter**                          | **€7,99/mese** | Design & Content  | Copy che converte                  |
| **Email Manager**                       | **€9,99/mese** | Business & Ops     | Smistamento posta, bozze e impegni |
| Personal Assistant                     | €7,99/mese  | Business & Ops       | Organizzazione giornata            |
| SEO Content Agent                       | €9,99/mese  | Marketing & Sales    | Contenuti e posizionamento         |
| Calendar Booking Agent                  | €4,99/mese  | Business & Ops       | Prenotazioni e slot                |
| Business Manager                        | €8,99/mese  | Business & Ops       | Report, pianificazione e decisioni |
| Finance Manager                         | €8,99/mese  | E-commerce & Finance | Fatture, spese e cash flow         |

I prezzi dei singoli agenti variano per agente; il catalogo aggiornato in
`src/lib/agents.ts` è la fonte di verità.

> **Nota:** questi prezzi sono quelli effettivamente addebitati via
> `/api/checkout` (campo `priceCents` del catalogo). In passato il bootstrap
> `agents_registry` riportava valori divergenti (es. €79-149): il seed è stato
> riallineato al catalogo.

## Pricing Plans

| Plan | Agents | Monthly usage | Channels | Stores | Support |
| ---- | ------ | ------------- | -------- | ------ | ------- |
| **Free** | 1 agent | 5 messages per day total | Web Chat | 1 | Community |
| **Basic** | 3 agents from one vertical | 1,000 credits/month | Web Chat, Email | 1 | Email |
| **Pro** | All core agents in one vertical | 5,000 credits/month | Web Chat, Email, WhatsApp, Instagram | 1 | Priority |
| **Max** | Both verticals | 20,000 credits/month | Web Chat, Email, WhatsApp, Instagram | Multiple | Dedicated SLA |

The Free plan does not require a card. Basic and Pro cover one selected
vertical; Max includes both verticals and autonomous agents.

> The sections below on add-ons, founder pricing, cost estimates, and
> break-even are launch-era planning notes, not current subscription offers or
> financial forecasts. Individual agent subscriptions above are a separate
> pricing model from these four plans.

## Add-ons

> Historical planning note: Web Search is not a separately priced add-on in
> the current plan comparison.

### Web Search (proposta storica: +€15/mese)

La proposta iniziale descriveva Web Search come add-on per entrambi i verticali:

- **Price**: +€15/mese
- **What it includes**: Ricerche web con Tavily per informazioni in tempo reale
- **Why it's an add-on**: È l'unico tool con costo a consumo reale (Tavily)
- **When to offer**: Solo se il cliente lo richiede esplicitamente

**Esempio storico:**

```
Shopify Starter: €29/mese
+ Web Search: +€15/mese
= €44/mese totale
```

## Founder Pricing

> Historical launch-offer proposal. Do not use these amounts as current plan
> prices.

Per i primi **10-15 clienti reali**, blocca questi prezzi a vita come incentivo di lancio:

- **Starter**: €29/mese (invece di €39/mese futuro)
- **Growth**: €39/mese (invece di €49/mese futuro)
- **Web Search Add-on**: €15/mese (invece di €19/mese futuro)

### Come gestire il founder pricing

1. **Identifica i primi 10-15 clienti** che pagano regolarmente
2. **Applica sconto manualmente** via Stripe (coupon o prezzo personalizzato)
3. **Documenta in Supabase** nella tabella `user_agents`:
   ```sql
   UPDATE user_agents
   SET config = jsonb_set(config, '{founderPricing}', 'true')
   WHERE user_id = 'user_123';
   ```
4. **Comunica chiaramente** che è un prezzo bloccato a vita per early adopters

### Perché ha senso

- Costo per cliente è basso e prevedibile (niente Tavily a sorpresa)
- Margine è sano anche a €29/mese
- Incentivo potente per early adopters
- Fidelizzazione a lungo termine

## Cost Structure

> Historical estimates based on the earlier Starter/Growth model; they are not
> current plan cost or margin forecasts.

### Costi Variabili (per conversazione)

| Componente              | Costo                         | Note                           |
| ----------------------- | ----------------------------- | ------------------------------ |
| LLM (Claude)              | ~€0.05-0.15/conversazione     | Dipende da lunghezza e modello |
| Tavily (se attivo)      | ~€0.01-0.05/ricerca           | Solo se web search è abilitato |
| **Totale stimato**      | **~€0.06-0.20/conversazione** | Senza web search               |

### Costi Fissi (infrastruttura)

| Componente      | Costo/Mese     |
| --------------- | -------------- |
| Vercel/ hosting | €0-20          |
| Supabase        | €0-25          |
| Resend (email)  | €0-10          |
| **Totale**      | **€0-55/mese** |

### Margine Stimato

**Piano Starter (€29/mese, 300 conversazioni):**

```
Ricavo: €29
Costo variabile: 300 × €0.10 = €30
Costo fisso: €25
Totale costo: €55
Margine: -€26 (negativo a basso volume)
```

**Piano Growth (€39/mese, 1.000 conversazioni):**

```
Ricavo: €39
Costo variabile: 1000 × €0.10 = €100
Costo fisso: €25
Totale costo: €125
Margine: -€86 (negativo a medio volume)
```

**Nota:** I costi stimati sono conservativi. Nella realtà:

- Non tutte le conversazioni usano il LLM (alcune sono semplici)
- I token per conversazione sono in media 500-1000, non 2000+
- Il costo reale per conversazione è più vicino a €0.05-0.08

**Con costo reale €0.05/conversazione:**

```
Starter: €29 - (300 × €0.05) - €25 = -€11 margine/mese
Growth: €39 - (1000 × €0.05) - €25 = -€36 margine/mese
```

## Break-even Analysis

> Historical analysis based on the earlier Starter plan and its conversation
> allowance; it does not describe the current credit-based plan comparison.

### Obiettivo: 300 conversazioni × costo-per-conversazione < €29

**Monitorare da subito:**

1. Traccia il costo token medio per conversazione
2. Verifica che `300 × costo_per_conversazione < €29`
3. Se il margine è troppo risicato, abbassa il cap (es. 200 conversazioni)

**Esempio:**

```
Costo medio per conversazione: €0.08
300 conversazioni × €0.08 = €24
€29 (ricavo) - €24 (costo) = €5 margine
€5 / €29 = 17% margine (accettabile per iniziare)
```

## Usage Tracking

> The usage and overage implementation below describes token metering for
> agent-level subscriptions. It is separate from the monthly credits displayed
> for Basic, Pro, and Max.

### Come funziona

1. **Ogni conversazione** viene registrata in `agent_runs` con:
   - `user_id`
   - `agent_slug`
   - `input_tokens`
   - `output_tokens`
   - `started_at`
   - `finished_at`

2. **Ogni mese** calcola:
   - Token totali consumati (input + output) per utente/agente
   - Numero di conversazioni (informativo)
   - Costo stimato

3. **Se l'utente supera il plafond di token**: parte l'**overage billing**
   (vedi sotto): il run viene permesso e i token extra vengono addebitati
   automaticamente via Stripe.

### Enforce limiti

```typescript
import { assertRunAllowed } from "@/lib/billing/usage-tracking";

// Prima di ogni run:
const check = await assertRunAllowed(userId, agentSlug);
if (!check.allowed) {
  return check.message; // 402 non abbonato / 429 tetto di sicurezza
}
// check.allowed === true → il run parte; se check.overage === true il run
// verrà addebitato come overage dopo l'esecuzione.
```

Il limite è calcolato sui **token reali (input + output)** sommando le
`agent_runs` del mese per utente/agente. Per la migrazione, le righe legacy
che salvano `conversationLimit` vengono mappate automaticamente: 300
conversazioni → 300.000 token, 1.000 → 1.000.000 token.

## Overage Billing (metered usage)

Quando il plafond token mensile viene superato, l'utente **non viene più
bloccato**: i token extra vengono addebitati automaticamente via Stripe.

### Come funziona

1. Il customer paga via **Checkout Session dinamica** (`/api/checkout` o `/api/cart/checkout`) → Stripe crea una subscription ricorrente mensile.
2. Al checkout il webhook **allega un Price metered** (`STRIPE_OVERAGE_PRICE_ID`)
   alla subscription e salva l'id del subscription item in
   `user_agents.config.stripeSubscriptionItemId`.
3. Ogni run oltre il plafond: `recordUsageAndReportOverage` calcola **solo
   l'incremento** di token sopra l'allowance e lo riporta come **meter event**
   (`billing.meterEvents.create`, con `stripe_customer_id` nel payload e
   `identifier` unico per run contro i retry).
4. Stripe **somma gli eventi del periodo** e **fattura a fine periodo**
   insieme al rinnovo, con retry automatici in caso di carta rifiutata
   (dunning).

### Tariffa e tetto

| Parametro | Valore |
| --------- | ------ |
| Tariffa   | **€0,30 per 1.000 token extra** (arrotondata per eccesso all'unità) |
| Tetto     | **2x il token allowance** configured for that agent subscription |

- Il prezzo reale vive nel **Price metered** di Stripe (env
  `STRIPE_OVERAGE_PRICE_ID`); `OVERAGE_RATE_PER_1000_TOKENS` in
  `pricing.ts` è il mirror per copy UI e calcoli.
- Se l'overage non è configurabile (nessuna subscription o Price mancante)
  resta il comportamento legacy: blocco 429 al raggiungimento del plafond.
- Nota: l'allowance è su mese di calendario, il meter Stripe sul periodo di
  subscription (mensile). Lo sfasamento è di pochi giorni ed è accettato in v1.

### Codice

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

## Stripe Configuration

Agent-level Stripe checkout is dynamic (`price_data` with `unit_amount =
priceCents`) in `src/app/api/checkout/route.ts` and
`src/app/api/cart/checkout/route.ts`; products and recurring prices do not need
to be created manually. The plan checkout uses the amounts in
`src/lib/plans.ts`; annual checkout uses the full annual amount with a yearly
interval. The only manually configured Stripe price is the metered overage
price identified by `STRIPE_OVERAGE_PRICE_ID`.

## Environment Variables

```env
# Stripe metered overage price; subscription plan prices are defined in src/lib/plans.ts
STRIPE_OVERAGE_PRICE_ID=price_...
```

## Migration from Old Pricing

> Historical migration guidance. For current plan names, prices, and features,
> use the plan table above and `docs/billing-migration.md` only as an archived
> planning reference.

Se hai clienti esistenti con prezzi vecchi:

1. **Grandfathered pricing**: Mantieni il prezzo vecchio per sempre
2. **Documenta in Supabase**:
   ```sql
   UPDATE user_agents
   SET config = jsonb_set(config, '{legacyPricing}', 'true')
   WHERE user_id = 'user_123';
   ```
3. **Comunica** che il prezzo è bloccato a vita

## Best Practices

### 1. Monitora il costo per conversazione

Traccia sempre:

```typescript
// Costo in centesimi per 1.000 token (formula: prezzo piano / allowance * 1000)
const costPerThousandTokens =
  tokensThisMonth === 0 ? 0 : (planPriceInCents / tokensThisMonth) * 1000;

console.log(`Costo per 1.000 token: €${(costPerThousandTokens / 100).toFixed(2)}`);
```

### 2. Imposta alert

Crea alert se:

- Costo per conversazione supera €0.15
- Margine scende sotto il 10%
- Utilizzo medio supera l'80% del limite

### 3. Aggiusta i limiti se necessario

Review token consumption against the allowance configured for the relevant
agent-level subscription. Do not infer token limits from plan credits.

### 4. Testa prima di lanciare

Per i primi 3 mesi:

- Monitora costi reali
- Verifica margini
- Raccogli feedback sui limiti
- Aggiusta prima di aprire le vendite

## Support

- Implementation: `src/lib/billing/pricing.ts`
- Usage tracking: `src/lib/billing/usage-tracking.ts`
- Stripe setup: `STRIPE_SETUP.md`