-- Target degli agenti per le skill personali.
-- Additivo e idempotente: le skill esistenti conservano il comportamento
-- precedente (sono disponibili solo quando installate esplicitamente).
--
-- Applicare dopo schema-skills-separation.sql:
--   psql "$DATABASE_URL" -f supabase/schema-skills-agent-target.sql

alter table skills add column if not exists agent_target text;
alter table skills add column if not exists agent_slug text;

update skills
set agent_target = 'installed'
where agent_target is null;

alter table skills alter column agent_target set default 'installed';
alter table skills alter column agent_target set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_agent_target_check'
  ) then
    alter table skills
      add constraint skills_agent_target_check
      check (agent_target in ('installed', 'all', 'agent'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'skills'::regclass and conname = 'skills_agent_target_slug_check'
  ) then
    alter table skills
      add constraint skills_agent_target_slug_check
      check (
        (agent_target = 'agent' and agent_slug is not null)
        or (agent_target <> 'agent' and agent_slug is null)
      );
  end if;
end $$;

create index if not exists skills_account_agent_target_idx
  on skills (account_id, agent_target, agent_slug)
  where owner = 'user';

comment on column skills.agent_target is
  'installed = richiede installazione esplicita; all = tutti gli agenti dell''account; agent = solo agent_slug.';
