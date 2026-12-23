-- Plugin Video: seed del catalogo ufficiale
--
-- Compagno di `supabase/seed-skills.sql`. Fonte di verità: `src/lib/skills/catalog.ts` (const VIDEO).
-- Serve solo per installare o disattivare le skill dalla pagina Competenze:
-- senza questo script la funzione video in chat funziona lo stesso. Idempotente.

INSERT INTO plugins (slug, name, tagline, description, category, icon, price_tier, version)
VALUES ('video', 'Video', 'Crea e monta video per i social, in chat', 'Suite video: Reel e TikTok, annunci di prodotto, sottotitoli animati e montaggio di clip. L''agente usa le foto, i video e la musica che carichi e consegna un MP4 pronto da pubblicare.', 'marketing', 'clapperboard', 'included', '1.0.0')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  icon = EXCLUDED.icon,
  price_tier = EXCLUDED.price_tier,
  version = EXCLUDED.version;

INSERT INTO skills (slug, name, description, version, locale, owner, risk_level, permissions) VALUES
  ('video-reel-tiktok', 'Reel e TikTok', 'Crea un video verticale breve per Instagram Reels, TikTok, storie o YouTube Shorts con titoli animati, foto e musica. Usare quando l''utente chiede un Reel, un TikTok, una storia o un video per i social.', '1.0.0', 'it', 'official', 'low', ARRAY['create:content']),
  ('video-product-ad', 'Video Prodotto o Annuncio', 'Crea un video pubblicitario di un prodotto, un servizio o un''offerta con foto, prezzo e invito all''azione. Usare per annunci, promozioni, lanci e schede prodotto.', '1.0.0', 'it', 'official', 'low', ARRAY['create:content']),
  ('video-captions', 'Sottotitoli Animati', 'Aggiunge sottotitoli animati parola per parola a un video parlato, dalla trascrizione automatica o da un testo. Usare quando l''utente chiede sottotitoli, trascrizione di un video o didascalie parlate.', '1.0.0', 'it', 'official', 'low', ARRAY['create:content']),
  ('video-clip-edit', 'Montaggio di Clip', 'Monta i video caricati: taglia pause e parti inutili, unisce clip, cambia formato e velocità, aggiunge musica, logo e titoli. Usare quando l''utente carica filmati e chiede di tagliare, accorciare, unire o mettere in verticale.', '1.0.0', 'it', 'official', 'low', ARRAY['create:content'])
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  version = EXCLUDED.version,
  risk_level = EXCLUDED.risk_level,
  permissions = EXCLUDED.permissions;

INSERT INTO plugin_skills (plugin_id, skill_id)
SELECT p.id, s.id FROM plugins p, skills s
WHERE p.slug = 'video' AND s.slug IN ('video-reel-tiktok', 'video-product-ad', 'video-captions', 'video-clip-edit')
ON CONFLICT (plugin_id, skill_id) DO NOTHING;

INSERT INTO plugin_agents (plugin_id, agent_slug, fit, rationale)
  SELECT p.id, 'social-media-agent', 'primary', 'Social Media crea Reel, storie e video per i canali' FROM plugins p WHERE p.slug = 'video'
UNION ALL
  SELECT p.id, 'seo-agent', 'secondary', 'SEO Content trasforma articoli e guide in video brevi' FROM plugins p WHERE p.slug = 'video'
ON CONFLICT (plugin_id, agent_slug) DO UPDATE SET
  fit = EXCLUDED.fit,
  rationale = EXCLUDED.rationale;
