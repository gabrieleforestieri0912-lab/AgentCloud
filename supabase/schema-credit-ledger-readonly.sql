-- Registro crediti: l'utente può solo LEGGERE i propri movimenti.
--
-- Prima la policy "Users manage own credit_ledger" era `for all`: con la anon
-- key e la propria sessione un utente poteva inserire righe nel proprio
-- registro, cioè assegnarsi crediti. I movimenti li scrive solo il server
-- (service role).

drop policy if exists "Users manage own credit_ledger" on public.credit_ledger;
drop policy if exists "Users read own credit_ledger" on public.credit_ledger;
create policy "Users read own credit_ledger"
  on public.credit_ledger for select
  using (auth.uid()::text = tenant_id);
