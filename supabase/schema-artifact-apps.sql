-- -----------------------------------------------------------------------------
-- AgentCloud · Artefatti installati come app desktop (artifact_apps)
-- -----------------------------------------------------------------------------
-- Una riga = un artefatto della chat installabile nel client Electron. Il
-- documento HTML vive qui (max 2 MB, come i file della chat) perché il client
-- lo scarica e ne controlla la versione a ogni apertura.
--
-- `source_key` è "<id conversazione>:<slug del file>": lo stesso artefatto
-- aggiorna sempre la stessa app. `version` la incrementa il trigger, solo se
-- titolo o contenuto cambiano davvero. `permissions_tier` lo ricava il server
-- dal contenuto (meta tag `agentcloud-permissions`).
--
-- Uso: API /api/apps con la sessione dell'utente. Ognuno vede e tocca solo le
-- proprie app. Idempotente: si può rieseguire.
-- -----------------------------------------------------------------------------

create table if not exists public.artifact_apps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_key text not null check (length(source_key) between 1 and 200),
  title text not null check (length(title) between 1 and 80),
  content text not null check (octet_length(content) <= 2097152),
  permissions_tier text not null default 'default' check (permissions_tier in ('default', 'app', 'full')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, source_key)
);

create or replace function public.bump_artifact_app_version()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version;
  if new.content is distinct from old.content
     or new.title is distinct from old.title
     or new.permissions_tier is distinct from old.permissions_tier then
    new.version := old.version + 1;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists artifact_apps_version on public.artifact_apps;
create trigger artifact_apps_version
  before update on public.artifact_apps
  for each row execute function public.bump_artifact_app_version();

alter table public.artifact_apps enable row level security;

revoke all on public.artifact_apps from anon;
grant select, insert, update, delete on public.artifact_apps to authenticated, service_role;

drop policy if exists "owner manages own artifact apps" on public.artifact_apps;
create policy "owner manages own artifact apps"
  on public.artifact_apps for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
