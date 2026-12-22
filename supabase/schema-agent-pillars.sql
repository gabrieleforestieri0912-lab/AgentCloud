-- =============================================================================
-- AgentCloud — Pilastri RAG / OAuth / Tracing: schema persistente
-- =============================================================================
-- Tabelle:
--   oauth_connections  — token OAuth cifrati in applicazione (AES-256-GCM),
--                        una riga per (tenant, agent, provider)
--   documents          — documento sorgente per tenant+agente
--   document_chunks    — chunk + embedding (jsonb) per ricerca semantica
--   agent_traces       — trace con spans già scrub-bati lato applicazione
--
-- Sicurezza:
--   * i token NON sono mai in chiaro: le colonne access_token/refresh_token
--     contengono l'envelope jsonb { data, iv, tag } prodotto da
--     src/lib/core/token-vault.ts;
--   * RLS attiva ovunque. L'utente può leggere solo le proprie righe; le
--     scritture passano dal service role (callback OAuth, ingest documenti),
--     che bypassa RLS dopo aver autenticato la richiesta.
--
-- Applicare dopo schema.sql (usa public.touch_updated_at).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- OAuth connections
-- ---------------------------------------------------------------------------
create table if not exists public.oauth_connections (
  id uuid default gen_random_uuid() primary key,
  tenant_id uuid not null references auth.users(id) on delete cascade,
  agent_id text not null,
  provider text not null,
  access_token jsonb not null,
  refresh_token jsonb,
  scopes text[] not null default '{}',
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, agent_id, provider)
);

create index if not exists idx_oauth_connections_tenant
  on public.oauth_connections(tenant_id, agent_id);

alter table public.oauth_connections enable row level security;

drop policy if exists "Users can view own oauth connections" on public.oauth_connections;
create policy "Users can view own oauth connections"
  on public.oauth_connections for select
  using (auth.uid() = tenant_id);

-- Nessuna policy INSERT/UPDATE: scrive solo il service role (callback/refresh).
drop policy if exists "Service role manages oauth connections" on public.oauth_connections;
create policy "Service role manages oauth connections"
  on public.oauth_connections for all
  to service_role
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Documents
-- ---------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid default gen_random_uuid() primary key,
  tenant_id uuid not null references auth.users(id) on delete cascade,
  agent_id text not null,
  doc_id text not null,
  source text not null default 'upload',
  page integer,
  content text not null,
  content_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, agent_id, doc_id)
);

create index if not exists idx_documents_tenant_agent
  on public.documents(tenant_id, agent_id);

alter table public.documents enable row level security;

drop policy if exists "Users can view own documents" on public.documents;
create policy "Users can view own documents"
  on public.documents for select
  using (auth.uid() = tenant_id);

drop policy if exists "Users can delete own documents" on public.documents;
create policy "Users can delete own documents"
  on public.documents for delete
  using (auth.uid() = tenant_id);

drop policy if exists "Service role manages documents" on public.documents;
create policy "Service role manages documents"
  on public.documents for all
  to service_role
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Document chunks (embedding come jsonb: nessuna dipendenza da pgvector)
-- ---------------------------------------------------------------------------
create table if not exists public.document_chunks (
  id uuid default gen_random_uuid() primary key,
  tenant_id uuid not null references auth.users(id) on delete cascade,
  agent_id text not null,
  doc_id text not null,
  source text not null default 'upload',
  page integer,
  chunk_index integer not null,
  content text not null,
  embedding jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (tenant_id, agent_id, doc_id, chunk_index)
);

create index if not exists idx_document_chunks_tenant_agent
  on public.document_chunks(tenant_id, agent_id);

alter table public.document_chunks enable row level security;

drop policy if exists "Users can view own document chunks" on public.document_chunks;
create policy "Users can view own document chunks"
  on public.document_chunks for select
  using (auth.uid() = tenant_id);

drop policy if exists "Service role manages document chunks" on public.document_chunks;
create policy "Service role manages document chunks"
  on public.document_chunks for all
  to service_role
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Agent traces (spans già scrub-bati: niente PII/segreti)
-- ---------------------------------------------------------------------------
create table if not exists public.agent_traces (
  trace_id text primary key,
  tenant_id uuid not null references auth.users(id) on delete cascade,
  agent_id text not null,
  started_at timestamptz not null,
  spans jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_agent_traces_tenant_started
  on public.agent_traces(tenant_id, started_at desc);

alter table public.agent_traces enable row level security;

drop policy if exists "Users can view own agent traces" on public.agent_traces;
create policy "Users can view own agent traces"
  on public.agent_traces for select
  using (auth.uid() = tenant_id);

drop policy if exists "Service role manages agent traces" on public.agent_traces;
create policy "Service role manages agent traces"
  on public.agent_traces for all
  to service_role
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------
drop trigger if exists trg_oauth_connections_updated_at on public.oauth_connections;
create trigger trg_oauth_connections_updated_at
  before update on public.oauth_connections
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Retention opzionale lato DB (l'app fa comunque cleanup best-effort).
-- ---------------------------------------------------------------------------
create or replace function public.cleanup_agent_traces(p_retention_days integer default 30)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  removed integer;
begin
  delete from public.agent_traces
  where created_at < now() - make_interval(days => greatest(p_retention_days, 1));
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.cleanup_agent_traces(integer) from public;
revoke all on function public.cleanup_agent_traces(integer) from anon;
revoke all on function public.cleanup_agent_traces(integer) from authenticated;
