-- Log delle decisioni di consenso cookie: prova che il consenso è stato
-- raccolto in modo informato (GDPR art. 7, Garante). Una riga per ogni
-- scelta; nessun dato personale oltre all'id utente (null = visitatore).
create table if not exists public.consent_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  version text not null,
  action text not null check (action in ('accept_all', 'reject_all', 'custom', 'revoke')),
  categories jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists consent_logs_user_created_idx
  on public.consent_logs (user_id, created_at desc);

alter table public.consent_logs enable row level security;

-- Nessuna policy: anon e authenticated non possono leggere né scrivere.
-- La scrittura avviene solo server-side dalla route /api/consent-log,
-- che usa la service role key (bypassa la RLS).
revoke all on public.consent_logs from anon, authenticated;
grant all on public.consent_logs to service_role;
