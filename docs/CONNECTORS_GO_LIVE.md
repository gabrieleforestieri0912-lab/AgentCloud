# Go-live connettori OAuth

Checklist da verificare prima di andare in produzione con i connettori OAuth.

- [ ] App Google **non** in modalità *Testing* (i refresh token scadono dopo 7 giorni): passare a *In production*.
- [ ] **Verifica dell'app Google** completata per gli scope sensibili (Gmail, Drive): può richiedere settimane, da avviare in anticipo.
- [ ] **Privacy policy** e **termini di servizio** pubblicati e collegati nella schermata di consenso.
- [ ] Redirect URI di produzione registrati presso ogni provider.
- [ ] `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET` e i client ID/secret impostati su Vercel (Production e Preview).
- [ ] Cron attivo e funzionante (`/api/cron/refresh-connectors`, giornaliero).
- [ ] Per eventuali server MCP: OAuth 2.1 con registrazione dinamica del client, come da specifica.
- [ ] Revoca da account Google/Notion testata: la connessione passa a `needs_reauth` e l'interfaccia lo mostra.
- [ ] Schema `supabase/schema-connector-connections.sql` applicato al progetto Supabase.
