-- =============================================================================
-- AgentCloud — Recupero: tabelle e colonne che il codice usa e che nel
-- database non ci sono (revisione del 22 dicembre 2026)
-- =============================================================================
-- Il confronto fra il codice, i file di questa cartella e il database reale ha
-- trovato 14 tabelle e 7 colonne usate dall'applicazione ma mai create. Questo
-- file le crea tutte in un colpo solo.
--
-- Come si applica: incollarlo nel SQL Editor di Supabase ed eseguirlo. È
-- idempotente (si può rieseguire) e gira in una transazione: se un'istruzione
-- fallisce non resta applicato nulla.
--
-- Cosa NON fa: non tocca né cancella dati esistenti; aggiunge soltanto.
--
-- Permessi: RLS attiva su ogni tabella. Le policy "Service role ..." sono
-- limitate `to service_role`: senza quel limite una policy `using (true)`
-- vale per tutti i ruoli, visitatori anonimi compresi.
--
-- Origine delle definizioni (questo file le riunisce, non le sostituisce):
--   schema-agents-fase4.sql, schema-skills-agent-target.sql,
--   schema-changelog-status.sql, schema-site-visits.sql,
--   schema-agent-pillars.sql, schema-connector-connections.sql,
--   schema-connector-locks.sql, schema-usage-events.sql, schema.sql (reports),
--   schema-contact-messages.sql, e due file di supabase/migrations/ che git
--   ignora (notifiche e file della chat): qui sono finalmente versionati.
-- =============================================================================

begin;

-- Usata dai trigger `updated_at` qui sotto. Stessa definizione di schema.sql.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- =============================================================================
-- PARTE 1 — Colonne mancanti su tabelle che esistono
-- =============================================================================

-- 1.1 Approvazioni degli agenti in background: senza `consumed` un'azione
--     approvata non viene mai eseguita e la richiesta si ripresenta.
alter table if exists public.agent_approvals
  add column if not exists consumed boolean not null default false;

-- 1.2 Notifiche: senza queste colonne nessuna notifica viene scritta e la
--     campanella resta vuota.
alter table if exists public.agent_notifications
  add column if not exists dedupe_key text,
  add column if not exists count integer not null default 1;

create index if not exists idx_agent_notifications_dedupe
  on public.agent_notifications(user_id, dedupe_key)
  where dedupe_key is not null and read = false;

-- 1.3 Stato del changelog per utente (badge e popup di rilascio).
alter table if exists public.profiles
  add column if not exists last_seen_changelog_id text,
  add column if not exists last_popup_seen_id text;

-- 1.4 Competenze personali: a quali agenti si applicano. Senza queste colonne
--     creare o caricare una competenza fallisce sempre.
alter table public.skills add column if not exists agent_target text;
alter table public.skills add column if not exists agent_slug text;

update public.skills
set agent_target = 'installed'
where agent_target is null;

alter table public.skills alter column agent_target set default 'installed';
alter table public.skills alter column agent_target set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.skills'::regclass and conname = 'skills_agent_target_check'
  ) then
    alter table public.skills
      add constraint skills_agent_target_check
      check (agent_target in ('installed', 'all', 'agent'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.skills'::regclass and conname = 'skills_agent_target_slug_check'
  ) then
    alter table public.skills
      add constraint skills_agent_target_slug_check
      check (
        (agent_target = 'agent' and agent_slug is not null)
        or (agent_target <> 'agent' and agent_slug is null)
      );
  end if;
end $$;

create index if not exists skills_account_agent_target_idx
  on public.skills (account_id, agent_target, agent_slug)
  where owner = 'user';

comment on column public.skills.agent_target is
  'installed = richiede installazione esplicita; all = tutti gli agenti dell''account; agent = solo agent_slug.';


-- =============================================================================
-- PARTE 2 — Tabelle mancanti usate da funzioni visibili agli utenti
-- =============================================================================

-- 2.1 Preferenze delle notifiche: una riga per (utente, categoria); assente =
--     abilitata. Senza la tabella l'interruttore sembra salvato e si azzera.
create table if not exists public.notification_preferences (
  user_id text not null,
  category text not null,
  channel text not null default 'in_app',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, category, channel)
);

alter table public.notification_preferences enable row level security;

drop policy if exists "Users manage own notification_preferences" on public.notification_preferences;
create policy "Users manage own notification_preferences"
  on public.notification_preferences for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "Service role can manage notification_preferences" on public.notification_preferences;
create policy "Service role can manage notification_preferences"
  on public.notification_preferences for all
  to service_role
  using (true)
  with check (true);

-- 2.2 Visite dei siti pubblicati. Senza cookie e senza IP: `visitor` è un hash
--     che cambia ogni giorno. Scrive solo il server.
create table if not exists public.site_visits (
  id bigint generated always as identity primary key,
  slug text not null references public.published_sites(slug) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  path text not null default '/' check (length(path) <= 200),
  source text check (length(source) <= 100),
  country text check (country ~ '^[A-Z]{2}$'),
  city text check (length(city) <= 80),
  lat real,
  lon real,
  device text not null default 'desktop' check (device in ('mobile', 'desktop', 'tablet')),
  visitor text not null check (length(visitor) <= 64)
);

