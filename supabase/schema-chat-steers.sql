-- Messaggi scritti mentre l'agente risponde e da unire alla risposta in corso
-- (src/lib/chat/steering.ts).
--
-- Righe di passaggio: la run le cancella mentre le legge, quelle rimaste si
-- eliminano dopo un'ora. Le chat Ghost non passano mai da qui.
-- Accesso solo dal server (service role): RLS attiva e nessuna policy utente.

create table if not exists public.chat_steers (
  run_id uuid not null,
  message_id text not null,
  user_id text not null,
  text text not null,
  created_at timestamptz not null default now(),
  primary key (run_id, message_id)
);

create index if not exists idx_chat_steers_created_at on public.chat_steers(created_at);

alter table public.chat_steers enable row level security;
revoke all on public.chat_steers from anon, authenticated;
grant select, insert, delete on public.chat_steers to service_role;

notify pgrst, 'reload schema';
