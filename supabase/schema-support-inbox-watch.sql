-- Controllo della casella del Support Agent ogni 5 minuti
-- (src/lib/agents/background/inbox-watch.ts).
--
-- Una riga per account: interruttore, data di arrivo dell'ultima email già
-- passata all'agente (watermark, ms epoch: si leggono solo email successive,
-- quindi mai due volte la stessa), ultimo controllo e ultimo run avviato.
-- Nessun contenuto di email è salvato qui.

create table if not exists public.support_inbox_watch (
  tenant_id text primary key,
  enabled boolean not null default false,
  watermark_ms bigint,
  last_checked_at timestamptz,
  last_run_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_support_inbox_watch_due
  on public.support_inbox_watch(last_checked_at)
  where enabled;

alter table public.support_inbox_watch enable row level security;

drop policy if exists "support_inbox_watch_owner_select" on public.support_inbox_watch;
create policy "support_inbox_watch_owner_select" on public.support_inbox_watch
  for select to authenticated
  using (auth.uid()::text = tenant_id);

drop policy if exists "support_inbox_watch_service_all" on public.support_inbox_watch;
create policy "support_inbox_watch_service_all" on public.support_inbox_watch
  for all to service_role
  using (true) with check (true);

notify pgrst, 'reload schema';
