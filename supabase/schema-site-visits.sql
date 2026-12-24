-- -----------------------------------------------------------------------------
-- AgentCloud · Visite dei siti pubblicati (site_visits)
-- -----------------------------------------------------------------------------
-- Una riga = una pagina di un sito pubblicato (published_sites) servita a un
-- browser. Scritta da /api/sites/serve/[slug] con service-role, letta da
-- /api/sites/analytics per il proprietario del sito.
--
-- Senza cookie e senza IP: `visitor` è un hash che cambia ogni giorno
-- (IP + user agent + sito + data + sale), vedi src/lib/site-visits.ts.
-- Paese, città e coordinate sono quelli approssimati dell'hosting.
-- Dipende da schema-published-sites.sql (va eseguito prima).
-- -----------------------------------------------------------------------------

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

-- Il proprietario legge le visite dei propri siti; nessuno scrive dal client.
drop policy if exists "owner reads own site visits" on public.site_visits;
create policy "owner reads own site visits"
  on public.site_visits for select
  to authenticated
  using (auth.uid() = user_id);
