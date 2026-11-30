-- Business Brain: memoria condivisa per progetto (brand, tono, offerta, target,
-- decisioni, asset). Una riga per progetto.
create table if not exists public.business_brains (
  id uuid default gen_random_uuid() primary key,
  tenant_id text not null,
  project_id text not null,
  brand_name text,
  tone_of_voice text,
  offer text,
  target_audience text,
  decisions jsonb not null default '[]'::jsonb,
  assets jsonb not null default '[]'::jsonb,
  extra jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, project_id)
);

create index if not exists idx_business_brains_tenant_project
  on public.business_brains (tenant_id, project_id);

alter table public.business_brains enable row level security;

drop policy if exists "Users manage own business_brains" on public.business_brains;
create policy "Users manage own business_brains"
  on public.business_brains for all
  using (auth.uid()::text = tenant_id)
  with check (auth.uid()::text = tenant_id);

drop policy if exists "Service role can manage business_brains" on public.business_brains;
create policy "Service role can manage business_brains"
  on public.business_brains for all
  to service_role
  using (true)
  with check (true);