# ask_user Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** l'AI della chat (assistente e agenti) può fare 1–4 domande a scelta multipla con una card; le risposte tornano come messaggio dell'utente.

**Architecture:** modulo condiviso `src/lib/agents/ask-user.ts` (definizione dello strumento, validazione, direttiva di prompt, formattazione della risposta). Le due route intercettano `ask_user` nel ciclo degli strumenti, emettono l'evento SSE `ask_user` e chiudono il turno. Il client salva le domande sul messaggio dell'assistente e mostra `AskUserCard`.

**Tech Stack:** Next.js route handlers, React, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-20-ask-user-questions-design.md`

## Global Constraints
- 1–4 domande, 2–4 opzioni ciascuna; `header` ≤ 24 caratteri.
- Testi della card in it, en, es, de, fr; le altre lingue ricadono sull'inglese.
- Toccare il meno possibile il ciclo degli strumenti di `route.ts` e il parser SSE di `ChatInterface.tsx`.

## Review Focus
- Il modello chiama `ask_user` insieme ad altri strumenti: si mostra la card, gli altri non girano.
- Input malformato (opzioni mancanti, 6 domande): errore all'AI, nessuna card rotta.
- Card vecchia dopo un nuovo messaggio: sola lettura.
- "Altro" scelto ma vuoto: invio disabilitato.
- Ricarica della pagina con card senza risposta: resta interattiva.

---

### Task 1: modulo ask-user
**Files:** Create `src/lib/agents/ask-user.ts`, Test `src/lib/agents/ask-user.test.ts`
**Produces:** `ASK_USER_TOOL_NAME = "ask_user"`, `ASK_USER_TOOL: LLMTool`, `ASK_USER_DIRECTIVE: string`, `type AskUserQuestion = { header; question; options: {label; description}[]; multiSelect }`, `parseAskUserInput(input: unknown): AskUserQuestion[] | null`, `findAskUser(uses): {questions, use} | {error, use} | null`, `formatAskUserAnswers(questions, answers: string[][]): string`.
- [ ] Test: input valido → domande normalizzate e tagliate; 0 o 5 domande → null; opzione singola → null; `formatAskUserAnswers` → una riga "header: a, b" per domanda.
- [ ] Implementazione, test verdi, commit.

### Task 2: route
**Files:** Modify `src/app/api/chat/route.ts`, `src/app/api/agent/run/route.ts`
- [ ] Chat: esporre `ASK_USER_TOOL` tranne demo e sotto-agenti; direttiva in coda al prompt; nel ciclo, prima delle pause client/conferma: domande valide → `send({type:"ask_user", questions})`, poi esce come un turno finito; input non valido → risultato d'errore e giro successivo.
- [ ] Agent run: stesso, prima di `localIndex`.
- [ ] typecheck, commit.

### Task 3: card e testi
**Files:** Create `src/components/chat/AskUserCard.tsx`; Modify `chat-model.ts` (`questions?`, `questionAnswers?`), `MessageList.tsx` (prop `onAnswerQuestions`), `ChatInterface.tsx` (evento `ask_user`, invio risposta), `chat-tools.ts` (`askUser` in 5 lingue).
- [ ] Implementazione, typecheck/lint, commit.

### Task 4: verifica finale
- [ ] typecheck, lint, test, build verdi; commit sul ramo `feat/ask-user-questions`.
