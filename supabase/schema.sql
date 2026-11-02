drop policy if exists "Users can view own user_agents" on public.user_agents;
drop policy if exists "Users can update own user_agents config" on public.user_agents;
drop policy if exists "Users can view own agent_runs" on public.agent_runs;
drop policy if exists "Users can insert own agent_runs" on public.agent_runs;

alter table if exists public.user_agents
  drop constraint if exists user_agents_user_id_fkey;
alter table if exists public.agent_runs
  drop constraint if exists agent_runs_user_id_fkey;

alter table if exists public.user_agents
  alter column user_id type text;
alter table if exists public.agent_runs
  alter column user_id type text;

alter table if exists public.subscriptions
  add column if not exists stripe_customer_id text;
alter table if exists public.agent_runs
  add column if not exists conversation_id text;

-- One ledger row per (subscription, agent). Ignore the error when the
-- constraint already exists on a fresh install (the CREATE TABLE below
-- includes it).
do $$
begin
  alter table public.subscriptions
    add constraint uq_subscriptions_sub_agent unique (stripe_subscription_id, agent_id);
exception
  when duplicate_object then null;
  when others then null;
end
$$;


-- -----------------------------------------------------------------------------
-- 0. Helpers
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- -----------------------------------------------------------------------------
-- 1. profiles
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  stripe_customer_id text unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_profiles_stripe_customer
  on public.profiles(stripe_customer_id);

-- Auto-create a profile row for every new Supabase auth user (email/password
-- or Google OAuth). `raw_user_meta_data.full_name` is set by Google and by the
-- signup form; falls back to NULL when absent.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Serve a /api/user/onboarding quando la riga del profilo non esiste ancora
-- (utente creato prima del trigger handle_new_user): l'utente può creare
-- SOLO la propria riga, mai quella di un altro.
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Le policy "Service role can manage ..." devono restare LIMITATE al ruolo
-- service_role. Senza `to service_role` una policy `for all using (true)`
-- vale per TUTTI i ruoli: un utente autenticato che non lo sa poteva leggere
-- (e modificare) le righe di tutti gli altri — profili, abbonamenti, carrelli,
-- run, notifiche. Il service role bypassa la RLS comunque, quindi la policy
-- è solo-documentazione: limitarla non cambia nulla al codice server.
drop policy if exists "Service role can manage profiles" on public.profiles;
create policy "Service role can manage profiles"
  on public.profiles for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- 2. agents_registry
--    Server-side mirror of src/lib/agents.ts so webhooks can resolve
--    Stripe Price IDs by slug.
-- -----------------------------------------------------------------------------
create table if not exists public.agents_registry (
  slug text primary key,
  name text not null,
  short_name text not null,
  category text not null,
  price_cents integer not null,
  stripe_price_id text not null,
  display_price text not null,
  active boolean default true,
  created_at timestamptz default now()
);

alter table public.agents_registry enable row level security;

drop policy if exists "Anyone can view agents_registry" on public.agents_registry;
create policy "Anyone can view agents_registry"
  on public.agents_registry for select
  using (true);

drop policy if exists "Service role can manage agents_registry" on public.agents_registry;
create policy "Service role can manage agents_registry"
  on public.agents_registry for all
  to service_role
  using (true)
  with check (true);


-- -----------------------------------------------------------------------------
-- 3. subscriptions
--    Raw Stripe subscription ledger. One row per Stripe subscription event
--    captured. The authoritative "what does the user own" table is
--    user_agents (one row per active ownership).
-- -----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_id text not null,
  stripe_subscription_id text,
  stripe_customer_id text,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (stripe_subscription_id, agent_id)
);

create index if not exists idx_subscriptions_user_id
  on public.subscriptions(user_id);
create index if not exists idx_subscriptions_agent_id
  on public.subscriptions(agent_id);
create index if not exists idx_subscriptions_stripe_id
  on public.subscriptions(stripe_subscription_id);

alter table public.subscriptions enable row level security;

drop policy if exists "Users can view own subscriptions" on public.subscriptions;
create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid()::text = user_id);

create index if not exists idx_subscriptions_stripe_customer
  on public.subscriptions(stripe_customer_id);

drop policy if exists "Service role can manage subscriptions" on public.subscriptions;
create policy "Service role can manage subscriptions"
  on public.subscriptions for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_subscriptions_updated_at on public.subscriptions;
