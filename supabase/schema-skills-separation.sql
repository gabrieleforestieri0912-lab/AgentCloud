-- Separazione Agents / Skills / Plugins-connectors — Fase 1
-- Fondamenta del modello Skill: scope esplicito, corpo persistito, stato.
--
-- Additivo e idempotente: non elimina colonne, non elimina dati e non tocca
-- le policy RLS esistenti. L'unica riscrittura è il backfill di `scope`,
-- ricavato da `owner` (la vecchia rappresentazione dello scope).
--
-- Perché il corpo sta in `skills` e non in una tabella separata: una Skill è
-- una riga sola (metadati + SKILL.md). Duplicarla in `skill_bodies` creerebbe
-- due fonti di verità e due RLS da tenere allineate. `body_md = NULL` significa
-- "usa il corpo del catalogo statico": è il fallback che tiene in piedi il sito
-- quando il DB non è ancora migrato.
--
-- Applicare con:
--   psql "$DATABASE_URL" -f supabase/schema-skills-separation.sql
--
-- Verifica dopo l'applicazione:
--   select scope, count(*) from skills group by scope;
--   select count(*) from skills where body_md is not null;

-- --- colonne -------------------------------------------------------------

alter table skills add column if not exists scope text;
alter table skills add column if not exists body_md text;
alter table skills add column if not exists content_hash text;
alter table skills add column if not exists status text;
alter table skills add column if not exists created_by uuid references auth.users(id) on delete set null;
alter table skills add column if not exists published_at timestamptz;

-- --- backfill ------------------------------------------------------------

-- `owner` è il vecchio nome dello scope: user resta privata, tutto il resto
-- (official, community) è catalogo pubblico.
update skills
set scope = case when owner = 'user' then 'user' else 'official' end
where scope is null;

alter table skills alter column scope set default 'official';
alter table skills alter column scope set not null;

alter table skills alter column status set default 'published';
update skills set status = 'published' where status is null;
alter table skills alter column status set not null;

-- Le skill già pubblicate hanno una data di pubblicazione: usiamo la miglior
-- approssimazione disponibile invece di inventare `now()` per tutte.
update skills
set published_at = coalesce(published_at, updated_at, created_at, now())
where status = 'published' and published_at is null;

-- --- vincoli -------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_scope_check'
  ) then
    alter table skills
      add constraint skills_scope_check
      check (scope in ('official', 'tenant', 'user'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_status_check'
  ) then
    alter table skills
      add constraint skills_status_check
      check (status in ('draft', 'published', 'archived'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_body_md_size_check'
  ) then
    -- Stesso limite di `LIMITS.maxSkillMdBytes` (src/lib/skills/validate.ts):
    -- il DB non deve accettare un corpo che il validatore rifiuta.
    alter table skills
      add constraint skills_body_md_size_check
      check (body_md is null or octet_length(body_md) <= 262144);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_content_hash_check'
  ) then
    alter table skills
      add constraint skills_content_hash_check
      check (content_hash is null or content_hash ~ '^[0-9a-f]{64}$');
  end if;
end $$;

-- --- indici --------------------------------------------------------------

-- Ricerca per scope (catalogo pubblico vs skill private) e per slug.
create index if not exists skills_scope_slug_idx on skills (scope, slug);
-- Elenco delle skill di un account, separate per scope.
create index if not exists skills_account_scope_idx on skills (account_id, scope);

-- --- documentazione nel DB ----------------------------------------------

comment on column skills.scope is
  'official = catalogo AgentCloud; tenant = condivisa nel tenant; user = privata dell''account.';
comment on column skills.body_md is
  'Corpo della SKILL.md senza frontmatter. NULL = usa il catalogo statico come fallback.';
comment on column skills.content_hash is
  'SHA-256 esadecimale del body_md, per invalidare cache e rilevare modifiche.';
comment on column skills.status is
  'draft = non attiva; published = usabile dagli agenti; archived = storica, non cancellata.';
comment on column skills.created_by is
  'Account che ha creato la skill; NULL per le skill ufficiali.';
comment on column skills.published_at is
  'Quando la skill è diventata pubblica. NULL per le bozze.';
