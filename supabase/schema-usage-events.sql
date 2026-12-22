-- Fase 4 — metering in crediti. Idempotente.

create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent_slug text,
  action text not null,
  credits int not null default 1,
  tokens_in int,
  tokens_out int,
  created_at timestamptz not null default now()
);

create index if not exists idx_usage_events_user_created
  on public.usage_events (user_id, created_at);

alter table public.usage_events enable row level security;

drop policy if exists "Users read own usage events" on public.usage_events;
create policy "Users read own usage events"
  on public.usage_events for select
  using (user_id = (select auth.uid()));

-- Scrittura solo da service role (Edge Function / server). Nessuna policy di
-- insert per authenticated: il client non può scrivere eventi.

create or replace function public.credits_used(p_user_id uuid, p_since timestamptz)
returns int
language sql
security definer
as $$
  select coalesce(sum(credits), 0)::int
  from public.usage_events
  where user_id = p_user_id and created_at >= p_since;
$$;
-- La funzione è `security definer`: senza questi revoke chiunque, anche un
-- visitatore anonimo, potrebbe chiederla per l'id di un altro utente.
revoke all on function public.credits_used(uuid, timestamptz) from public;
revoke all on function public.credits_used(uuid, timestamptz) from anon;
revoke all on function public.credits_used(uuid, timestamptz) from authenticated;
