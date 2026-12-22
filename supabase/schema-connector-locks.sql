-- Lock distribuito per utente+connettore (refresh token con rotazione).
-- Usato per evitare che due richieste parallele invalidino il refresh token.
create table if not exists public.connector_locks (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  locked_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 seconds'),
  primary key (user_id, provider)
);

alter table public.connector_locks enable row level security;

drop policy if exists "Service role manages connector locks" on public.connector_locks;
create policy "Service role manages connector locks"
  on public.connector_locks for all
  to service_role
  using (true)
  with check (true);
