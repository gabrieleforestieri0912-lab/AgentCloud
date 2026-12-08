-- Recupero carrelli abbandonati (Assistente Marketing).
--
-- Una riga per ogni email di recupero inviata, dopo l'approvazione del
-- merchant, a un checkout abbandonato. Serve a tre cose:
--   1. non scrivere mai due volte per lo stesso checkout (vincolo unique);
--   2. il contatore "Carrelli recuperati" della dashboard: `recovered_at`
--      viene riempito quando il cliente paga con il codice inviato (o, senza
--      sconto, ordina dopo l'email);
--   3. i webhook GDPR di Shopify: `customers/redact` cancella le righe del
--      cliente, `shop/redact` quelle del negozio (src/lib/shopify/compliance.ts).
--
-- Scritta solo lato server con il service role; il titolare del workspace può
-- leggere le proprie righe.

create table if not exists public.cart_recoveries (
  id uuid default gen_random_uuid() primary key,
  tenant_id text not null,
  shop_domain text not null,
  checkout_id text not null,
  customer_email text not null,
  discount_code text,
  discount_percent numeric,
  cart_total numeric,
  currency text,
  sent_at timestamptz not null default now(),
  checked_at timestamptz,
  recovered_at timestamptz,
  order_name text,
  order_total numeric,
  unique (tenant_id, shop_domain, checkout_id)
);

create index if not exists idx_cart_recoveries_tenant_sent
  on public.cart_recoveries(tenant_id, sent_at desc);

create index if not exists idx_cart_recoveries_shop_email
  on public.cart_recoveries(shop_domain, customer_email);

alter table public.cart_recoveries enable row level security;

drop policy if exists "cart_recoveries_owner_select" on public.cart_recoveries;
create policy "cart_recoveries_owner_select" on public.cart_recoveries
  for select to authenticated
  using (auth.uid()::text = tenant_id);

drop policy if exists "cart_recoveries_service_all" on public.cart_recoveries;
create policy "cart_recoveries_service_all" on public.cart_recoveries
  for all to service_role
  using (true) with check (true);

notify pgrst, 'reload schema';
