-- =============================================================================
-- AgentCloud — Connettori OAuth (pilastro "Permessi")
-- =============================================================================
-- Tabella unificata per le connessioni OAuth per utente e per provider.
-- I token sono cifrati at rest (AES-256-GCM, envelope { data, iv, tag }) con
-- la chiave TOKEN_ENCRYPTION_KEY (o INTEGRATIONS_TOKEN_ENCRYPTION_KEY come
-- fallback). Il database non vede mai token in chiaro.
--
-- Apply AFTER schema.sql (touch_updated_at). RLS: ogni utente vede/modifica
-- solo le proprie righe; il service role gestisce callback/refresh/cron.
-- =============================================================================

create table if not exists public.connector_connections (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid,
  provider text not null,
  access_token jsonb not null,
  refresh_token jsonb,
  token_key_version int not null default 1,
  expires_at timestamptz,
  scopes text[] not null default '{}',
  status text not null default 'active'
    check (status in ('active', 'needs_reauth', 'revoked')),
  enabled_for_chat boolean not null default true,
  last_refreshed_at timestamptz,
  last_used_at timestamptz,
  last_error text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, provider)
);

create index if not exists idx_connector_connections_user
  on public.connector_connections(user_id);
create index if not exists idx_connector_connections_provider
  on public.connector_connections(provider);
create index if not exists idx_connector_connections_status
  on public.connector_connections(status);
create index if not exists idx_connector_connections_expires
  on public.connector_connections(expires_at);

alter table public.connector_connections enable row level security;

drop policy if exists "Users can view own connector connections" on public.connector_connections;
create policy "Users can view own connector connections"
  on public.connector_connections for select
  using (auth.uid() = user_id);

drop policy if exists "Users can update own connector connections" on public.connector_connections;
create policy "Users can update own connector connections"
  on public.connector_connections for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own connector connections" on public.connector_connections;
create policy "Users can delete own connector connections"
  on public.connector_connections for delete
  using (auth.uid() = user_id);

drop policy if exists "Service role can manage connector connections" on public.connector_connections;
create policy "Service role can manage connector connections"
  on public.connector_connections for all
  to service_role
  using (true)
  with check (true);

drop trigger if exists trg_connector_connections_updated_at on public.connector_connections;
create trigger trg_connector_connections_updated_at
  before update on public.connector_connections
  for each row execute function public.touch_updated_at();

-- Audit log: ogni azione eseguita tramite connettore. Nessun token/contenuto sensibile.
create table if not exists public.connector_audit_log (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid,
  provider text not null,
  action text not null,
  tool_name text,
  status text not null,
  ts timestamptz default now()
);

create index if not exists idx_connector_audit_log_user
  on public.connector_audit_log(user_id);
create index if not exists idx_connector_audit_log_provider
  on public.connector_audit_log(provider);
create index if not exists idx_connector_audit_log_ts
  on public.connector_audit_log(ts);

alter table public.connector_audit_log enable row level security;

drop policy if exists "Users can view own connector audit log" on public.connector_audit_log;
create policy "Users can view own connector audit log"
  on public.connector_audit_log for select
  using (auth.uid() = user_id);

drop policy if exists "Service role can manage connector audit log" on public.connector_audit_log;
create policy "Service role can manage connector audit log"
  on public.connector_audit_log for all
  to service_role
  using (true)
  with check (true);