create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- 4. user_agents
--    Authoritative ownership table. One row per (user, agent_slug).
--    Created/updated by the Stripe webhook on subscription events.
-- -----------------------------------------------------------------------------
create table if not exists public.user_agents (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text not null,
  stripe_subscription_id text,
  stripe_customer_id text,
  status text not null default 'active',
  config jsonb default '{}'::jsonb,
  activated_at timestamptz default now(),
  cancelled_at timestamptz,
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, agent_slug)
);

create index if not exists idx_user_agents_user
  on public.user_agents(user_id);

-- Integrità notifiche scadenza: una riga può essere "active" solo se ha una
-- scadenza (current_period_end) oppure un abbonamento Stripe collegato (da cui
-- il webhook ricava il periodo). Senza questo vincolo le righe senza scadenza
-- restano invisibili al cron delle notifiche e l'utente non riceve mai il
-- preavviso di 7 giorni.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'user_agents_expiry_sync_check'
  ) then
    alter table public.user_agents
      add constraint user_agents_expiry_sync_check check (
        status <> 'active'
        or current_period_end is not null
        or stripe_subscription_id is not null
      );
  end if;
end $$;
create index if not exists idx_user_agents_slug
  on public.user_agents(agent_slug);
create index if not exists idx_user_agents_status
  on public.user_agents(status);

alter table public.user_agents enable row level security;

drop policy if exists "Users can view own user_agents" on public.user_agents;
create policy "Users can view own user_agents"
  on public.user_agents for select
  using (auth.uid()::text = user_id);

drop policy if exists "Users can update own user_agents config" on public.user_agents;
create policy "Users can update own user_agents config"
  on public.user_agents for update
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage user_agents" on public.user_agents;
create policy "Service role can manage user_agents"
  on public.user_agents for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_user_agents_updated_at on public.user_agents;
create trigger trg_user_agents_updated_at
  before update on public.user_agents
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- 5. agent_runs
--    Activity log for runs/conversations on owned agents.
-- -----------------------------------------------------------------------------
create table if not exists public.agent_runs (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  user_agent_id uuid references public.user_agents(id) on delete set null,
  agent_slug text not null,
  conversation_id text,
  status text default 'running',
  input_tokens integer,
  output_tokens integer,
  -- Chiamate ai tool contate per run: il consumo ha due facce (token e azioni).
  -- Il contenuto dei documenti NON è mai salvato qui.
  tool_calls integer default 0,
  started_at timestamptz default now(),
  finished_at timestamptz
);

-- Migrazione idempotente per database creati prima di `tool_calls`.
alter table if exists public.agent_runs
  add column if not exists tool_calls integer default 0;

create index if not exists idx_agent_runs_user
  on public.agent_runs(user_id);
create index if not exists idx_agent_runs_user_agent
  on public.agent_runs(user_agent_id);
create index if not exists idx_agent_runs_user_period
  on public.agent_runs(user_id, agent_slug, started_at);

alter table public.agent_runs enable row level security;

drop policy if exists "Users can view own agent_runs" on public.agent_runs;
create policy "Users can view own agent_runs"
  on public.agent_runs for select
  using (auth.uid()::text = user_id);

drop policy if exists "Users can insert own agent_runs" on public.agent_runs;
create policy "Users can insert own agent_runs"
  on public.agent_runs for insert
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage agent_runs" on public.agent_runs;
create policy "Service role can manage agent_runs"
  on public.agent_runs for all
  to service_role
  using (true)
  with check (true);


-- -----------------------------------------------------------------------------
-- 6. waitlist
--    Public waitlist signups. The app also provisions a Supabase Auth user for
--    each email (via `/api/waitlist`) so signups appear in Auth → Users and
--    are already registered when the platform opens.
-- -----------------------------------------------------------------------------
create table if not exists public.waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  full_name text,
  created_at timestamptz default now(),
  notified boolean default false
);

alter table public.waitlist enable row level security;

drop policy if exists "Anyone can insert waitlist" on public.waitlist;
create policy "Anyone can insert waitlist"
  on public.waitlist for insert
  with check (true);

drop policy if exists "Only authenticated users can view waitlist" on public.waitlist;
create policy "Only authenticated users can view waitlist"
  on public.waitlist for select
  using (auth.role() = 'authenticated');


-- -----------------------------------------------------------------------------
-- 7. agent_notifications
--    Important actions performed by agents on behalf of the user (file
--    created, product published, event booked, lead captured, ...). Written
--    server-side by the agent run loop, read in the in-app bell. Users can
--    mark their own rows as read; the service role writes new rows.
-- -----------------------------------------------------------------------------
create table if not exists public.agent_notifications (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text not null,
  kind text not null,
  params jsonb default '{}'::jsonb,
  read boolean default false,
  created_at timestamptz default now()
);

