-- -----------------------------------------------------------------------------
-- AgentCloud · Messaggi del modulo Contatti (contact_messages)
-- -----------------------------------------------------------------------------
-- Una riga = un messaggio inviato da /contact. È la copia nel database: lo
-- stesso messaggio parte anche via email al supporto (/api/contact).
--
-- Chiunque può inviarne uno, anche senza account; nessuno li legge dal client
-- (nessuna policy di select: si leggono dalla dashboard di Supabase).
-- -----------------------------------------------------------------------------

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
