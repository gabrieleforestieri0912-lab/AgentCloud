-- Chiude le regole troppo larghe trovate nella revisione di sicurezza del
-- 23 dicembre 2026. Ogni utente ha un proprio accesso diretto al database: una
-- regola che gli lascia scrivere una riga gli lascia scrivere TUTTE le colonne.
-- Il server usa il service role, che non passa da queste regole. Idempotente.
begin;

-- Stato, scadenza e budget del piano: li scrivono solo i webhook di pagamento.
drop policy if exists "Users can update own user_agents config" on public.user_agents;
-- Consumi: una riga con token negativi azzererebbe il conteggio.
drop policy if exists "Users can insert own agent_runs" on public.agent_runs;
-- L'elenco degli agenti entra nelle istruzioni dell'assistente di tutti: in
-- produzione questa regola valeva per chiunque, non solo per il server.
drop policy if exists "Service role can manage agents_registry" on public.agents_registry;
create policy "Service role can manage agents_registry"
  on public.agents_registry for all
  to service_role
  using (true)
  with check (true);
-- Email e nomi di chi si è iscritto: non per gli altri utenti.
drop policy if exists "Only authenticated users can view waitlist" on public.waitlist;
drop policy if exists "Only authenticated users can view demo requests" on public.demo_requests;
-- Una skill scritta a mano come "official" comparirebbe nel catalogo di tutti.
drop policy if exists "Skills: account insert own skills" on public.skills;
drop policy if exists "Skills: account update own skills" on public.skills;

commit;