create index if not exists idx_agent_notifications_user
  on public.agent_notifications(user_id, created_at desc);

alter table public.agent_notifications enable row level security;

drop policy if exists "Users can view own agent_notifications" on public.agent_notifications;
create policy "Users can view own agent_notifications"
  on public.agent_notifications for select
  using (auth.uid()::text = user_id);

drop policy if exists "Users can update own agent_notifications" on public.agent_notifications;
create policy "Users can update own agent_notifications"
  on public.agent_notifications for update
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage agent_notifications" on public.agent_notifications;
create policy "Service role can manage agent_notifications"
  on public.agent_notifications for all
  to service_role
  using (true)
  with check (true);


-- -----------------------------------------------------------------------------
-- 8. rate_limits
--    Distributed rate limiting buckets (rate limit helpers in the app).
--
--    One row per (bucket, key, window_start). Counters are incremented
--    atomically via the bump_rate_limit RPC (insert ... on conflict), so the
--    limit holds across all server instances (serverless included). RLS is
--    enabled with no policies: only the service role can touch this table,
--    anon/authenticated clients get deny-all.
-- -----------------------------------------------------------------------------
create table if not exists public.rate_limits (
  bucket text not null,
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  created_at timestamptz default now(),
  primary key (bucket, key, window_start)
);

create index if not exists idx_rate_limits_bucket
  on public.rate_limits(bucket);

create index if not exists idx_rate_limits_window
  on public.rate_limits(window_start);

alter table public.rate_limits enable row level security;

