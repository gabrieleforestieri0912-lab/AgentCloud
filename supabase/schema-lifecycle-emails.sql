-- Migration: email di benvenuto e promemoria "collega lo store" (src/lib/lifecycle-emails.ts).
-- Una colonna per email: l'invio la porta da null a ora prima di spedire, così
-- non parte mai due volte. Gli account già esistenti vengono segnati come
-- "già inviato": il rilascio non scrive a chi si è registrato in passato.
alter table public.profiles
  add column if not exists welcome_email_sent_at timestamptz,
  add column if not exists store_reminder_sent_at timestamptz;

update public.profiles
set welcome_email_sent_at = coalesce(welcome_email_sent_at, now()),
    store_reminder_sent_at = coalesce(store_reminder_sent_at, now())
where created_at < now() - interval '1 day';
