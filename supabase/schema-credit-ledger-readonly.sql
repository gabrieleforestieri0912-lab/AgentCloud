-- Registro crediti: l'utente può solo LEGGERE i propri movimenti.
--
-- Serve solo per i database dove `schema-credit-ledger.sql` è stato eseguito
-- PRIMA della correzione: lì la policy "Users manage own credit_ledger" era
-- `for all` e un utente poteva assegnarsi crediti dal browser. Le versioni
-- nuove di `schema-credit-ledger.sql` creano già la policy in sola lettura.
--
-- Se la tabella non esiste ancora, lo script non fa nulla (nessun errore):
-- in quel caso basta eseguire `schema-credit-ledger.sql`.

do $$
begin
  if to_regclass('public.credit_ledger') is null then
    raise notice 'public.credit_ledger non esiste: niente da correggere (esegui schema-credit-ledger.sql se ti serve la tabella)';
    return;
  end if;

  drop policy if exists "Users manage own credit_ledger" on public.credit_ledger;
  drop policy if exists "Users read own credit_ledger" on public.credit_ledger;
  create policy "Users read own credit_ledger"
    on public.credit_ledger for select
    using (auth.uid()::text = tenant_id);
end
$$;
