-- Changelog notification state per user (badge & release popup).
alter table public.profiles
  add column if not exists last_seen_changelog_id text,
  add column if not exists last_popup_seen_id text;
