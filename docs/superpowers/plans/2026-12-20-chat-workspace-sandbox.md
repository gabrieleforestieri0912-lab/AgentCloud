# Chat workspace: terminale in sandbox, Modifiche, Riepilogo e launcher — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nella chat generica web l'AI esegue comandi in una Vercel Sandbox per conversazione, con output in diretta, pannello Modifiche (git + file della chat), barra Riepilogo riordinabile e launcher con scorciatoie.

**Architecture:** Libreria server `src/lib/sandbox/` (parti pure testate + runtime sull'SDK `@vercel/sandbox` 5.4.x). La route `/api/chat` espone strumenti `sandbox_*` ed emette eventi SSE `sandbox_command`/`sandbox_output`; endpoint `/api/sandbox/*` servono il pannello. Il client tiene uno store esterno (stile `subagents.ts`) letto dalle nuove viste del `WorkspacePanel` e dalla nuova barra `SummarySidebar`.

**Tech Stack:** Next.js 16 (route handlers, `maxDuration`), React 19, TypeScript, Tailwind 4, vitest (env node), `@vercel/sandbox` ^5.4.1 (già installato), lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-20-chat-workspace-sandbox-design.md`

## Global Constraints

- Funzione attiva solo con `process.env.AGENT_SANDBOX === "on"`; altrimenti strumenti non esposti ed endpoint rispondono `{ enabled: false }` / 404.
- Accesso: utente loggato, non Ghost (`ephemeral`), non demo, e (abbonato attivo **o** `resolveIsAdmin(user)`). Abbonato attivo = riga `user_agents` con `status === "active"` e `current_period_end` nullo o futuro.
- Nome sandbox: `ac-${sha256(userId).hex.slice(0,12)}-${conversationId}`; `conversationId` deve rispettare `^[A-Za-z0-9_-]{1,64}$`; tag `{ acu: <stesso hash> }`.
- Creazione: `Sandbox.getOrCreate({ name, resume: true, tags, resources: { vcpus: 2 }, timeout: 15*60_000, networkPolicy: "allow-all", env: {} , onCreate })`; workspace `/vercel/sandbox/workspace`.
- Comando: `cmd: "bash", args: ["-lc", command]`, `cwd` workspace, `detached: true`, `timeoutMs: 120_000` (non in background); ogni comando chiama `extendTimeout` per riportare la scadenza a ~15 min.
- Output al modello: ultimi 8.000 caratteri + exit code. Pannello: max 2.000 righe per comando.
- Una sandbox accesa per utente (le altre col tag `acu` vengono `stop()`); max 20 accensioni/giorno per utente (`rateLimit("sandbox-start", userId, { limit: 20, windowMs: 24 * RATE_LIMIT_WINDOWS.HOUR_MS })`); 30 comandi/min per utente (`rateLimit("sandbox-exec", …)`).
- Errori Vercel di quota/concorrenza → messaggio "Ambiente occupato, riprova tra poco" (codice `busy`).
- Mai segreti nella sandbox; mai `child_process` sull'host per questa funzione.
- Solo `/api/chat` (chat generica); `/api/agent/run` invariata. Sul desktop (client manda `terminal: true`) gli strumenti sandbox non vengono esposti.
- Next.js 16: leggere `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` prima di scrivere route.
- Testi nuovi in `src/lib/i18n/chat-tools.ts` per it, en, es, de, fr. Commenti nel codice in italiano, come il resto del repo.
- UI: token di tema esistenti (`surface-raised`, `border-line`, `--ink`, `--ink-muted`, `--brand`), chiaro/scuro; terminale sempre su sfondo scuro `#0b0b0f`. Invocare la skill `frontend-design:frontend-design` prima del primo task UI.
- Ogni commit termina con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; aggiungere solo i file del task (`git add -- <paths>`).

## Review Focus

1. Sandbox fermata (inattività o un'altra chat dello stesso utente) mentre un comando scrive output → il comando risulta "interrotto", nessun crash della risposta; il comando successivo la riaccende.
2. Comando con output enorme (es. `yes | head -c 50M`) → il pannello resta reattivo (cap righe), il modello riceve solo la coda.
3. Percorsi `../`, assoluti fuori workspace, o con NUL nei tool/endpoint file → rifiutati con errore chiaro.
4. Utente non abbonato (o in prova) che chiama direttamente `/api/sandbox/exec` → 403 `{ reason: "plan" }`, nessuna sandbox creata.
5. File binari o rinominati nel diff git → elencati con stato, senza conteggi finti (mostrare "binario").

---

### Task 1: Parti pure della sandbox (nome, percorsi, git, accesso)

**Files:**
- Create: `src/lib/sandbox/naming.ts`, `src/lib/sandbox/paths.ts`, `src/lib/sandbox/git-changes.ts`, `src/lib/sandbox/access.ts`
- Test: `src/lib/sandbox/sandbox-pure.test.ts`

**Interfaces:**
- Produces:
  - `isValidConversationId(id: unknown): id is string`
  - `userHash(userId: string): string` (12 hex), `sandboxNameFor(userId: string, conversationId: string): string`
  - `WORKSPACE_DIR = "/vercel/sandbox/workspace"`; `resolveWorkspacePath(input: string): string` (assoluto sotto WORKSPACE_DIR, lancia `SandboxPathError`)
  - `type SandboxChange = { path: string; status: "added" | "modified" | "deleted" | "renamed" | "untracked"; added: number | null; removed: number | null; binary: boolean }`
  - `parseGitChanges(numstat: string, porcelain: string): SandboxChange[]` (ordinati per path)
  - `type SandboxDenyReason = "disabled" | "anonymous" | "ghost" | "demo" | "plan"`
  - `sandboxAccess(i: { enabled: boolean; userId: string | null; ephemeral: boolean; demo: boolean; isAdmin: boolean; activeSubscription: boolean }): { allowed: true } | { allowed: false; reason: SandboxDenyReason }`
  - `isActiveSubscriptionRow(row: { status: string; current_period_end: string | null }, now?: Date): boolean`

- [ ] **Step 1: Scrivere i test** — casi:
  - `isValidConversationId("abc_DEF-1")` true; `""`, `"a/b"`, `"x".repeat(65)`, `42` false.
  - `sandboxNameFor("u1","c1")` === `` `ac-${sha256("u1").slice(0,12)}-c1` `` e diverso per `"u2"`.
  - `resolveWorkspacePath("src/a.ts")` → `/vercel/sandbox/workspace/src/a.ts`; `"/vercel/sandbox/workspace/x"` ok; `"../x"`, `"/etc/passwd"`, `"a/../../x"`, `"a\u0000b"` lanciano `SandboxPathError`; `""` e `"."` → WORKSPACE_DIR.
  - `parseGitChanges("3\t1\tsrc/a.ts\n-\t-\timg.png\n0\t0\tnew.txt\n", " M src/a.ts\nA  img.png\n?? new.txt\n D old.txt\n")` → a.ts modified 3/1; img.png added binary null/null; new.txt untracked 0/0; old.txt deleted null/null. Rinomina: numstat `2\t0\told => new` + porcelain `R  old -> new` → `{ path: "new", status: "renamed" }`.
  - `sandboxAccess`: disabled prima di tutto; `userId null` → anonymous; ephemeral → ghost; demo → demo; senza abbonamento né admin → plan; admin senza abbonamento → allowed.
  - `isActiveSubscriptionRow`: `active`+null true; `active`+data passata false; `past_due` false; `canceled` false.
- [ ] **Step 2:** `npx vitest run src/lib/sandbox/sandbox-pure.test.ts` → FAIL (moduli mancanti).
- [ ] **Step 3: Implementare** i quattro moduli (hash con `node:crypto` `createHash("sha256")`; percorsi con `path.posix.normalize`).
- [ ] **Step 4:** stesso comando → PASS.
- [ ] **Step 5: Commit** `Sandbox: naming, path guard, git change parsing, access rules`.

### Task 2: Runtime sulla Vercel Sandbox

**Files:**
- Create: `src/lib/sandbox/runtime.ts`, `src/lib/sandbox/subscription.ts`
- Test: `src/lib/sandbox/runtime.test.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `hasActiveSubscription(userId: string): Promise<boolean>` (query `user_agents` `status, current_period_end` con `createAdminClient() ?? createClient()` come `token-pool.ts`).
  - `type SandboxEvent = { type: "sandbox_command"; id: string; command: string; origin: "agent" | "user"; status: "running" | "done" | "failed" | "killed" | "interrupted" | "background"; exitCode?: number | null } | { type: "sandbox_output"; id: string; stream: "stdout" | "stderr"; data: string }`
  - `class SandboxBusyError extends Error {}`, `class SandboxLimitError extends Error { retryAfterSeconds: number }`
  - `openSandbox(userId: string, conversationId: string): Promise<Sandbox>` — rate limit `sandbox-start` solo se la sandbox non è già `running`; stop delle altre sandbox col tag `acu`; `onCreate` scrive `.gitignore` (node_modules, .venv, __pycache__, dist, .next, build) e lancia `git init -q && git config user.email sandbox@agentcloud.agency && git config user.name AgentCloud && git add -A && git commit -q --allow-empty -m base`; mappa `APIError` 429/402/quota → `SandboxBusyError`.
  - `peekSandbox(userId, conversationId): Promise<{ state: "none" | "running" | "stopped"; expiresAt: number | null }>` — senza riaccendere (`Sandbox.list({ namePrefix: name })` o `Sandbox.get({ name, resume: false })` con not_found → none).
  - `runCommand(sb: Sandbox, command: string, opts: { origin: "agent" | "user"; background?: boolean; signal?: AbortSignal; emit: (e: SandboxEvent) => void }): Promise<{ id: string; exitCode: number | null; status: SandboxFinalStatus; tail: string }>` con `type SandboxFinalStatus = "done" | "failed" | "killed" | "interrupted" | "background"` — emette `running`, poi `sandbox_output` dai `cmd.logs()`, poi lo stato finale; `StreamError` → `interrupted`; `tail` = ultimi 8.000 caratteri.
  - `readCommandOutput(sb: Sandbox, commandId: string, lines: number): Promise<string>`; `killCommand(sb: Sandbox, commandId: string): Promise<void>`
  - `listChanges(sb): Promise<SandboxChange[]>` (`git add -A -N` poi `git diff --numstat HEAD` + `git status --porcelain`); `fileDiff(sb, path): Promise<string>` (`git diff HEAD -- <path>`, per untracked `git diff --no-index /dev/null <path>`).
  - `listFiles(sb, dir: string): Promise<Array<{ name: string; path: string; dir: boolean; size: number }>>` (esclude `.git`, `node_modules`); `readTextFile(sb, path): Promise<{ content: string; truncated: boolean; binary: boolean }>` (max 200 KB); `writeTextFile(sb, path, content): Promise<void>`.
  - `stopSandbox(userId, conversationId): Promise<void>`; `deleteSandbox(userId, conversationId): Promise<void>` (not_found ignorato).
- [ ] **Step 1: Test** con un `Sandbox` finto (oggetto con `runCommand`, `getCommand`, `extendTimeout` vi.fn) e `vi.mock("@vercel/sandbox")`:
  - `runCommand` emette `running` → output → `done` con exitCode 0; exit 2 → `failed`.
  - output di 20.000 caratteri → `tail.length === 8000` e termina con l'ultimo carattere.
  - `logs()` che lancia `StreamError` → stato `interrupted`, nessuna eccezione.
  - `background: true` → ritorna subito con stato `background` senza attendere `wait()`.
  - `openSandbox` con `APIError` status 429 → `SandboxBusyError`.
- [ ] **Step 2:** `npx vitest run src/lib/sandbox/runtime.test.ts` → FAIL.
- [ ] **Step 3: Implementare** `runtime.ts` e `subscription.ts` (comandi git sempre via `bash -lc` nel workspace; i path passati a git quotati con `'…'` dopo `resolveWorkspacePath`).
- [ ] **Step 4:** → PASS; `npm run typecheck` pulito per i nuovi file.
- [ ] **Step 5: Commit** `Sandbox: Vercel runtime (open, run, changes, files, stop)`.

### Task 3: Strumenti AI e integrazione in `/api/chat`

**Files:**
- Create: `src/lib/agents/sandbox-tools.ts`
- Modify: `src/app/api/chat/route.ts`, `src/lib/agents/tools.ts` solo se serve un tipo
- Test: `src/lib/agents/sandbox-tools.test.ts`

**Interfaces:**
- Consumes: Task 1–2.
- Produces:
  - `SANDBOX_TOOL_NAMES = ["sandbox_exec","sandbox_read_output","sandbox_write_file","sandbox_read_file","sandbox_list_files"] as const`; `isSandboxTool(name: string): boolean`; `SANDBOX_TOOL_DEFINITIONS: Record<…, LLMTool>`
  - `buildSandboxContext(enabled: boolean): string` (Linux isolato della chat, workspace, l'utente vede il terminale, 2 min per comando, `background: true` per server)
  - `executeSandboxTool(name: string, input: Record<string, unknown>, ctx: { open: () => Promise<Sandbox>; emit: (e: SandboxEvent) => void; signal?: AbortSignal }): Promise<string>` — errori (`SandboxPathError`, `SandboxBusyError`, `SandboxLimitError`) diventano testo leggibile per il modello.
- Body della chat: nuovo campo `sandbox: { conversationId: string }`.
- [ ] **Step 1: Test** `executeSandboxTool` con `open` finto: `sandbox_exec` restituisce `exit code 0` e la coda; `sandbox_write_file` con `../x` → testo d'errore che contiene "workspace"; `sandbox_exec` senza `command` → errore; `SandboxBusyError` → testo che contiene "occupato"/"busy".
- [ ] **Step 2:** `npx vitest run src/lib/agents/sandbox-tools.test.ts` → FAIL.
- [ ] **Step 3: Implementare** `sandbox-tools.ts`.
- [ ] **Step 4: Integrare nella route**:
  - `export const maxDuration = 300;`
  - calcolo `sandboxOn` dopo `getSessionUser()`: `sandboxAccess({ enabled: AGENT_SANDBOX==="on", userId: sessionUser?.id ?? null, ephemeral: isEphemeral, demo: isDemoSurface, isAdmin: await resolveIsAdmin(sessionUser), activeSubscription: await hasActiveSubscription(userId) }).allowed && !terminalOn && !isSubagent && isValidConversationId(sandbox?.conversationId)` (calcolare admin/abbonamento solo se `AGENT_SANDBOX==="on"` e c'è `sandbox`).
  - se `sandboxOn`: aggiungere definizioni, contesto al system prompt (accanto a `buildTerminalContext`), `MAX_TOOL_ITERATIONS = 12`.
  - nel ciclo dei tool server: `if (isSandboxTool(use.name))` → `executeSandboxTool` con `open` memoizzato per la richiesta (`openSandbox(userId, conversationId)`), `emit` = `send`, `signal` = `req.signal`; altrimenti il percorso esistente. Rate limit `sandbox-exec` per `sandbox_exec`.
  - i tool sandbox non passano dal rate limit `chat-page-fetch`.
- [ ] **Step 5:** `npx vitest run src/lib/agents` e `npm run typecheck` → PASS.
- [ ] **Step 6: Commit** `Chat: sandbox tools for the assistant with live output events`.

### Task 4: Endpoint `/api/sandbox/*`

**Files:**
- Create: `src/lib/sandbox/guard.ts`, `src/app/api/sandbox/route.ts` (DELETE), `src/app/api/sandbox/status/route.ts` (GET), `src/app/api/sandbox/exec/route.ts` (POST SSE), `src/app/api/sandbox/kill/route.ts` (POST), `src/app/api/sandbox/changes/route.ts` (GET), `src/app/api/sandbox/diff/route.ts` (GET), `src/app/api/sandbox/files/route.ts` (GET), `src/app/api/sandbox/stop/route.ts` (POST)
- Test: `src/lib/sandbox/guard.test.ts`

**Interfaces:**
- Consumes: Task 1–2.
- Produces: `requireSandbox(req: Request, conversationId: unknown): Promise<{ ok: true; userId: string; conversationId: string } | { ok: false; response: Response }>` — 404 se spento, 401 anonimo, 403 `{ reason }`, 400 id non valido.
- Contratti HTTP (tutti `?conversationId=` o body `{ conversationId }`):
  - `GET status` → `{ enabled: boolean; allowed: boolean; reason?: SandboxDenyReason; state: "none"|"running"|"stopped"; expiresAt: number|null }` (con funzione spenta: `{ enabled:false, allowed:false, state:"none", expiresAt:null }`, 200).
  - `POST exec { conversationId, command }` → `text/event-stream` con `data: SandboxEvent` per riga, poi `data: {"type":"done"}`; `busy` → evento `{ type: "error", code: "busy" | "limit" }`.
  - `POST kill { conversationId, commandId }` → `{ ok: true }`.
  - `GET changes` → `{ state, changes: SandboxChange[] }` (se non `running`: `changes: []`, nessuna riaccensione).
  - `GET diff&path=` → `{ diff: string }`; `GET files&path=` → `{ entries }`, `&file=` → `{ content, truncated, binary }` (solo se `running`, altrimenti 409 `{ state }`).
  - `POST stop` → `{ ok: true }`; `DELETE` → `{ ok: true }`.
- [ ] **Step 1: Test** `requireSandbox` con `vi.mock` di `getSessionUser`, `resolveIsAdmin`, `hasActiveSubscription`: spento → 404; anonimo → 401; non abbonato → 403 body `{ reason: "plan" }`; id `"a/b"` → 400; admin → ok.
- [ ] **Step 2:** `npx vitest run src/lib/sandbox/guard.test.ts` → FAIL.
- [ ] **Step 3: Implementare** guard e route (stream SSE con `ReadableStream` come in `/api/chat`; `export const maxDuration = 300` solo in `exec`).
- [ ] **Step 4:** test → PASS; `npm run typecheck`.
- [ ] **Step 5: Commit** `Sandbox API: status, exec stream, kill, changes, diff, files, stop, delete`.

### Task 5: Store client del terminale sandbox e cablaggio in ChatInterface

**Files:**
- Create: `src/lib/workspace/sandbox-terminal.ts`, `src/lib/workspace/sandbox-client.ts`
- Modify: `src/components/ChatInterface.tsx`
- Test: `src/lib/workspace/sandbox-terminal.test.ts`

**Interfaces:**
- Consumes: `SandboxEvent` (Task 2, importare solo il tipo), contratti HTTP (Task 4).
- Produces:
  - `type TerminalCommand = { id: string; command: string; origin: "agent" | "user"; status: …stati di SandboxEvent; exitCode: number | null; lines: Array<{ stream: "stdout" | "stderr"; text: string }>; startedAt: number }`
  - `applySandboxEvent(state: Record<string, TerminalCommand[]>, conversationId: string, e: SandboxEvent, now?: number): Record<string, TerminalCommand[]>` (pura; output spezzato in righe con riga parziale accumulata; max 2.000 righe per comando, le più vecchie scartate con una riga `… N righe nascoste`)
  - `pushSandboxEvent(conversationId: string, e: SandboxEvent): void`; `useSandboxCommands(conversationId: string | null): TerminalCommand[]`; `clearSandboxCommands(conversationId: string): void`
  - `sandboxClient`: `status(id)`, `exec(id, command, onEvent)`, `kill(id, commandId)`, `changes(id)`, `diff(id, path)`, `files(id, path)`, `file(id, path)`, `stop(id)`, `remove(id)` — fetch tipizzate sui contratti di Task 4.
  - `useSandboxStatus(conversationId: string | null): { status: SandboxStatus | null; refresh: () => void }`
- [ ] **Step 1: Test** `applySandboxEvent`: `running` crea il comando; due chunk `"ab"`,`"c\nd\n"` → righe `["abc","d"]`; `done` con exitCode 0 aggiorna stato; 2.500 righe → 2.000 righe con la prima che segnala 501 nascoste (o equivalente); eventi di un'altra conversazione restano separati.
- [ ] **Step 2:** `npx vitest run src/lib/workspace/sandbox-terminal.test.ts` → FAIL.
- [ ] **Step 3: Implementare** store e client.
- [ ] **Step 4: Cablare in `ChatInterface.tsx`**:
  - nel body di `/api/chat` (blocco ~riga 3245): `sandbox: activeId && isAuthenticated && !desktopTerminal() ? { conversationId: convId } : undefined` (usare l'id della conversazione di quella richiesta).
  - nel parser SSE (~riga 3053): `if (json.type === "sandbox_command" || json.type === "sandbox_output") pushSandboxEvent(convId, json)`; al primo `sandbox_command` del turno con origin `agent`, se il pannello è chiuso, `openWorkspace("terminal")`.
  - in `handleDelete(id)` (~riga 2527): `void sandboxClient.remove(id).catch(() => {})` e `clearSandboxCommands(id)` (solo utenti autenticati).
- [ ] **Step 5:** `npm run typecheck` e test → PASS.
- [ ] **Step 6: Commit** `Chat: sandbox terminal store, client and stream wiring`.

### Task 6: Testi i18n

**Files:**
- Modify: `src/lib/i18n/chat-tools.ts`

**Interfaces:**
- Produces in `ChatToolsCopy`:
  - `workspace.launcher: { title; changes; browser; files; terminal; sideChat; background; desktopOnly; back }`
  - `sandbox: { title; placeholder; run; stop; you; agent; exitCode; interrupted; killed; background; running; stopped; none; startHint; upgradeTitle; upgradeBody; upgradeCta; disabled; busy; limit; turnOff; expiresIn; linux }`
  - `changes: { title; empty; sandbox; chatFiles; binary; added; removed; loading; untracked; deleted; renamed }`
  - `files: { title; empty; stopped; truncated; binary; outputs }`
  - `summary: { title; toggle; environment; background; connectors; changes; customize; hide; show; moveUp; moveDown; reset; dragHandle; details; noBackground; openPanel }`
- [ ] **Step 1:** aggiungere tipi e valori per it, en, es, de, fr (testi brevi, per utenti, niente gergo tecnico; "upgradeCta" porta a `/plans`).
- [ ] **Step 2:** `npm run typecheck` → PASS.
- [ ] **Step 3: Commit** `Chat: copy for sandbox terminal, changes, files, summary sidebar`.

### Task 7: Pannello di lavoro — launcher, scorciatoie e viste

Prima: invocare `frontend-design:frontend-design`.

**Files:**
- Create: `src/components/chat/workspace/shortcuts.ts`, `src/components/chat/workspace/Launcher.tsx`, `src/components/chat/workspace/SandboxTerminalView.tsx`, `src/components/chat/workspace/ChangesView.tsx`, `src/components/chat/workspace/FilesView.tsx`, `src/components/chat/workspace/BackgroundView.tsx`
- Modify: `src/components/chat/workspace/WorkspacePanel.tsx`, `src/components/ChatInterface.tsx`, `src/components/chat/SideChatPanel.tsx` (citazione vuota)
- Test: `src/components/chat/workspace/shortcuts.test.ts`

**Interfaces:**
- Consumes: Task 5 (store/client), Task 6 (copy), `ChatFileChange[]` già calcolate in ChatInterface (~riga 950), `useSubagents`.
- Produces:
  - `type WorkspaceTab = "launcher" | "changes" | "browser" | "files" | "terminal" | "background" | "environment"` (sostituisce `sessions`/`outputs`: "Sessioni" vive in `background`, "Output" in `files`)
  - `type PanelShortcut = "changes" | "browser" | "files" | "terminal" | "sideChat"`
  - `matchPanelShortcut(e: Pick<KeyboardEvent, "code" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">, isMac: boolean): PanelShortcut | null` — Ctrl/⌘+Shift+KeyD/KeyB/KeyF; Ctrl/⌘+Backslash; Ctrl/⌘+Semicolon; Alt sempre null.
  - `shortcutLabel(id: PanelShortcut, isMac: boolean, layoutKey?: string): string` (`Ctrl+Shift+D` / `⌘⇧D`; per sideChat il tasto del layout se noto, es. `Ctrl+ò`, altrimenti `Ctrl+;`)
  - `useWorkspaceShortcuts(handlers: Record<PanelShortcut, () => void>, enabled: boolean): void` (ignora le scorciatoie senza Shift quando il focus è in input/textarea/contenteditable)
  - `WorkspacePanel` nuove props: `conversationId: string | null`, `chatChanges: ChatFileChange[]`, `onOpenSideChat: () => void`
- [ ] **Step 1: Test** `matchPanelShortcut`: ctrl+shift+KeyD → changes; meta+shift+KeyD con isMac → changes; ctrl+shift+KeyD con isMac → null; ctrl+Backslash → terminal; ctrl+Semicolon → sideChat; ctrl+alt+shift+KeyD → null; ctrl+KeyD (senza shift) → null. `shortcutLabel("terminal", false)` === `"Ctrl+\\"`; `shortcutLabel("changes", true)` === `"⌘⇧D"`.
- [ ] **Step 2:** `npx vitest run src/components/chat/workspace/shortcuts.test.ts` → FAIL.
- [ ] **Step 3: Implementare** `shortcuts.ts` → test PASS.
- [ ] **Step 4: Implementare le viste**:
  - `Launcher`: lista come lo screenshot (icona, nome, `+N` verde su Modifiche, scorciatoia a destra); Browser disattivato con "Solo app desktop" se manca il bridge.
  - `SandboxTerminalView`: stato da `useSandboxStatus`; non permesso → card upgrade (`/plans`) o messaggio "disattivato"; elenco comandi (etichetta Tu/AI, `$ comando`, righe stderr in rosso tenue, exit code, Stop per i comandi in corso); input in fondo con ↑/↓ cronologia; esecuzione con `sandboxClient.exec` + `pushSandboxEvent`; auto-scroll se in fondo.
  - `ChangesView`: totale `+N −M`; gruppi "Sandbox" (`sandboxClient.changes`, ricarica a fine di ogni comando e all'apertura) e "File della chat" (`chatChanges`); clic → diff (unificato colorato per sandbox; righe `ChangedLine` per la chat); binari → "binario".
  - `FilesView`: albero lazy della sandbox + anteprima testo; sotto, `OutputsView` esistente.
  - `BackgroundView`: `SessionsView` esistente + comandi sandbox con stato `background`/`running` (Stop).
- [ ] **Step 5: Rifare `WorkspacePanel`**: apertura su `launcher`; intestazione con titolo della vista, pulsante "torna al launcher", schermo intero, chiudi; Terminale = `TerminalView` (desktop) se c'è il bridge, altrimenti `SandboxTerminalView`; `environment` resta raggiungibile (dalla barra Riepilogo). In `ChatInterface`: `useWorkspaceShortcuts` → `openWorkspace(tab)` / side chat (`setSideChat({ source: <ultima risposta o "">, quote: "" })`); il pulsante esistente nell'intestazione apre il launcher.
- [ ] **Step 6:** `npm run typecheck`, `npm run lint`, test → PASS.
- [ ] **Step 7: Commit** `Chat workspace: launcher with shortcuts, sandbox terminal, changes, files, background views`.

### Task 8: Barra Riepilogo con sezioni riordinabili

**Files:**
- Create: `src/components/chat/workspace/summary-sections.ts`, `src/components/chat/workspace/SummarySidebar.tsx`
- Modify: `src/components/ChatInterface.tsx`, `src/lib/preference-keys.ts` (solo se si sceglie la sincronizzazione; altrimenti chiave locale documentata in `summary-sections.ts`)
- Test: `src/components/chat/workspace/summary-sections.test.ts`

**Interfaces:**
- Produces:
  - `type SummarySectionId = "environment" | "background" | "connectors" | "changes"`; `DEFAULT_SECTIONS: SummarySectionId[] = ["environment","background","connectors","changes"]`
  - `type SummaryLayout = { order: SummarySectionId[]; hidden: SummarySectionId[] }`
  - `parseLayout(raw: string | null): SummaryLayout` (scarta id sconosciuti, aggiunge in coda i mancanti, JSON rotto → default)
  - `moveSection(l, id, to: number): SummaryLayout`, `toggleHidden(l, id): SummaryLayout`, `resetLayout(): SummaryLayout`
  - chiave `localStorage`: `"agentcloud_chat_summary_layout"`
- [ ] **Step 1: Test**: `parseLayout(null)` → default; `parseLayout('{"order":["changes","x"],"hidden":["x"]}')` → order `["changes","environment","background","connectors"]`, hidden `[]`; `moveSection(default,"changes",0)` → changes in testa; `toggleHidden` due volte → invariato; JSON non valido → default.
- [ ] **Step 2:** `npx vitest run src/components/chat/workspace/summary-sections.test.ts` → FAIL.
- [ ] **Step 3: Implementare** `summary-sections.ts` → PASS.
- [ ] **Step 4: Implementare `SummarySidebar`** (colonna ~300px, solo `lg:`; sezioni come screenshot 2): Ambiente (stato sandbox, tempo rimasto, Spegni; sul desktop cartella e branch; "Dettagli" → vista `environment`), Attività in background (elenco vivo, clic → `background`), Connettori (riusare `RemoteConnectors` esportandolo da `EnvironmentView.tsx`), Modifiche (`+N −M`, clic → `changes`). Ogni sezione: maniglia drag (HTML5 DnD con `draggable`), menu con Sposta su/giù e Nascondi; in fondo "Personalizza" (mostra nascoste, ripristina).
- [ ] **Step 5:** in `ChatInterface` pulsante nell'intestazione (accanto a `PanelRight`) per aprire/chiudere la barra; stato aperto salvato in `localStorage`.
- [ ] **Step 6:** `npm run typecheck`, `npm run lint`, test → PASS.
- [ ] **Step 7: Commit** `Chat: summary sidebar with reorderable, hideable sections`.

### Task 9: Verifica completa e consegna

**Files:** nessuno nuovo (correzioni dove servono).

- [ ] **Step 1:** `npm run typecheck && npm run lint && npm test && npm run build` → tutto verde.
- [ ] **Step 2:** in locale con `AGENT_SANDBOX=on` in `.env.local` e credenziali Vercel (`vercel env pull` per `VERCEL_OIDC_TOKEN`, oppure `VERCEL_TOKEN`/`VERCEL_TEAM_ID`/`VERCEL_PROJECT_ID`): avviare il dev server con il Browser pane, accedere come admin, chiedere all'AI `crea hello.py che stampa ciao ed eseguilo`; verificare output in diretta, Modifiche `hello.py +1`, diff, File, comando scritto a mano, Stop, launcher e scorciatoie, riordino sezioni, tema chiaro/scuro. Senza credenziali Vercel: verificare almeno UI, stati "disattivato"/"upgrade" e annotare il limite.
- [ ] **Step 3:** avvisare l'utente prima del push: nuova variabile `AGENT_SANDBOX` (spenta = nessun effetto), nuova dipendenza `@vercel/sandbox`, servizio a consumo, verificare il piano Vercel; nessuno script SQL; nessun invio a utenti.
- [ ] **Step 4:** push su `main` dopo conferma.
