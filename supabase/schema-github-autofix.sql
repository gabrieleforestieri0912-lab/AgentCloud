-- Auto-correzione delle pull request anche ad AgentCloud chiuso
-- (src/lib/agents/background/autofix-watch.ts).
--
-- Una riga per pull request con l'auto-correzione accesa. La pagina aperta
-- aggiorna `seen_at` ogni minuto e corregge in chat; quando smette, il worker
-- continua da `runs`, `sha` e `comment_at`. Nessun contenuto della PR è salvato.
-- Accesso solo dal server (service role): RLS attiva e nessuna policy utente.

create table if not exists public.github_autofix (
  tenant_id text not null,
  owner text not null,
  repo text not null,
  number integer not null,
  branch text not null default '',
  runs integer not null default 0,
  sha text,
  comment_at bigint not null default 0,
  seen_at timestamptz not null default now(),
  last_checked_at timestamptz,
  last_run_id uuid,
  created_at timestamptz not null default now(),
  primary key (tenant_id, owner, repo, number)
);

create index if not exists idx_github_autofix_due on public.github_autofix(last_checked_at);
create index if not exists idx_github_autofix_run on public.github_autofix(last_run_id);

alter table public.github_autofix enable row level security;
revoke all on public.github_autofix from anon, authenticated;
grant select, insert, update, delete on public.github_autofix to service_role;

notify pgrst, 'reload schema';
