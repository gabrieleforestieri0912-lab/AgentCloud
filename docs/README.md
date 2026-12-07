# AgentCloud

Piattaforma di **agenti AI** per le aziende: marketplace di agenti pronti al
lancio, chat, dashboard con monitoraggio token, piani Free/Basic/Pro/Max e
billing Stripe con overage. Default inglese, interfaccia in 15 lingue.

## Avvio rapido

```bash
npm install
cp .env .env.local                 # adatta i valori: vedi OPERATIONS.md → Variabili d'ambiente
npm run dev
```

## Script

| Comando | Scopo |
| --- | --- |
| `npm run dev` | sviluppo |
| `npm run build` | build produzione (con typecheck) |
| `npm run start` | avvio produzione |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Test unitari (Vitest) |
| `npm run lint:naming` | Guard del naming in inglese (`check-naming.mjs`) |

## Database

Gli schemi Supabase sono in `supabase/` e vanno eseguiti in ordine (vedi
`OPERATIONS.md` → Supabase). Idempotenti: rieseguirli dopo ogni aggiornamento.

## Documentazione

Una pagina per macro-area. Il changelog pubblico ha regole proprie in
[`CHANGELOG_RULES.md`](./CHANGELOG_RULES.md).

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — stack, rotte, dati, auth, rate
  limiting, client multi-piattaforma, design system.
- [`AGENTS.md`](./AGENTS.md) — catalogo agenti, runtime autonomo, skill,
  memoria, verticale Network Marketing.
- [`INTEGRATIONS.md`](./INTEGRATIONS.md) — modello MCP/OAuth, setup provider,
  quote e scope, Shopify, WooCommerce, verifica Google, go-live.
- [`BILLING.md`](./BILLING.md) — piani, freemium, pool di token, overage,
  abbonamenti ai singoli agenti.
- [`PRODUCT.md`](./PRODUCT.md) — principi di prodotto, feature flags e
  verticali, chat e file generati, artefatti, notifiche.
- [`SECURITY.md`](./SECURITY.md) — modello di minaccia AI, dati e retention,
  consenso cookie, privacy Shopify, verifica Google, checklist.
- [`OPERATIONS.md`](./OPERATIONS.md) — deploy, variabili d'ambiente, setup
  Supabase, CLI, controlli pre-rilascio.
- [`CHANGELOG_RULES.md`](./CHANGELOG_RULES.md) — regole del changelog pubblico.

## Deploy

Produzione su Vercel (OpenNext/Cloudflare conservato di proposito come
alternativa). Prima del lancio: Google OAuth abilitato in Supabase con brand
verificato e client OAuth dedicato, chiavi live Stripe, webhook Stripe
configurati, `NEXT_PUBLIC_SITE_URL` valorizzata, dominio email verificato su
Resend (e SMTP Supabase → Resend con template "Magic Link" che include
`{{ .Token }}`), `supabase/schema.sql` eseguito. Dettagli in
`OPERATIONS.md`.

## Archivio

I report storici (audit, migrazioni, QA di branch) sono in [`archive/`](./archive/).
Non descrivono lo stato attuale.
