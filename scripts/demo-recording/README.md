# Registrazione demo della landing

Video della demo "Come funziona" (`public/how-it-works/`), registrati sull'app vera con un Supabase finto e
i dati di un'attività inventata ("Studio Ferri", consulenza e formazione), in tema chiaro. Nessun account reale.

Servono Playwright con Chromium (o un altro Chromium in `CHROMIUM_PATH`) e ffmpeg.

1. Supabase finto (porta 54321): `node scripts/demo-recording/mock-supabase.cjs`
2. App collegata al finto: `scripts/demo-recording/dev.sh` (porta 3100)
3. Video, per lingua e passo: `node scripts/demo-recording/scenes.cjs it 1 2 3 4`
   (poi `en`). Escono in `out/step-N.<lingua>.mp4` con il poster `.webp`.
4. Copia i file in `public/how-it-works/`.

- `fixtures.cjs`: dati demo; `POST /__state` li cambia durante una scena.
- `chat-script.cjs`: risposta dell'agente, trasmessa come lo stream di `/api/agent/run`.
- I tempi delle scene sono fissi (`cap.at(secondi)`), uguali in ogni lingua: se li cambi, aggiorna le
  inquadrature in `CAMERA` (`src/components/HowItWorksSection.tsx`).
