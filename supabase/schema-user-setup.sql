alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists onboarding_skipped boolean,
  add column if not exists onboarding_step integer not null default 0,
  add column if not exists onboarding_decided boolean not null default false,
  add column if not exists onboarding jsonb not null default '{}'::jsonb;

update public.profiles set onboarding_decided = true where onboarding_decided = false;