create index if not exists idx_site_visits_user_at
  on public.site_visits(user_id, at desc);

alter table public.site_visits enable row level security;

drop policy if exists "owner reads own site visits" on public.site_visits;
create policy "owner reads own site visits"
  on public.site_visits for select
  to authenticated
  using (auth.uid() = user_id);

-- 2.3 File generati dalla chat e loro versioni (pannello "File generati").
create table if not exists public.chat_files (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid,
  message_id text,
  account_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  type text not null default 'text',
  language text,
  title text,
  size_bytes integer not null default 0,
  current_version integer not null default 1,
  agent_slug text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id, conversation_id, slug)
);

create table if not exists public.chat_file_versions (
  id uuid primary key default gen_random_uuid(),
  file_id uuid not null references public.chat_files(id) on delete cascade,
  version integer not null,
  content text not null,
  created_by text not null default 'ai', -- ai | user
  created_at timestamptz not null default now(),
  unique (file_id, version)
);

create index if not exists chat_files_account_idx on public.chat_files(account_id, created_at desc);
create index if not exists chat_files_conversation_idx on public.chat_files(account_id, conversation_id);
create index if not exists chat_file_versions_file_idx on public.chat_file_versions(file_id, version desc);

alter table public.chat_files enable row level security;
alter table public.chat_file_versions enable row level security;

drop policy if exists chat_files_own on public.chat_files;
create policy chat_files_own on public.chat_files
  for all using (auth.uid() = account_id) with check (auth.uid() = account_id);

-- Le versioni non hanno account_id: passano dal file padre, che è già protetto.
drop policy if exists chat_file_versions_own on public.chat_file_versions;
create policy chat_file_versions_own on public.chat_file_versions
  for all using (
    exists (
      select 1 from public.chat_files f
      where f.id = chat_file_versions.file_id and f.account_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.chat_files f
      where f.id = chat_file_versions.file_id and f.account_id = auth.uid()
    )
  );

drop trigger if exists chat_files_touch on public.chat_files;
create trigger chat_files_touch
  before update on public.chat_files
  for each row execute function public.touch_updated_at();

-- 2.4 Messaggi del modulo Contatti (copia nel database, oltre all'email).
--     Chiunque può inviarne uno; nessuno li legge dal client.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) <= 300),
  email text not null check (length(email) <= 320),
  subject text not null check (length(subject) <= 500),
  message text not null check (length(message) <= 20000),
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created
  on public.contact_messages(created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

-- 2.5 Documenti degli agenti e loro frammenti (ricerca nei documenti caricati).
--     L'embedding è jsonb: nessuna dipendenza da pgvector.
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

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.touch_updated_at();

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


-- =============================================================================
-- PARTE 3 — Tabelle mancanti di funzioni oggi non raggiungibili dall'interfaccia
-- =============================================================================
-- Il codice le interroga (un cron ogni notte, alcune route), ma nessuna pagina
-- le usa ancora. Crearle vuote toglie gli errori dai log e le lascia pronte.

-- 3.1 Connettori OAuth unificati. I token sono cifrati dall'applicazione
--     (AES-256-GCM): il database non vede mai token in chiaro.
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

-- 3.2 Token OAuth per agente (cifrati dall'applicazione).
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

drop policy if exists "Service role manages oauth connections" on public.oauth_connections;
create policy "Service role manages oauth connections"
  on public.oauth_connections for all
  to service_role
  using (true) with check (true);

drop trigger if exists trg_oauth_connections_updated_at on public.oauth_connections;
create trigger trg_oauth_connections_updated_at
  before update on public.oauth_connections
  for each row execute function public.touch_updated_at();

-- 3.3 Tracce diagnostiche delle run (già ripulite da dati personali e segreti).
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

-- 3.4 Eventi di consumo in crediti. Scrive solo il server.
--     La funzione `credits_used` di schema-usage-events.sql NON viene creata:
--     nessuno la chiama, ed essendo `security definer` senza limiti di ruolo
--     direbbe a chiunque il consumo di qualunque utente.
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

-- 3.5 Report periodici. In schema.sql `store_id` punta a `public.stores`, che
--     in questo database non esiste: qui resta un uuid senza vincolo.
create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  agent_slug text not null,
  store_id uuid,
  report_type text not null check (report_type in ('daily', 'weekly')),
  period_start timestamptz not null,
  period_end timestamptz not null,
  content text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_reports_user on public.reports(user_id);
create index if not exists idx_reports_agent on public.reports(agent_slug);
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

commit;

-- Fa rileggere lo schema all'API: senza, le tabelle nuove restano "non trovate"
-- finché la cache non scade.
notify pgrst, 'reload schema';
