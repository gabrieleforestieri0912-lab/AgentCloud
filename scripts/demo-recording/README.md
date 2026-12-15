# Registrazione demo della landing

Video di "Come funziona" (`public/how-it-works/`) e foto delle funzionalità
(`public/feature-shots/`), registrati sull'app vera con un Supabase finto e
i dati di un negozio inventato ("Atelier Lume"). Nessun account reale.

Servono Playwright con Chromium e ffmpeg.

1. Supabase finto (porta 54321): `node scripts/demo-recording/mock-supabase.cjs`
2. App collegata al finto: `scripts/demo-recording/dev.sh` (porta 3100)
3. Video, per lingua e passo: `node scripts/demo-recording/scenes.cjs it 1 2 3 4`
   (poi `en`). Escono in `out/step-N.<lingua>.mp4` con il poster `.webp`.
4. Foto: `node scripts/demo-recording/stills.cjs it` (poi `en`), in `out/features/`.
5. Copia i file in `public/how-it-works/` e `public/feature-shots/`. Se cambiano
   le dimensioni di una foto, aggiorna `SHOTS` in `src/components/FeaturesSection.tsx`.

- `fixtures.cjs`: dati demo; `POST /__state` li cambia durante una scena.
- `chat-script.cjs`: risposta dell'agente, trasmessa come lo stream di `/api/agent/run`.
