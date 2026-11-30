# Billing migration — grandfathering (Fase 3)

> Documento di pianificazione storico: le azioni e i prezzi qui sotto non
> descrivono il flusso attuale. Per piani, prezzi e checkout correnti, vedi
> [PRICING.md](./PRICING.md) e `src/lib/plans.ts`.

## Principio
I clienti esistenti (abbonamenti attivi a `legacy-starter` €9,99 e `legacy-pro` €99)
restano **grandfathered**: il loro addebito non cambia. I nuovi piani (Starter €19,
Growth €49, Scale €149) si applicano solo ai nuovi checkout.

## Mapping
- Abbonamento esistente `starter` (€9,99/3 agenti) → `legacy-starter`
- Abbonamento esistente `growth` (€99/5 agenti) → `legacy-pro`

## Azioni da fare (solo documentazione + dry-run)
1. Creare in Stripe (test mode) i Product/Price per `starter`, `growth`, `scale`
   (mensile + annuale −20%), agente aggiuntivo (€9,99/mese) e pacchetto crediti
   (+1.000 a €5). Archiviare (non cancellare) i Price vecchi.
2. Inserire gli ID Stripe in `lib/plans.ts` (`stripePriceId`).
3. Aggiungere env var `STRIPE_PAYMENT_LINK_STARTER_MONTH`, `_YEAR`, ecc.
4. Migrare i record `subscriptions` esistenti: impostare `plan = 'legacy-starter'`
   o `'legacy-pro'` (script dry-run da validare prima dell'esecuzione reale).
5. `getEntitlements()` in `lib/entitlements.ts` deve leggere lo stato abbonamento
   e mappare legacy → entitlements equivalenti (agenti inclusi, crediti).

## Trial → Free
- Il trial dura 14 giorni, parte al collegamento del primo negozio/canale, senza carta.
- Alla scadenza: downgrade a `free` (1 agente, 5 messaggi/giorno, niente agenti autonomi).
- Stato calcolato server-side (`trial → free`), mai solo frontend.

## TODO
- [ ] Creare Price Stripe e riportare gli ID
- [ ] Implementare `getEntitlements` con lettura DB reale
- [ ] Script dry-run di migrazione abbonamenti esistenti
- [ ] Validare invarianti di `plans.ts` sui costi reali