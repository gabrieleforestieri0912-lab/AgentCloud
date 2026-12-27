-- Plugin Prezzi e Obiettivi (creatore: Vertex Startup): seed del catalogo ufficiale
--
-- Compagno di `supabase/seed-skills.sql`. Fonte di verità: `src/lib/skills/catalog.ts` (const VERTEX_STARTUP).
-- Serve per installare o disattivare le due skill dalla pagina Competenze. Idempotente.

INSERT INTO plugins (slug, name, tagline, description, category, icon, price_tier, version)
VALUES ('pricing-goals', 'Prezzi e Obiettivi', 'Prezzi che convincono, obiettivi con una data', 'Due metodi in un pacchetto: piani e pagine prezzi persuasivi senza trucchi, e il metodo Napoleon Hill per trasformare un obiettivo in un piano con scadenze e revisioni.', 'productivity', 'target', 'included', '1.0.0')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  icon = EXCLUDED.icon,
  price_tier = EXCLUDED.price_tier,
  version = EXCLUDED.version;

INSERT INTO skills (slug, name, description, version, locale, owner, risk_level, permissions) VALUES
  ('persuasive-pricing', 'Prezzi Persuasivi', 'Progetta, rivede o riscrive piani, pagine prezzi, limiti del piano gratuito, prove e paywall in modo persuasivo e onesto. Usare quando l''utente chiede come strutturare i prezzi, cosa mettere nel piano gratuito o perché pochi passano a pagamento.', '1.0.0', 'it', 'official', 'low', ARRAY['create:content']),
  ('napoleon-hill', 'Metodo Napoleon Hill', 'Trasforma un obiettivo vago in un obiettivo scritto con cifra e data, un piano di azioni, revisioni giornaliere e settimanali. Usare quando l''utente vuole un obiettivo, rimanda sempre, deve decidere o ricominciare dopo un fallimento.', '1.0.0', 'it', 'official', 'low', ARRAY['read:context', 'create:content'])
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  version = EXCLUDED.version,
  risk_level = EXCLUDED.risk_level,
  permissions = EXCLUDED.permissions;

INSERT INTO plugin_skills (plugin_id, skill_id)
SELECT p.id, s.id FROM plugins p, skills s
WHERE p.slug = 'pricing-goals' AND s.slug IN ('persuasive-pricing', 'napoleon-hill')
ON CONFLICT (plugin_id, skill_id) DO NOTHING;

INSERT INTO plugin_agents (plugin_id, agent_slug, fit, rationale)
  SELECT p.id, 'business-manager', 'primary', 'Business Manager decide prezzi, piani e priorità dell''attività' FROM plugins p WHERE p.slug = 'pricing-goals'
UNION ALL
  SELECT p.id, 'personal-assistant', 'primary', 'Assistente Personale tiene obiettivi, attività e revisioni' FROM plugins p WHERE p.slug = 'pricing-goals'
UNION ALL
  SELECT p.id, 'copywriter', 'secondary', 'Copywriter scrive i testi di piani, paywall e offerte' FROM plugins p WHERE p.slug = 'pricing-goals'
UNION ALL
  SELECT p.id, 'finance-manager', 'secondary', 'Finance Manager controlla conti, margini e risparmio annuale' FROM plugins p WHERE p.slug = 'pricing-goals'
ON CONFLICT (plugin_id, agent_slug) DO UPDATE SET
  fit = EXCLUDED.fit,
  rationale = EXCLUDED.rationale;
