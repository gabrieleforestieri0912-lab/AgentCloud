# Chat context compaction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Auto-compact long chats at 80% of the model's context window (and on `/compact`), show context usage like Claude's "Contesto" panel, and mark compactions with a divider.

**Architecture:** The browser owns the history. The server reports, in every `done` event, the model window and the estimated size of system prompt and tools. Before sending, the browser estimates the next request. Past the threshold it asks `/api/chat/compact` for a summary and stores it as a `systemKind: "compact"` divider. Later requests carry only the messages after the divider plus `contextSummary`, which the server adds to the system prompt as a delimited data block.

**Tech Stack:** Next.js (app router, see `node_modules/next/dist/docs/`), React, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-20-chat-context-compaction-design.md`

## Global Constraints

- Auto threshold `0.8`; keep the last `4` messages verbatim; token estimate = `Math.ceil(chars / 4)` (`estimateTokens` in `src/lib/memory/similarity.ts`).
- Default window `128_000`; optional `LLM_CONTEXT_WINDOW` env override (positive integer). No other env var, no SQL.
- Ghost (`ephemeral: true`): no audit log, summary never written to localStorage (the existing conversation persistence already skips ephemeral chats).
- Compaction tokens: `recordUsage` yes, `consumeFreeUsage` never.
- User copy in it, en, es, de, fr (`src/lib/i18n/chat-tools.ts`); no file/component names in user copy.
- Keep `route.ts` and `ChatInterface.tsx` diffs small (the `feat/ask-user-questions` branch also edits them).

## Review Focus

- A chat compacted twice: the second summary must include the first one (the old summary goes into the transcript first). Test in Task 2.
- The `/compact` command with fewer than 6 messages after the last divider: nothing to compact, shows a notice, no request. Test in Task 2 (`compactionPlan` returns null).
- No snapshot yet (old conversation after reload, first message): no automatic compaction, and the indicator shows only the message estimate with the default window. Test in Task 2.
- Summary request fails or is refused (402/429): the message is still sent with the full history and a short notice appears. Handled in Task 6 (try/catch around the call).
- A huge old part (bigger than the model window): the transcript keeps the previous summary plus the most recent part that fits. Test in Task 3 (`fitTranscript`).

---

### Task 1: Model window and server snapshot

**Files:**
- Create: `src/lib/llm/context-window.ts`
- Test: `src/lib/llm/context-window.test.ts`

**Interfaces:**
- Produces: `contextWindowFor(model: string, override?: string): number`; `type ContextSnapshot = { window: number; system: number; tools: number }`; `contextSnapshot(model: string, system: string, tools: unknown[]): ContextSnapshot`.

- [ ] Test: `contextWindowFor("claude-sonnet-5") === 200_000`; `contextWindowFor("google/gemini-2.5-pro") === 1_000_000`; `contextWindowFor("qwen/qwen3.8-max:free") === 128_000`; `contextWindowFor("unknown-x") === 128_000`; `contextWindowFor("claude-sonnet-5", "64000") === 64_000`; an invalid override (`"abc"`, `"0"`) is ignored. `contextSnapshot("x", "a".repeat(400), [{ name: "t" }])` gives `{ window: 128_000, system: 100, tools: Math.ceil(JSON.stringify([{name:"t"}]).length / 4) }`.
- [ ] Run `npx vitest run src/lib/llm/context-window.test.ts`: FAIL.
- [ ] Implement: an ordered table of lowercase substrings (`claude` 200K, `gemini` 1M, `gpt-4.1` 1M, others 128K default). The override argument defaults to `process.env.LLM_CONTEXT_WINDOW`.
- [ ] Run the test again: PASS. Commit.

### Task 2: Client compaction model (pure)

**Files:**
- Modify: `src/components/chat/chat-model.ts` (types only)
- Create: `src/components/chat/context-compaction.ts`
- Test: `src/components/chat/context-compaction.test.ts`

**Interfaces:**
- Consumes: `ContextSnapshot` (Task 1, type-only import).
- Produces:
  - `LocalMessage.systemKind?: "agent-switch" | "compact"`; `LocalMessage.summary?: string`; `LocalMessage.compactedCount?: number`; `LocalConversation.context?: ContextSnapshot`.
  - `COMPACT_THRESHOLD = 0.8`, `KEEP_RECENT_MESSAGES = 4`, `DEFAULT_CONTEXT_WINDOW = 128_000`.
  - `apiView(messages: LocalMessage[]): { summary: string | null; history: LocalMessage[] }`. `history` holds the non-system messages after the last compact divider; `summary` is that divider's summary.
  - `type ContextUsage = { window: number; messages: number; summary: number; system: number; tools: number; used: number; ratio: number }`
  - `contextUsage(messages: LocalMessage[], snapshot?: ContextSnapshot, pendingText?: string): ContextUsage`
  - `shouldAutoCompact(usage: ContextUsage, snapshot?: ContextSnapshot): boolean`: true only when there is a snapshot and `ratio >= COMPACT_THRESHOLD`.
  - `compactionPlan(messages: LocalMessage[]): { previousSummary: string | null; toSummarize: LocalMessage[]; lastId: string } | null`. Null when `history.length < KEEP_RECENT_MESSAGES + 2`. Otherwise `toSummarize` = history minus the last 4, and `lastId` = the id of the last summarized message.
  - `insertCompactDivider(messages: LocalMessage[], lastId: string, divider: LocalMessage): LocalMessage[]`: inserts right after `lastId`.
- [ ] Tests:
  - `apiView` with no divider returns all user/assistant messages and `summary: null`.
  - With two dividers, `apiView` uses the last one and drops `agent-switch` dividers.
  - `contextUsage` sums the parts: the messages estimate covers history plus pending text, and `ratio = used / window`. Without a snapshot it uses `DEFAULT_CONTEXT_WINDOW` and system/tools are 0.
  - `shouldAutoCompact` is false without a snapshot even at ratio 2.
  - `compactionPlan` returns null for 5 messages after the divider. For 10 messages it summarizes 6, its `lastId` is message #6, and `previousSummary` is the earlier divider's summary.
  - `insertCompactDivider` keeps the order of the messages.
- [ ] Run `npx vitest run src/components/chat/context-compaction.test.ts`: FAIL. Implement. Run: PASS. Also run `npx vitest run src/components/chat/chat-model.test.ts`: PASS. Commit.

### Task 3: `/api/chat/compact` endpoint

**Files:**
- Modify: `src/lib/memory/summarizer.ts` (add an option `maxWords?: number`, default 250, used in the system prompt line "Maximum N words.")
- Create: `src/lib/chat/compaction.ts`, `src/app/api/chat/compact/route.ts`
- Test: `src/lib/chat/compaction.test.ts`

**Interfaces:**
- Produces:
  - `fitTranscript(previousSummary: string | null, messages: { role: "user" | "assistant"; content: string }[], maxChars: number): MemoryMessage[]`. The previous summary goes first, as an assistant message. Messages are dropped oldest-first until the total chars ≤ `maxChars`. Each message is cut to 20_000 chars, keeping its tail.
  - `POST /api/chat/compact`, body `{ messages: {role, content: string}[], previousSummary?: string, ephemeral?: boolean, model?: string }`. On success it returns `200 { summary: string, usage: { input: number, output: number } }`. The other replies are `400` for invalid input, `402`/`429` with the same bodies the chat uses, and `502 { error }` when the summary fails.
- [ ] Tests for `fitTranscript`:
  - The previous summary stays first.
  - Oldest messages are dropped first.
  - The result's total chars are ≤ `maxChars`.
  - It never returns an empty list when the last message alone exceeds `maxChars` (that message is cut down instead).
- [ ] Run: FAIL. Implement `fitTranscript`. Run: PASS.
- [ ] Implement the route, mirroring the checks of `src/app/api/chat/route.ts`:
  - Session through `getSessionUser`.
  - `rateLimit("chat-compact", userId ?? ip, { limit: 10, windowMs: MINUTE })`.
  - Subscriber: `assertPrimaryPoolAllowed`. Everyone else: `checkFreeUsage`, only when it is allowed, with no consumption.
  - Model `body.model || XT_MODEL || AGENT_LLM_MODEL`.
  - `maxChars = contextWindowFor(model) * 4 * 0.5`.
  - `createLlmConversationSummarizer({ model, maxTokens: 1500, maxTranscriptChars: maxChars, maxWords: 600 })`, `summarize(..., { maxChars: 6000 })`.
  - `recordUsage({ user_id, agent_slug: GENERIC_AGENT_SLUG, tokens_input, tokens_output, ephemeral })` with token estimates: input from the transcript, output from the summary.
  - Audit log `chat_compact` (counts only) except in Ghost.
  - Header `Cache-Control: no-store`.
- [ ] Run `npx vitest run src/lib/chat src/lib/memory`: PASS. Commit.

### Task 4: Routes report context and accept the summary

**Files:**
- Modify: `src/app/api/chat/route.ts`, `src/app/api/agent/run/route.ts`

**Interfaces:**
- Consumes: `contextSnapshot` (Task 1), `buildConversationSummaryBlock` (`src/lib/memory/short-term.ts`).
- Produces:
  - Both routes' `done` events carry `context: ContextSnapshot` (in `agent/run`, on both `done` sends).
  - Body field `contextSummary?: string` (strings only, sliced to 12_000 chars) is appended to the system prompt as `buildConversationSummaryBlock(...)`.
  - `agent/run` skips `ShortTermMemory` when `contextSummary` is a string or `clientCompaction === true`.
- [ ] `/api/chat`: destructure `contextSummary`. After the tone block, append the summary block. In `done`, add `context: contextSnapshot(finalModel, systemPrompt, chatTools)`.
- [ ] `agent/run`: add `contextSummary?: string; clientCompaction?: boolean` to the body type. Guard the memory block with `!fromChatCompaction`. Use the client summary as `summaryBlock` when present. Build the system string once in a const so the snapshot measures it, and add `context` to both `done` sends.
- [ ] Run `npm run typecheck`: no errors. Commit.

### Task 5: Copy (5 languages) and slash command

**Files:**
- Modify: `src/lib/i18n/chat-tools.ts`, `src/components/chat/slash-commands.ts`, `src/components/chat/workspace/summary-sections.ts`
- Test: existing `slash-commands` and `summary-sections` tests, extended.

**Interfaces:**
- Produces:
  - `SlashCommandId` gains `"compact"`, which goes in `SLASH_COMMAND_ORDER` before `"stop"`. Names: it `compatta`, en `compact`, es `compactar`, de `kompaktieren`, fr `compacter`.
  - `SummarySectionId` gains `"context"`, which goes first in `DEFAULT_SECTIONS`.
  - `ChatToolsCopy.summary.context: string` (it "Contesto", en "Context", es "Contexto", de "Kontext", fr "Contexte").
  - New section `ChatToolsCopy.context` with these keys:
    - `usage` ("Uso pari al {percent}%")
    - `tokens` ("{used} / {limit}")
    - `messages` ("Messaggi"), `summary` ("Riepilogo"), `system` ("Prompt di sistema"), `tools` ("Strumenti"), `free` ("Spazio libero")
    - `autoAt` ("Compattazione automatica all'{percent}%")
    - `compactNow` ("Compatta ora"), `compacting` ("Compattazione in corso…")
    - `compacted` ("Conversazione compattata"), `compactedCount` ("{count} messaggi riassunti")
    - `showSummary` ("Mostra riepilogo"), `hideSummary` ("Nascondi riepilogo")
    - `nothingToCompact` ("La conversazione è ancora corta: niente da compattare.")
    - `failed` ("Compattazione non riuscita: invio la conversazione intera.")
    - `estimate` ("Stima: i token sono calcolati in modo approssimato.")
    - `indicator` ("Contesto usato: {percent}%")
  - The slash description for `compact`: "Riassumi i messaggi più vecchi per liberare contesto".
- [ ] Tests:
  - `parseSlashCommand("/compatta", slashCommands(chatToolsCopy("it").slash))` returns `{ id: "compact", arg: "" }`, and so does `"/compact"` in Italian.
  - `parseLayout('{"order":["changes"],"hidden":[]}').order` ends with `"context"` and contains every section once.
- [ ] Run `npx vitest run src/components/chat`: FAIL, then add the copy. Run: PASS. `npm run typecheck`: no errors. Commit.

### Task 6: UI: divider, indicator, Context section, auto and manual compaction

**Files:**
- Modify: `src/components/chat/MessageList.tsx`, `src/components/chat/workspace/SummarySidebar.tsx`, `src/components/ChatInterface.tsx`
- Create: `src/components/chat/ContextMeter.tsx` (indicator ring and breakdown bar, shared by the composer and the sidebar)

**Interfaces:**
- Consumes: Task 2 functions, Task 5 copy, the `/api/chat/compact` contract (Task 3), `done.context` (Task 4).
- Produces:
  - `ContextRing({ usage, label, onClick })`: a 16px SVG ring with the percentage in its `title` and `aria-label`.
  - `ContextBreakdown({ usage, copy, onCompact, compacting })`: the stacked bar plus the legend rows from Claude's panel.
  - `SummarySidebar` gets the props `context?: { usage: ContextUsage; compacting: boolean; onCompact: () => void }` and renders the `"context"` section.
- [ ] `MessageList`: render `systemKind === "compact"` like the agent-switch divider. The pill reads `compacted` · `compactedCount`, and a `<details>` shows `msg.summary` (pre-wrap, read-only). A divider with `compacting: true`, i.e. without a summary yet, shows `compacting`.
- [ ] `ChatInterface`:
  - On `done` with `json.context`, store it on the conversation (`context`).
  - Add `compactConversation(convId, { manual })`. It takes `compactionPlan` and POSTs `/api/chat/compact` with `withEphemeralFlag` and the plan's messages as `{ role, content }`. On success it inserts the divider (`role: "system"`, `systemKind: "compact"`, `summary`, `compactedCount`, `content: ""`). A failure shows `slashNotice` = `failed`; a null plan with `manual` set shows `nothingToCompact`.
  - In `sendMessage`, before `history`, call `compactConversation` when `shouldAutoCompact(contextUsage(...))`. Then build `history` from `apiView(...).history`, and send `contextSummary: apiView(...).summary ?? undefined` and `clientCompaction: true` in all three request bodies.
  - `runSlashCommand("compact")` calls `compactConversation(activeId, { manual: true })`, refused while streaming (`nothingToStop`-style notice is not reused; show `compacting` if one is running).
  - Pass `context` to `SummarySidebar`. Place a `ContextRing` in the composer toolbar that opens the summary bar.
- [ ] `npm run typecheck && npm run lint`: 0 errors. Commit.

### Task 7: Verification

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`: all green.
- [ ] Run the worktree dev server on port 3100. Using the browser pane: send a few messages as a guest and check that `done.context` arrives and the ring shows a percentage. Run `/compatta` on a chat with ≥ 6 messages and check that the divider appears and that the summary goes out as `contextSummary` on the next request. Check auto-compaction with `LLM_CONTEXT_WINDOW=3000` set in the worktree's `.env.local`, then remove it. Check Ghost: no compaction data in localStorage.
- [ ] Commit any fixes, and write a hand-over note in the shared notes folder.
