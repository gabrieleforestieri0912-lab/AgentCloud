# Video in chat Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** creare e montare video dalla chat, con le skill per gli agenti social e marketing.

**Architecture:** un motore canvas + ffmpeg viene copiato nella sandbox della conversazione; cinque strumenti `video_*` lo pilotano da `/api/chat` e `/api/agent/run`; la consegna è un blocco `video` nel testo del messaggio, mostrato come card.

**Tech Stack:** Vercel Sandbox, `@napi-rs/canvas`, `ffmpeg-static`, `sherpa-onnx-node` (tutti installati solo nella sandbox).

**Spec:** `docs/superpowers/specs/2026-12-23-chat-video-design.md`

## Global Constraints

- Solo abbonati attivi o admin, mai Ghost, demo, desktop o subagenti; tutto spento senza `AGENT_SANDBOX=on`.
- Video finale: massimo 180 secondi, lato lungo massimo 1920. Caricamento: massimo 200 MB per file.
- Percorsi sempre dentro il workspace (`resolveWorkspacePath`); nome della sandbox sempre dalla sessione.
- Testi nuovi in tutte le 15 lingue. Nessuna dipendenza nuova nel sito.

## Review Focus

- Render più lungo della risposta: la chiamata successiva riprende, non riparte.
- Nome file con spazi, accenti, `../` o apici: caricato con un nome sicuro.
- Caricamento interrotto o pezzo mancante: errore chiaro, nessun file a metà usato come buono.
- Abbonamento scaduto: la card e il caricamento rispondono con un messaggio, non con un errore generico.
- Script della scena sbagliato: l'errore torna al modello, che corregge.

## Task 1: motore video

**Files:** `src/lib/video/kit/{kit,look,transcribe}.mjs`, `src/lib/video/kit/GUIDE.md`

- [ ] `render()`, `clip()`, `probe()`, testi che non escono dal riquadro, transizioni, sottotitoli, mix audio.
- [ ] Prova reale: render di un Reel e occhio ai fotogrammi; trascrizione di un audio vero.

## Task 2: strumenti e sandbox

**Files:** `src/lib/sandbox/{runtime,media}.ts`, `src/lib/agents/video-tools.ts` (+ test), `src/lib/llm/{types,anthropic,openai}.ts`

**Produces:** `VIDEO_TOOL_DEFINITIONS`, `isVideoTool(name)`, `buildVideoContext(enabled)`, `executeVideoTool(name, input, ctx): Promise<{ content: string; images?: LLMToolImage[]; deliver?: string }>`

- [ ] Test su modifiche allo script (`find` assente o ripetuto), nomi sicuri, versioni, blocco di consegna, abbinamento immagini → `tool_result`.

## Task 3: route

**Files:** `src/app/api/chat/route.ts`, `src/app/api/agent/run/route.ts`, `src/app/api/sandbox/{upload,media}/route.ts` (+ test)

- [ ] Strumenti esposti con le stesse regole di accesso in entrambe le chat; `video` nel testo della risposta.
- [ ] Upload a pezzi con verifica della dimensione finale; lettura in streaming.

## Task 4: interfaccia

**Files:** `src/lib/chat-attachments.ts`, `src/components/ChatAttachments.tsx`, `src/components/ChatPlusMenu.tsx`, `src/components/chat/VideoCard.tsx`, `src/components/MarkdownText.tsx`, testi in 15 lingue

- [ ] Chip con avanzamento, invio bloccato finché carica, card con riproduzione e download. Verifica su telefono e desktop.

## Task 5: skill e documenti

**Files:** `src/lib/skills/catalog.ts`, `src/lib/i18n/skillCatalog.*.ts`, `supabase/seed-skills-video.sql`, `docs/OPERATIONS.md`, `docs/PRODUCT.md`

- [ ] Quattro skill, controlli completi (typecheck, lint, test, build).
