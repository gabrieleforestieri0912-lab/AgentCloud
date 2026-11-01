-- -----------------------------------------------------------------------------
-- Profili: `role` non è scrivibile dal client (niente autopromozione ad admin)
-- -----------------------------------------------------------------------------
-- Perché questo file esiste.
--
-- Il codice applicativo non costruisce SQL a mano: ogni accesso passa da
-- supabase-js/PostgREST, che manda i valori come parametri e non come testo
-- concatenato. Non c'è quindi una superficie di SQL injection da chiudere nel
-- codice (le uniche query dinamiche del repo sono nelle migrazioni, dove i
-- nomi passano da `format('%I', ...)` su liste costanti o sul catalogo).
--
-- Il vettore reale per "diventare admin" è PostgREST. `/rest/v1/profiles` è
-- raggiungibile con il token dell'utente e la policy
-- "Users can insert own profile" (schema.sql) gli permette di creare la
-- propria riga. Con i GRANT di default di Supabase (INSERT/UPDATE su tutte le
-- colonne) bastava un POST
--     { "id": "<il proprio uid>", "role": "admin" }
-- per scriversi il ruolo. La sola revoca di colonna di
-- `schema-admin-role.sql` non copre la INSERT e viene silenziosamente annullata
-- da qualunque GRANT rifatto a mano.
--
-- Qui ci sono due barriere indipendenti:
--   1. un trigger BEFORE INSERT OR UPDATE che rifiuta ogni scrittura di `role`
--      quando la richiesta arriva da un utente. Il confronto è su
--      `current_user`: PostgREST esegue le richieste con `SET ROLE
--      authenticated` (o `anon`), mentre service role, SQL editor e psql
--      girano come `service_role` / `postgres`. Così il controllo non dipende
--      dai claim del JWT e promozioni legittime (ADMIN_EMAILS →
--      `ensureAdminRole`, riscatto dei codici beta) continuano a funzionare.
--   2. i GRANT di colonna per INSERT e UPDATE: `role` non è nell'elenco, così
--      anche disabilitando il trigger il client non ha il privilegio.
--
-- Idempotente e rieseguibile, come gli altri `supabase/schema-*.sql`. Va
-- applicato dopo `schema.sql` e `schema-admin-role.sql`.
-- -----------------------------------------------------------------------------

-- -----------------------------------------------------------------------------
-- 1. Trigger di guardia
-- -----------------------------------------------------------------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  -- Solo le richieste PostgREST di un utente finale vengono bloccate.
  -- `service_role` (backend fidato), `postgres` (SQL editor, psql,
  -- migrazioni) e gli altri ruoli non sono toccati: è il service role a
  -- scrivere `role` per ADMIN_EMAILS/`ensureAdminRole` e nei riscatti dei
  -- codici beta. `current_user` e non `auth.role()` perché quest'ultimo
  -- dipende dai claim del JWT (in psql varrebbe 'anon' anche per il superuser).
  if current_user <> 'anon' and current_user <> 'authenticated' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    -- La colonna ha default 'member': un utente può creare la propria riga,
    -- ma solo con il ruolo di base.
    if new.role is distinct from 'member' then
      raise exception
        'profiles.role non è scrivibile dal client (richiesto: %)', new.role
        using errcode = '42501';
    end if;
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception
      'profiles.role non è scrivibile dal client (% -> %)', old.role, new.role
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_role_guard on public.profiles;
create trigger trg_profiles_role_guard
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- -----------------------------------------------------------------------------
-- 2. Privilegi di colonna
-- -----------------------------------------------------------------------------
-- Si riparte dalla forma più stretta (niente INSERT/UPDATE a livello di
-- tabella) e si concedono solo le colonne che l'app scrive davvero con il
-- token dell'utente:
--   * id, email, full_name            -> /api/user/onboarding (riga mancante)
--   * auth_method_completed           -> /auth/callback, login, signup
--   * has_seen_*_onboarding           -> /api/user/onboarding
--   * referred_by                     -> signup / auth/callback (referral)
-- `role` è deliberatamente assente: solo il service role la cambia.
revoke insert, update on public.profiles from anon, authenticated;

grant insert (
  id,
  email,
  full_name,
  referred_by,
  auth_method_completed,
  has_seen_chat_onboarding,
  has_seen_dashboard_onboarding
) on public.profiles to authenticated;

grant update (
  auth_method_completed,
  has_seen_chat_onboarding,
  has_seen_dashboard_onboarding,
  full_name,
  referred_by
) on public.profiles to authenticated;
