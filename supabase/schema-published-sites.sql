-- -----------------------------------------------------------------------------
-- AgentCloud · Siti pubblicati (published_sites)
-- -----------------------------------------------------------------------------
-- Una riga = un sito HTML creato nella pagina Crea e pubblicato gratis su
-- <slug>.<SITES_DOMAIN>. L'HTML vive qui (max 2 MB, come i file della tela).
--
-- Uso: solo da API server con service-role (/api/sites per pubblicare,
-- /api/sites/serve/[slug] per servire il sito). Le policy RLS coprono il caso
-- di client autenticato: ognuno vede e tocca solo i propri siti. Nessuna
-- lettura anonima: i siti si leggono solo attraverso il server.
-- -----------------------------------------------------------------------------

create table if not exists public.published_sites (
  slug text primary key
    check (slug ~ '^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$' and position('--' in slug) = 0),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '' check (length(title) <= 200),
  html text not null check (octet_length(html) <= 2097152),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_published_sites_user
  on public.published_sites(user_id);

alter table public.published_sites enable row level security;

drop policy if exists "owner reads own sites" on public.published_sites;
create policy "owner reads own sites"
  on public.published_sites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "owner writes own sites" on public.published_sites;
create policy "owner writes own sites"
  on public.published_sites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "owner updates own sites" on public.published_sites;
create policy "owner updates own sites"
  on public.published_sites for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "owner deletes own sites" on public.published_sites;
create policy "owner deletes own sites"
  on public.published_sites for delete
  to authenticated
  using (auth.uid() = user_id);
