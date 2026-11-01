-- =============================================================================
-- Test LOCALE (solo Docker/CI): `profiles.role` non è scrivibile dal client
--
-- Verifica la guardia di `supabase/schema-profiles-role-guard.sql`:
--   1. `handle_new_user` crea ancora il profilo (nessuna regressione);
--   2. un utente autenticato non può aggiornare `role` — nemmeno se qualcuno
--      gli riconcede la colonna a mano, perché il trigger scatta comunque;
--   3. un utente autenticato non può inserire una riga con `role = 'admin'`;
--   4. le scritture legittime (full_name) continuano a funzionare;
--   5. il service role può ancora scrivere `role` (promozioni ADMIN_EMAILS,
--      riscatto codici beta, cron).
--
-- Uso (dopo local-bootstrap.sql + schema.sql + schema-profiles-role-guard.sql):
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/profiles-role-guard-test.sql
-- =============================================================================

begin;

-- Utente di prova: il trigger handle_new_user deve creargli il profilo.
insert into auth.users (id, email)
values ('11111111-1111-4111-8111-111111111111', 'test-role-guard@example.com')
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from public.profiles
    where id = '11111111-1111-4111-8111-111111111111'
  ) then
    raise exception 'FAIL: handle_new_user non ha creato il profilo';
  end if;
  raise notice 'PASS: il trigger handle_new_user crea ancora il profilo';
end $$;

-- -----------------------------------------------------------------------------
-- 2. UPDATE di `role` da utente autenticato
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

do $$
begin
  begin
    update public.profiles
    set role = 'admin'
    where id = '11111111-1111-4111-8111-111111111111';
    raise exception 'FAIL: un utente autenticato ha potuto scrivere role';
  exception when insufficient_privilege then
    raise notice 'PASS: UPDATE di role bloccato dal client (42501)';
  end;
end $$;

-- Scrittura legittima (colonna concessa + RLS sulla propria riga).
update public.profiles
set full_name = 'Nome Utente'
where id = '11111111-1111-4111-8111-111111111111';

do $$
begin
  if not exists (
    select 1 from public.profiles
    where id = '11111111-1111-4111-8111-111111111111'
      and full_name = 'Nome Utente'
  ) then
    raise exception 'FAIL: UPDATE di full_name non applicato';
  end if;
  raise notice 'PASS: full_name resta modificabile dall''utente';
end $$;

-- -----------------------------------------------------------------------------
-- 3. Il trigger regge anche se la colonna viene riconcessa a mano
--    (simula una migrazione futura che riesegue un GRANT di default).
-- -----------------------------------------------------------------------------
reset role;
grant update (role), insert (role) on public.profiles to authenticated;

set local role authenticated;

select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

do $$
begin
  begin
    update public.profiles
    set role = 'admin'
    where id = '11111111-1111-4111-8111-111111111111';
    raise exception 'FAIL: il trigger non ha bloccato UPDATE di role';
  exception when insufficient_privilege then
    raise notice 'PASS: UPDATE di role bloccato dal trigger anche con GRANT';
  end;
end $$;

-- Per la INSERT il `sub` diventa quello della riga nuova, altrimenti a
-- bloccare sarebbe la RLS ("own row") e non la guardia che stiamo testando.
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);

do $$
begin
  begin
    insert into public.profiles (id, email, role)
    values ('22222222-2222-4222-8222-222222222222', 'attacker@example.com', 'admin');
    raise exception 'FAIL: il trigger non ha bloccato INSERT con role=admin';
  exception when insufficient_privilege then
    raise notice 'PASS: INSERT con role=admin bloccato dal trigger';
  end;
end $$;

-- -----------------------------------------------------------------------------
-- 4. Il service role continua a poter promuovere (ADMIN_EMAILS, codici beta).
-- -----------------------------------------------------------------------------
reset role;
set local role service_role;

update public.profiles
set role = 'admin'
where id = '11111111-1111-4111-8111-111111111111';

do $$
begin
  if not exists (
    select 1 from public.profiles
    where id = '11111111-1111-4111-8111-111111111111'
      and role = 'admin'
  ) then
    raise exception 'FAIL: il service role non ha potuto scrivere role';
  end if;
  raise notice 'PASS: il service role promuove ancora ad admin';
end $$;

reset role;

-- Il container è usa-e-getta: nessuna scrittura deve sopravvivere al test.
rollback;
