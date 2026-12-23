# Video in chat: montaggio e grafica animata

Approvato dall'utente il 23 dicembre 2026.

## Perché

Gli agenti di marketing e social oggi scrivono copioni ma non consegnano il video.
L'utente vuole chiedere in chat "fammi un Reel" o "taglia le pause e metti i
sottotitoli" e ricevere un video pronto, come Claude Code fa con il codice.

## Cosa fa

- **Caricamento:** dal "+" anche video e audio, fino a 200 MB l'uno. Le foto allegate si possono usare nel video.
- **Operazioni:** tagliare, unire, cambiare formato (9:16, 1:1, 4:5, 16:9), velocità, testi, sottotitoli, logo, transizioni, musica caricata dall'utente, volume.
- **Risultato:** il video si guarda e si scarica in chat. Si corregge scrivendo; ogni versione resta.
- **Artefatto:** il video è un artefatto della chat (richiesta dell'utente durante il lavoro): card, pannello, versioni, elenco dei file. Se la chat è collegata a una cartella del computer si salva lì con un pulsante, dall'app desktop 0.6.
- **Quattro skill:** Reel e TikTok, video prodotto o annuncio, sottotitoli animati, montaggio di clip. Attive su Social Media, SEO Content e sull'assistente.
- **Controllo qualità:** l'agente guarda alcuni fotogrammi e corregge prima di consegnare.
- **Accesso:** abbonati attivi e admin, come la sandbox. Massimo 3 minuti, 1080p.

## Fuori dalla prima versione

Timeline da trascinare, voce sintetica, musica inclusa, pubblicazione sui social, filmati generati dall'AI.

## Approcci valutati

1. **Montaggio e grafica animata nella sandbox della chat** (scelto): canvas + ffmpeg nella macchina isolata che già esiste. Nessun nuovo fornitore; costa solo il tempo macchina.
2. **Filmati generati da un modello video**: effetto forte, ma costa a ogni clip, serve un fornitore nuovo e non monta il materiale dell'utente.
3. **Editor con timeline nel browser**: molto più lavoro e non è quello che l'utente ha chiesto.

Dentro l'approccio 1, canvas invece di HTML + Chromium: si installa in pochi secondi e non dipende da pacchetti di sistema.

## Decisioni di chi costruisce

- L'agente scrive una scena JavaScript usando un piccolo motore (`src/lib/video/kit`), non comandi ffmpeg a mano.
- Cinque strumenti: `video_open`, `video_look`, `video_preview`, `video_render`, `video_transcribe`. Gli agenti del marketplace ricevono solo questi, non il terminale.
- Render e trascrizione girano in background: se la risposta finisce prima, la richiesta successiva riprende dallo stesso lavoro.
- La trascrizione gira nella macchina (Parakeet v3, Whisper per le lingue non europee): l'audio non va a servizi esterni. Provata: 12 secondi di audio in 5 secondi.
- I video restano nella sandbox della conversazione, che scade dopo 30 giorni senza uso: la card invita a scaricarli.