-- Atomic increment; returns the new count so the caller can compare it to the
-- configured limit. Never create a separate select-after-insert (race-prone).
create or replace function public.bump_rate_limit(
  p_bucket text,
  p_key text,
  p_window_start timestamptz
) returns int
language plpgsql
as $$
declare v_count int;
begin
  insert into public.rate_limits (bucket, key, window_start, count)
  values (p_bucket, p_key, p_window_start, 1)
  on conflict (bucket, key, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into v_count;
  return v_count;
end;
$$;

-- Opportunistic cleanup of expired windows (called occasionally by the app).
create or replace function public.cleanup_rate_limits(p_older_than timestamptz)
returns void
language sql
as $$
  delete from public.rate_limits where window_start < p_older_than;
$$;


-- -----------------------------------------------------------------------------
-- 9. carts — carrello acquisti per utente (uno attivo per utente)
-- 10. cart_items — righe del carrello (agenti aggiunti)
-- -----------------------------------------------------------------------------
create table if not exists public.carts (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  status text not null default 'active' check (status in ('active','converted','abandoned')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create unique index if not exists uq_carts_one_active_per_user
  on public.carts(user_id) where status = 'active';

create index if not exists idx_carts_user on public.carts(user_id);
create index if not exists idx_carts_status on public.carts(status);

alter table public.carts enable row level security;

drop policy if exists "Users can manage own carts" on public.carts;
create policy "Users can manage own carts"
  on public.carts for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage carts" on public.carts;
create policy "Service role can manage carts"
  on public.carts for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_carts_updated_at on public.carts;
create trigger trg_carts_updated_at
  before update on public.carts
  for each row execute function public.touch_updated_at();

create table if not exists public.cart_items (
  id uuid default gen_random_uuid() primary key,
  cart_id uuid not null references public.carts(id) on delete cascade,
  agent_slug text not null,
  quantity integer not null default 1 check (quantity > 0 and quantity <= 10),
  added_at timestamptz default now(),
  unique (cart_id, agent_slug)
);

create index if not exists idx_cart_items_cart on public.cart_items(cart_id);
create index if not exists idx_cart_items_slug on public.cart_items(agent_slug);

alter table public.cart_items enable row level security;

drop policy if exists "Users can manage own cart_items" on public.cart_items;
create policy "Users can manage own cart_items"
  on public.cart_items for all
  using (exists (select 1 from public.carts where carts.id = cart_items.cart_id and carts.user_id = auth.uid()::text))
  with check (exists (select 1 from public.carts where carts.id = cart_items.cart_id and carts.user_id = auth.uid()::text));

drop policy if exists "Service role can manage cart_items" on public.cart_items;
create policy "Service role can manage cart_items"
  on public.cart_items for all
  to service_role
  using (true)
  with check (true);


-- =============================================================================
-- 11. stores — E-commerce stores connected by the user (Shopify, WooCommerce)
-- =============================================================================
create table if not exists public.stores (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  platform text not null check (platform in ('shopify', 'woocommerce')),
  shop_domain text not null,
  shop_name text,
  status text not null default 'active' check (status in ('active', 'disconnected')),
  metadata jsonb default '{}'::jsonb,
  connected_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, platform, shop_domain)
);

create index if not exists idx_stores_user on public.stores(user_id);
create index if not exists idx_stores_platform on public.stores(platform);
create index if not exists idx_stores_status on public.stores(status);

alter table public.stores enable row level security;

drop policy if exists "Users can manage own stores" on public.stores;
create policy "Users can manage own stores"
  on public.stores for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage stores" on public.stores;
create policy "Service role can manage stores"
  on public.stores for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_stores_updated_at on public.stores;
create trigger trg_stores_updated_at
  before update on public.stores
  for each row execute function public.touch_updated_at();


-- =============================================================================
-- 12. reports — Daily/weekly business reports generated by business-manager
-- =============================================================================
create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text not null,
  store_id uuid references public.stores(id) on delete set null,
  report_type text not null check (report_type in ('daily', 'weekly')),
  period_start timestamptz not null,
  period_end timestamptz not null,
  content text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_reports_user on public.reports(user_id);
create index if not exists idx_reports_agent on public.reports(agent_slug);
create index if not exists idx_reports_store on public.reports(store_id);
create index if not exists idx_reports_period on public.reports(period_start desc);

alter table public.reports enable row level security;

drop policy if exists "Users can view own reports" on public.reports;
create policy "Users can view own reports"
  on public.reports for select
  using (auth.uid()::text = user_id);

drop policy if exists "Service role can manage reports" on public.reports;
create policy "Service role can manage reports"
  on public.reports for all
  to service_role
  using (true)
  with check (true);


-- =============================================================================
-- 13. audit_logs — Centralized cross-agent audit log for security/compliance
-- =============================================================================
create table if not exists public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text,
  action text not null,
  resource_type text,
  resource_id text,
  details jsonb default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz default now()
);

create index if not exists idx_audit_logs_user on public.audit_logs(user_id);
create index if not exists idx_audit_logs_agent on public.audit_logs(agent_slug);
create index if not exists idx_audit_logs_action on public.audit_logs(action);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

alter table public.audit_logs enable row level security;

drop policy if exists "Users can view own audit_logs" on public.audit_logs;
create policy "Users can view own audit_logs"
  on public.audit_logs for select
  using (auth.uid()::text = user_id);

drop policy if exists "Service role can manage audit_logs" on public.audit_logs;
create policy "Service role can manage audit_logs"
  on public.audit_logs for all
  to service_role
  using (true)
  with check (true);


-- =============================================================================
-- 14. usage_metrics — Aggregated usage metrics per tenant/agent (from agent_runs)
-- =============================================================================
create table if not exists public.usage_metrics (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text not null,
  period text not null, -- 'YYYY-MM' for monthly aggregation
  runs_count integer default 0,
  input_tokens integer default 0,
  output_tokens integer default 0,
  tool_calls integer default 0,
  total_tokens integer generated always as (input_tokens + output_tokens) stored,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, agent_slug, period)
);

create index if not exists idx_usage_metrics_user on public.usage_metrics(user_id);
create index if not exists idx_usage_metrics_agent on public.usage_metrics(agent_slug);
create index if not exists idx_usage_metrics_period on public.usage_metrics(period);

alter table public.usage_metrics enable row level security;

drop policy if exists "Users can view own usage_metrics" on public.usage_metrics;
create policy "Users can view own usage_metrics"
  on public.usage_metrics for select
  using (auth.uid()::text = user_id);

drop policy if exists "Service role can manage usage_metrics" on public.usage_metrics;
create policy "Service role can manage usage_metrics"
  on public.usage_metrics for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_usage_metrics_updated_at on public.usage_metrics;
create trigger trg_usage_metrics_updated_at
  before update on public.usage_metrics
  for each row execute function public.touch_updated_at();


-- =============================================================================
-- Memoria degli agenti (a lungo termine).
--
-- Ogni riga appartiene a un solo ambito: tenant + agente + soggetto. Il
-- codice server filtra sempre sui tre id, quindi un tenant non legge mai la
-- memoria di un altro e due agenti dello stesso tenant non la condividono.
-- L'embedding è in jsonb e la similarità è calcolata in application layer
-- (nessuna estensione pgvector richiesta).
-- =============================================================================
create table if not exists public.agent_memory_items (
  id uuid default gen_random_uuid() primary key,
  tenant_id text not null,
  agent_id text not null,
  user_id text not null,
  type text not null check (type in ('fact', 'preference', 'summary', 'event')),
  content text not null,
  embedding jsonb,
  importance real not null default 0.5 check (importance >= 0 and importance <= 1),
  created_at timestamptz not null default now(),
  last_accessed_at timestamptz not null default now(),
  expires_at timestamptz,
  source_conversation_id text
);

