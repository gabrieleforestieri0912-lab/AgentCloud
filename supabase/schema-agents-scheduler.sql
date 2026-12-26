-- =============================================================================
-- Fase 3 — Scheduler: pg_cron + pg_net invocano il worker ogni minuto (D2)
--
-- La produzione gira su Vercel, ma il canale di schedulazione è SUPABASE:
-- pg_cron scatta ogni minuto e pg_net chiama l'endpoint worker
-- (/api/agents/worker) che:
--   1. avanza gli agent_schedules dovuti e crea run + job (scanSchedules);
--   2. consuma la coda agent_jobs con SKIP LOCKED (Fase 2).
--
-- Invocare l'endpoint del Next server invece di fare lo scan in SQL serve a
-- NON duplicare la logica TS (validazione istruzioni, budget, creazione dei
-- run legali, ecc.): Postgres resta solo il cron, l'app resta il motore.
--
-- SEGRETO: lo genera questo file dentro il Vault (nessuno lo copia o lo legge)
-- e il worker lo verifica con `verify_worker_token`. Se nel Vault c'è già un
-- AGENTS_WORKER_CRON_SECRET, resta quello.
-- =============================================================================

-- Nota di idempotenza: la schedule si re-istanzia con unschedule se esiste,
-- così la schedulazione è aggiornabile eseguendo il file come gli altri
-- schema-*.sql (rieseguibile senza duplicati).

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'AGENTS_WORKER_CRON_SECRET') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'AGENTS_WORKER_CRON_SECRET');
  end if;
end;
$$;

-- Il server chiede "è il segreto del timer?" senza mai ricevere il segreto.
create or replace function public.verify_worker_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'AGENTS_WORKER_CRON_SECRET'
      and extensions.digest(decrypted_secret, 'sha256') = extensions.digest(p_token, 'sha256')
  );
$$;
revoke all on function public.verify_worker_token(text) from public, anon, authenticated;
grant execute on function public.verify_worker_token(text) to service_role;

-- 1. Rimuove l'istanza precedente (idempotenza).
do $$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    return;
  end if;
  -- Come identificatore: cercare lo schedule per jobname (estensione cron).
  -- `cron.unschedule` fa da adattatore: fallito → nessun problema (già assente).
  begin
    for v_jobid in select jobid from cron.job where jobname = 'agentcloud-agents-worker' loop
      perform cron.unschedule(v_jobid);
    end loop;
  exception when others then
    raise notice 'cron.unschedule non disponibile: %', sqlerrm;
  end;
end;
$$;

-- 2. Re-istanza del job ogni minuto.
do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    return;
  end if;
  if not exists (select 1 from pg_extension where extname = 'pg_net') then
    raise notice 'pg_net non abilitato: scheduler NON installato (abilitare pg_net e rieseguire)';
    return;
  end if;

  -- Il target host NON hard-coded nel file: si legge da setting locale —
  -- alter database current database set app.site_url = 'https://…'
  -- Vedasi sotto: il job legge current_setting('app.site_url', true);
  -- se assente, usa il default prod (www.agentcloud.agency).
  perform cron.schedule(
    'agentcloud-agents-worker',
    '* * * * *',
    $job$
    select net.http_post(
      url := coalesce(nullif(current_setting('app.site_url', true), ''), 'https://www.agentcloud.agency')
              || '/api/agents/worker?maxJobs=3&background=1',
      headers := jsonb_build_object(
        'Authorization',
        'Bearer ' || coalesce(
          (select decrypted_secret from vault.decrypted_secrets where name = 'AGENTS_WORKER_CRON_SECRET'),
          current_setting('app.cron_secret', true)
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 25_000
    );
    $job$
  );
end;
$$;

notify pgrst, 'reload schema';
