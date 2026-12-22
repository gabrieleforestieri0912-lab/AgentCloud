-- -----------------------------------------------------------------------------
-- AgentCloud · Richieste di demo (demo_requests)
-- -----------------------------------------------------------------------------
-- La tabella esiste già nel database ma non era descritta in nessun file di
-- questa cartella: questo file la documenta, ricavato dalle colonne reali
-- (revisione del 22 dicembre 2026). Il codice dell'applicazione oggi non la
-- usa. Default e policy del database non sono leggibili dall'esterno: quelli
-- qui sotto sono la scelta prudente (RLS attiva, nessun accesso dal client) e
-- valgono solo se la tabella viene creata da zero.
-- -----------------------------------------------------------------------------

create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text,
  surname text,
  email text,
  created_at timestamptz default now(),
  notified boolean default false
);

alter table public.demo_requests enable row level security;
