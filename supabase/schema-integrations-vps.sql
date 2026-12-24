-- -----------------------------------------------------------------------------
-- AgentCloud · Allarga il CHECK di tenant_integrations a `vps` (server SSH del
-- cliente) e a tutti i provider del catalogo (src/lib/integrations/catalog.ts).
-- Va dopo gli altri schema-integrations*.sql, che lo restringerebbero di nuovo.
-- Idempotente, non tocca le righe.
-- -----------------------------------------------------------------------------
alter table public.tenant_integrations
  drop constraint if exists tenant_integrations_provider_check;

alter table public.tenant_integrations
  add constraint tenant_integrations_provider_check
  check (provider in (
    'vps',
    'notion','slack','hubspot','google_sheets','github','clickup','asana',
    'google_drive','airtable','trello','shopify','woocommerce','mailchimp',
    'microsoft','microsoft_outlook','google_docs','google_forms',
    'google_analytics','google_business_profile','google_youtube','linkedin',
    'whatsapp_business','zoho_crm','discord','facebook_pages','meta_instagram',
    'telegram','prestashop','eventbrite','resend','brevo','mailerlite',
    'typeform','freshdesk','crisp','tidio'
  ));
