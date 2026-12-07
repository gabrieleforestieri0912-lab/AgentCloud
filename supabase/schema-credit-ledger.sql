create table if not exists public.credit_ledger (
  id uuid default gen_random_uuid() primary key,
  tenant_id text not null,
  project_id text,
  agent_slug text,
  delta integer not null,
  reason text not null,
  balance_after integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_ledger_tenant_project
  on public.credit_ledger (tenant_id, project_id, created_at desc);

alter table public.credit_ledger enable row level security;

-- Gli utenti possono solo LEGGERE i propri movimenti: i crediti li scrive
-- solo il server (service role). Una policy `for all` permetteva di
-- assegnarsi crediti dal browser.
drop policy if exists "Users manage own credit_ledger" on public.credit_ledger;
drop policy if exists "Users read own credit_ledger" on public.credit_ledger;
create policy "Users read own credit_ledger"
  on public.credit_ledger for select
  using (auth.uid()::text = tenant_id);

drop policy if exists "Service role can manage credit_ledger" on public.credit_ledger;
create policy "Service role can manage credit_ledger"
  on public.credit_ledger for all
  to service_role
  using (true)
  with check (true);