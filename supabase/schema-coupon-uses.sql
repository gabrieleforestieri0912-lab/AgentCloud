-- Contatore usi dei coupon, condiviso tra tutte le istanze del server.
--
-- Perché esiste: prima il conteggio viveva in memoria per singolo processo;
-- su Cloudflare Workers ogni isolate aveva il suo contatore e il limite di usi
-- non valeva davvero. Qui il consumo è un UPDATE atomico su una sola riga.

create table if not exists public.coupon_uses (
  code text primary key,
  max_uses integer not null check (max_uses >= 0),
  used integer not null default 0 check (used >= 0),
  updated_at timestamptz not null default now()
);

alter table public.coupon_uses enable row level security;

-- Nessuna policy per anon/authenticated: legge e scrive solo il server.
drop policy if exists "Service role can manage coupon_uses" on public.coupon_uses;
create policy "Service role can manage coupon_uses"
  on public.coupon_uses for all
  to service_role
  using (true)
  with check (true);

-- Consuma un uso se disponibile. Restituisce gli usi rimasti dopo il consumo,
-- oppure -1 se il coupon è esaurito. La riga viene creata al primo uso con
-- `p_max_uses` (così il limite resta definito nel codice applicativo).
create or replace function public.consume_coupon(p_code text, p_max_uses integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_remaining integer;
begin
  insert into public.coupon_uses (code, max_uses)
  values (p_code, p_max_uses)
  on conflict (code) do nothing;

  update public.coupon_uses
     set used = used + 1,
         updated_at = now()
   where code = p_code
     and used < max_uses
  returning max_uses - used into v_remaining;

  return coalesce(v_remaining, -1);
end;
$$;

-- Restituisce un uso (checkout fallito dopo il consumo).
create or replace function public.release_coupon(p_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.coupon_uses
     set used = greatest(used - 1, 0),
         updated_at = now()
   where code = p_code;
$$;

revoke all on function public.consume_coupon(text, integer) from public, anon, authenticated;
revoke all on function public.release_coupon(text) from public, anon, authenticated;
grant execute on function public.consume_coupon(text, integer) to service_role;
grant execute on function public.release_coupon(text) to service_role;