create index if not exists idx_agent_memory_scope
  on public.agent_memory_items (tenant_id, agent_id, user_id, created_at desc);

create index if not exists idx_agent_memory_type
  on public.agent_memory_items (tenant_id, agent_id, user_id, type);

create index if not exists idx_agent_memory_expires
  on public.agent_memory_items (expires_at)
  where expires_at is not null;

alter table public.agent_memory_items enable row level security;

drop policy if exists "Users manage own agent_memory_items" on public.agent_memory_items;
create policy "Users manage own agent_memory_items"
  on public.agent_memory_items for all
  using (auth.uid()::text = tenant_id)
  with check (auth.uid()::text = tenant_id);

drop policy if exists "Service role can manage agent_memory_items" on public.agent_memory_items;
create policy "Service role can manage agent_memory_items"
  on public.agent_memory_items for all
  to service_role
  using (true)
  with check (true);

-- Configurazione della memoria per agente: una riga per (tenant, agente).
-- Le colonne NULL ereditano il default del progetto.
create table if not exists public.agent_memory_config (
  tenant_id text not null,
  agent_id text not null,
  enabled boolean not null default true,
  ttl_days integer,
  retrieval_k integer,
  token_budget integer,
  short_term_token_threshold integer,
  dedupe_threshold real,
  updated_at timestamptz not null default now(),
  primary key (tenant_id, agent_id)
);

alter table public.agent_memory_config enable row level security;

drop policy if exists "Users manage own agent_memory_config" on public.agent_memory_config;
create policy "Users manage own agent_memory_config"
  on public.agent_memory_config for all
  using (auth.uid()::text = tenant_id)
  with check (auth.uid()::text = tenant_id);

drop policy if exists "Service role can manage agent_memory_config" on public.agent_memory_config;
create policy "Service role can manage agent_memory_config"
  on public.agent_memory_config for all
  to service_role
  using (true)
  with check (true);


-- =============================================================================
-- Optional: bootstrap agents_registry from the application catalog.
--
-- This block is idempotent (uses on conflict do update). You can safely
-- re-run schema.sql to refresh the catalog.
-- =============================================================================
insert into public.agents_registry (slug, name, short_name, category, price_cents, stripe_price_id, display_price, active) values
  ('email-manager',        'Email Manager',              'Email Manager',        'Business & Operations', 1499,  'price_email_manager',        '€14,99/mo',  true),
  ('business-manager',     'Business Manager',            'Business Manager',     'Business & Operations', 1499,  'price_business_manager',     '€14,99/mo',  true),
  ('personal-assistant',   'Personal Assistant',          'Personal Assistant',   'Business & Operations', 999,   'price_personal_assistant',   '€9,99/mo',  true),
  ('calendar-booking',     'Calendar Booking Agent',      'Calendar Booking',     'Business & Operations', 999,   'price_calendar_booking',     '€9,99/mo',  true),
  ('seo-agent',            'SEO Content Agent',           'SEO Content',          'Marketing & Sales',     1499,  'price_seo_agent',            '€14,99/mo',  true),
  ('lead-capture',         'Lead Capture Agent',          'Lead Capture',         'Marketing & Sales',     999,   'price_lead_capture',         '€9,99/mo',  true),
  ('support-agent',        'Support Agent',               'Support Agent',        'Customer Service',      1499,  'price_support_agent',        '€14,99/mo',  true),
  ('copywriter',           'Copywriter',                  'Copywriter',           'Design & Content',      1499,  'price_copywriter',           '€14,99/mo',  true),
  ('finance-manager',      'Finance Manager Agent',       'Finance Manager',      'E-commerce & Finance',  1499,  'price_finance_manager',      '€14,99/mo',  true),
  ('shopify-agent',        'Shopify Agent',               'Shopify Agent',        'E-commerce & Finance',  999,   'price_shopify_agent',        '€9,99/mo',  true)
on conflict (slug) do update set
  name           = excluded.name,
  short_name     = excluded.short_name,
  category       = excluded.category,
  price_cents    = excluded.price_cents,
  stripe_price_id = excluded.stripe_price_id,
  display_price  = excluded.display_price,
  active         = excluded.active;
