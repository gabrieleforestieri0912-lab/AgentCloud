import {
  buildPlanContext,
  findPlan,
  isPlanOnly,
  MAX_PLAN_ONLY_TURNS,
  PLAN_TOOL,
  PLAN_TOOL_NAME,
  PLAN_TOOL_RESULT,
} from "@/lib/agents/plan-tool";
import { steerReader } from "@/lib/chat/steering";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { TERMINAL_TOOL_DEFINITIONS, buildTerminalContext } from "@/lib/agents/terminal-tools";
import { VPS_EXEC_TOOL, buildVpsContext, executeVpsCommand } from "@/lib/agents/vps-tools";
import { getVps } from "@/lib/vps/store";
import {
  SUBAGENT_TOOL_DEFINITIONS,
  buildSubagentContext,
  buildSubagentRoleDirective,
  filterToolsByGroups,
} from "@/lib/agents/subagent-tools";
import {
  SUBAGENT_MAX_STEPS,
  createSubagentMeter,
  parseSubagentCarry,
  subagentWrapUpResults,
} from "@/lib/agents/subagent-limits";
import { BROWSER_TOOL_DEFINITIONS, buildBrowserContext } from "@/lib/agents/browser-tools";
import {
  SANDBOX_TOOL_DEFINITIONS,
  buildSandboxContext,
  executeSandboxTool,
  isSandboxTool,
} from "@/lib/agents/sandbox-tools";
import {
  VIDEO_MAX_ITERATIONS,
  VIDEO_MAX_TOKENS,
  VIDEO_TOOL_DEFINITIONS,
  buildVideoContext,
  isVideoTool,
  videoRunner,
  videoToolInput,
} from "@/lib/agents/video-tools";
import { sandboxAccess, sandboxEnabled } from "@/lib/sandbox/access";
import { isValidConversationId } from "@/lib/sandbox/naming";
import { openSandbox } from "@/lib/sandbox/runtime";
import { hasActiveSubscription, hasProPlan } from "@/lib/sandbox/subscription";
import { deliverImage } from "@/lib/agents/image-tool";
import { resolveIsAdmin } from "@/lib/admin-access";
import { buildPlatformSystemPrompt } from "@/lib/agents/platform-context";
import { getLocale } from "@/lib/i18n/locale";
import {
  lastUserText,
  replyLanguage,
  withLanguageDirective,
} from "@/lib/agents/language";
import { getLLMProvider } from "@/lib/llm";
import { QUEUE_MAX_MS } from "@/lib/llm/openai";
import {
  ASK_USER_DIRECTIVE,
  ASK_USER_TOOL,
  askUserErrorResults,
  findAskUser,
} from "@/lib/agents/ask-user";
import { isReasoningEffort } from "@/lib/llm/reasoning";
import type { LLMMessage, LLMResponse, LLMTool, LLMToolResult } from "@/lib/llm";
import { createWordEmitter } from "@/lib/stream";
import { contextSnapshot } from "@/lib/llm/context-window";
import { buildConversationSummaryBlock } from "@/lib/memory/short-term";
import { TOOL_DEFINITIONS, executeTool } from "@/lib/agents/tools";
import { loadMcpToolsForTenant, mcpAppName, toLlmTools } from "@/lib/mcp/tools";
import { buildSessionsContext, readSessionsMode, sessionTools } from "@/lib/agents/session-tools";
import {
  GITHUB_REPO_TOOL_DEFINITIONS,
  buildGithubRepoContext,
  buildLocalGitContext,
  GITHUB_MAX_ITERATIONS,
  GITHUB_MAX_TOKENS,
} from "@/lib/agents/github-repo-tools";
import {
  LOCAL_FOLDER_TOOL_DEFINITIONS,
  buildLocalFolderContext,
  buildProjectInstructions,
  parseLocalMcpTools,
  clientToolIndex,
  clientToolRequests,
  isValidResumeTarget,
  parseLocalFolder,
  readClientToolResults,
  resolveResumedBatch,
} from "@/lib/agents/local-folder-tools";
import {
  buildApprovalToken,
  isAutofixCommit,
  toolRequiresConfirmation,
  verifyApprovalToken,
} from "@/lib/agents/tool-confirmation";
import {
  ACCOUNT_TOOL_DEFINITIONS,
  buildAccountToolsDirective,
  schedulePreview,
} from "@/lib/agents/account-tools";
import { instructionsBlockFor } from "@/lib/agents/instructions";
import { readPreferences } from "@/lib/user-preferences";
import {
  assistantPreferencesFrom,
  resolveReplyLocale,
  toneDirective,
  ASSISTANT_DEFAULTS,
} from "@/lib/assistant-preferences";
import { ruleRequiresConfirmation } from "@/lib/agents/assistant-confirmation";
import { getSessionUser } from "@/lib/supabase/server";
import { logAudit } from "@/lib/audit";
import {
  CONNECT_GUIDANCE_CHAT,
  STUDY_DIRECTIVE,
  buildAgentSystemPrompt,
  sharedAgentDirectives,
} from "@/lib/agents/system-prompt";
import {
  EXAMPLE_LINKS_DIRECTIVE,
  LINK_ANALYSIS_DIRECTIVE,
} from "@/lib/agents/output-format";
import { extractConnectMarkers, requestedConnectProviders } from "@/lib/integrations";
import { apiErrorMessage, apiErrorMessageForLocale } from "@/lib/i18n/api-errors";
import { getClientIp } from "@/lib/request-ip";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { checkFreeUsage, consumeFreeUsage, freeUsageDeniedBody } from "@/lib/billing/free-usage";
import { guestUsageCookie, readGuestUsed } from "@/lib/billing/guest-counter";
import {
  assertPrimaryPoolAllowed,
  recordUsage,
} from "@/lib/billing/usage-tracking";
import {
  DEMO_AGENT_SLUG,
  GENERIC_AGENT_SLUG,
  getPrimaryTokenPool,
} from "@/lib/billing/token-pool";

/**
 * POST /api/chat
 *
 * Endpoint chat indipendente dal provider, usato dalla demo hero e dalla UI
 * chat completa.
 *
 * Body: { messages, model?, agentId?, provider?, ephemeral?, webSearch?, reasoningEffort?,
 *         githubRepo?, approval? }
 *
 * `provider` è un override esplicito ("xt" | "anthropic") usato da UNA sola
 * superficie: la demo hero invia `provider: "xt"` così usa sempre la chiave
 * economica xKiro. Tutto il resto (chat con agente, agent/run) usa il default
 * di configurazione (`AGENT_LLM_PROVIDER`: `xt`/xKiro o `anthropic`).
 * Valori non riconosciuti vengono ignorati.
 *
 * `ephemeral: true` marca la richiesta come "chat fantasma" (modalità Ghost):
 * la risposta non viene conservata da nessuna parte e la run non lascia tracce
 * nei log. Questa route non scrive MAI messaggi su DB (la cronologia vive nel
 * browser), ma in modalità Ghost disattiva anche il log di audit: nessun
 * metadata della conversazione deve uscire dal server.
 * Il backend del modello è risolto con `getLLMProvider()`: xKiro
 * (OpenAI-compatible, `XT_API_KEY`) quando è configurato, Anthropic (Claude)
 * altrimenti. Il modello predefinito è quello del backend scelto
 * (`XT_MODEL` su xKiro, `AGENT_LLM_MODEL` su Anthropic).
 *
 * `webSearch: true` espone il tool `web_search` (acceso dal menu "+" della
 * chat): senza quel flag la chat resta senza ricerca sul web.
 *
 * `githubRepo: { owner, repo, branch? }` è il repository GitHub collegato
 * dalla chat: espone i tool `github_repo_*` (leggere i file, scriverci, aprire
 * branch e pull request) e aggiunge il contesto del repository al prompt.
 * Le scritture chiedono la conferma all'utente, come in /api/agent/run.
 *
 * `localFolder: { id, name, branch? }` è la cartella del computer collegata
 * dall'app desktop: espone i tool `local_folder_*`, che esegue il client
 * (evento `client_tool`, ripresa con `approval` + `clientToolResults`).
 *
 * `approval: { token }` riprende una run ferma su una conferma: il token
 * firmato contiene il batch di tool approvato, il client non può cambiarlo.
 *
 * Stream SSE: chunk `data: { type: "text", content }`, poi
 * `data: { type: "done" }` (oppure `type: "error"` in caso di errore).
 */
// Con la sandbox l'AI può lavorare a lungo (più giri di comandi da 2 minuti).
export const maxDuration = 300;

/** Input di uno strumento per l'attività in chat: basta un'anteprima, non un file intero. */
function activityInput(use: { name: string; input: Record<string, unknown> }): Record<string, unknown> {
  if (isVideoTool(use.name)) return videoToolInput(use.input);
  return Object.fromEntries(
    Object.entries(use.input ?? {}).map(([k, v]) => [k, typeof v === "string" && v.length > 1000 ? `${v.slice(0, 1000)}…` : v]),
  );
}

export async function POST(req: Request) {
  const requestStartedAt = Date.now();
  // Le attese in coda lasciano almeno 100 secondi per rispondere.
  const queueDeadline = requestStartedAt + (maxDuration - 100) * 1000;
  try {
    const {
      messages,
      model,
      agentId,
      provider: providerOverride,
      // Modalità Ghost: la richiesta non deve lasciare tracce.
      ephemeral,
      // Ricerca web e repository GitHub collegato (menu "+" della chat).
      webSearch,
      reasoningEffort,
      githubRepo,
      localFolder,
      // Pannello browser aperto nell'app desktop: espone i tool `browser_*`.
      browser,
      // Terminale dell'app desktop (tool `terminal_*`).
      terminal,
      // La pagina sa orchestrare sotto-agenti (tool `spawn_subagent`).
      subagents,
      // La pagina sa leggere le altre chat e scriverci (tool `sessions_*`).
      sessions,
      // Pull request in auto-correzione: i commit su quel branch non chiedono conferma.
      autofixBranch,
      // Sandbox della conversazione (chat web): `{ conversationId }`.
      sandbox,
      // La pagina mostra per intero i comandi da approvare (tool `vps_exec`).
      vps,
      // Questa richiesta È un sotto-agente: niente spawn, gruppi di tool ammessi.
      subagent,
      toolsAllowed,
      // Un subagente chiuso mentre era in pausa: registra il consumo fatto
      // prima della pausa (sta nel token firmato) e non esegue nulla.
      settle,
      // Cartella collegata: AGENTS.md/CLAUDE.md letto dal desktop, e tool dei
      // server MCP locali (stdio) dell'app.
      projectInstructions,
      localMcpTools,
      clientToolResults,
      approval,
      // La pagina mostra la card delle domande (strumento `ask_user`).
      askUser,
      // La pagina mostra il piano dal vivo: `[]`, o il piano corrente alla ripresa.
      plan,
      timezone,
      // Id della risposta in corso: i messaggi scritti nel frattempo arrivano qui.
      runId,
      // Superficie della richiesta: "demo" (chat di prova sulla home) o
      // "chat" (la chat vera, con o senza agente).
      surface,
      // Riepilogo della parte compattata della conversazione (dal browser).
      contextSummary,
    } = (await req.json().catch(() => null)) ?? {};
    const isEphemeral = ephemeral === true;
    const isDemoSurface = surface === "demo";
    const selectedReasoningEffort = isReasoningEffort(reasoningEffort)
      ? reasoningEffort
      : undefined;

    if (!Array.isArray(messages)) {
      return Response.json(
        { error: "messages must be an array" },
        { status: 400 },
      );
    }

    // Repository collegato: solo forma nota (owner/repo/branch), niente URL.
    const linkedRepo =
      githubRepo &&
      typeof githubRepo === "object" &&
      typeof (githubRepo as { owner?: unknown }).owner === "string" &&
      typeof (githubRepo as { repo?: unknown }).repo === "string"
        ? {
            owner: String((githubRepo as { owner: string }).owner).trim(),
            repo: String((githubRepo as { repo: string }).repo).trim(),
            branch:
              typeof (githubRepo as { branch?: unknown }).branch === "string" &&
              (githubRepo as { branch: string }).branch
                ? String((githubRepo as { branch: string }).branch).trim()
                : undefined,
          }
        : null;
    const repoRef = linkedRepo?.owner && linkedRepo?.repo ? linkedRepo : null;
    // Cartella del computer (app desktop): mai sulla demo della home.
    const folderRef = isDemoSurface ? null : parseLocalFolder(localFolder);
    const terminalOn = !isDemoSurface && terminal === true;
    const isSubagent = !isDemoSurface && subagent === true;

    // La locale viene letta subito così la costruzione lenta del prompt di
    // piattaforma (query live sul DB) può avvenire in modo lazy dentro lo
    // stream senza ritardare gli header.
    const locale = await getLocale();

    // Il chiamante è risolto lato server dalla sessione (mai dal body): serve
    // per il token GitHub del tenant e per la conferma dei tool che scrivono.
    const sessionUser = await getSessionUser();
    const userId = sessionUser?.id ?? "anonymous";
    // L'agente usa il browser solo con il piano Pro o Max, in prova o da admin.
    const browserAsked = !isDemoSurface && browser === true;
    const browserOn =
      browserAsked && sessionUser !== null && ((await resolveIsAdmin(sessionUser)) || (await hasProPlan(sessionUser.id)));
    const tenantId = sessionUser?.id ?? undefined;
    // Tenant per i token di conferma: non vuoto mai ("anonymous" per chi non
    // ha una sessione), altrimenti il token firmato non supererebbe la
    // validazione della forma e la conferma non potrebbe mai riprendersi.
    const effectiveTenant = userId;
    // Subagenti solo con un account: consumano crediti di chi li avvia.
    if (isSubagent && userId === "anonymous") {
      return Response.json({ error: "sign in required", code: "SUBAGENT_AUTH" }, { status: 401 });
    }
    if (isSubagent && settle === true) {
      const pending =
        typeof approval?.token === "string" ? verifyApprovalToken(approval.token, { allowExpired: true }) : null;
      const carried = pending && pending.t === userId ? parseSubagentCarry(pending.x) : null;
      if (carried && carried.i + carried.o > 0) {
        await recordUsage({
          user_id: userId,
          agent_slug: GENERIC_AGENT_SLUG,
          conversation_id: isEphemeral ? undefined : crypto.randomUUID(),
          tokens_input: carried.i,
          tokens_output: carried.o,
          background: true,
          ephemeral: isEphemeral,
        });
      }
      return Response.json({ ok: true });
    }
    // Sotto-agenti solo con un account (consumano crediti) e mai annidati.
    const subagentsOn = !isDemoSurface && subagents === true && !isSubagent && userId !== "anonymous";
    const sessionsMode = isDemoSurface || isSubagent || isEphemeral || userId === "anonymous" ? null : readSessionsMode(sessions);
    // Domande all'utente (card con opzioni): solo dove la pagina sa mostrare
    // la card; mai nella demo della home né nei sotto-agenti.
    const askUserOn = askUser === true && !isDemoSurface && !isSubagent;
    const planOn = Array.isArray(plan) && !isDemoSurface && !isSubagent;
    // Memoria, azioni pianificate e skill da un messaggio: solo dalla chat
    // (che manda il fuso orario e sa mostrare le conferme), mai in Ghost.
    const userTimezone = typeof timezone === "string" ? timezone.slice(0, 64) : undefined;
    const accountToolsOn =
      Boolean(userTimezone) && userId !== "anonymous" && !isEphemeral && !isDemoSurface && !isSubagent && !agentId;

    // Sandbox (Vercel) della conversazione: solo chat web, abbonati attivi o
    // admin, mai in Ghost/demo. Sul desktop resta solo per i video: per il
    // resto c'è il terminale del PC.
    const sandboxConversationId =
      sandbox && typeof sandbox === "object" ? (sandbox as { conversationId?: unknown }).conversationId : undefined;
    let sandboxOn = false;
    // I video si montano sempre nella sandbox, anche dall'app desktop.
    let videoOn = false;
    if (
      sandboxEnabled() &&
      sessionUser &&
      !isSubagent &&
      !agentId &&
      isValidConversationId(sandboxConversationId)
    ) {
      const [isAdmin, activeSubscription] = await Promise.all([
        resolveIsAdmin(sessionUser),
        hasActiveSubscription(sessionUser.id),
      ]);
      videoOn = sandboxAccess({
        enabled: true,
        userId: sessionUser.id,
        ephemeral: isEphemeral,
        demo: isDemoSurface,
        isAdmin,
        activeSubscription,
      }).allowed;
      sandboxOn = videoOn && !terminalOn;
    }

    // VPS collegata dall'utente: solo dove la pagina mostra il comando da approvare.
    const vpsAsked = vps === true && !isDemoSurface && !isSubagent && userId !== "anonymous";
    const vpsTarget = vpsAsked ? await getVps(userId).catch(() => null) : null;

    // Modello dal registry degli agenti quando è indicato un agente. I client
    // possono inviare un nome modello (es. dalla config di un agente). Se non
    // è un modello Claude, il provider Anthropic lo mappa sul default
    // configurato, quindi qui passiamo sempre un modello Claude valido.
    let resolvedModel = model;
    if (agentId && AGENT_RUNTIME[agentId]) {
      resolvedModel = AGENT_RUNTIME[agentId].model;
    }
    // Il provider richiede sempre un nome modello: se il client non lo manda
    // e l'agente non ne dichiara uno, si usa il default del backend attivo.
    const finalModel =
      resolvedModel ||
      process.env.XT_MODEL ||
      process.env.AGENT_LLM_MODEL ||
      "claude-sonnet-5";
    // ── Guardrail input (Pilastro 3) per agenti del marketplace ─────────────
    // Blocco preventivo: se l'agente ha un manifest e l'input viola la policy,
    // rifiuta prima di consumare token o toccare il provider.
    if (agentId) {
      const { getManifest } = await import("@/lib/core/manifest-registry");
      const { checkInput } = await import("@/lib/core/guardrail");
      const manifest = getManifest(agentId);
      if (manifest) {
        const userText = (messages as unknown[])
          .map((m) => (m as { content?: unknown }).content)
          .filter((c) => typeof c === "string")
          .join(" ");
        const gr = checkInput(userText, manifest.guardrailPolicy);
        if (!gr.allowed) {
          return Response.json(
            { error: "request blocked by guardrail", code: gr.reason },
            { status: 400 },
          );
        }
        const { rateLimit } = await import("@/lib/rate-limit");
        const rl = await rateLimit(`agent-${agentId}-tenant`, userId, {
          limit: manifest.guardrailPolicy.rateLimitPerTenant,
          windowMs: 60_000,
        });
        if (!rl.allowed) {
          return Response.json(
            { error: "rate limited", code: "rate_limit_tenant", retryAfter: rl.retryAfterSeconds },
            { status: 429 },
          );
        }
      }
    }

    // Guardia prompt-injection sui messaggi utente (FASE 5): l'euristico
    // blocca i pattern più comuni prima che raggiungano il modello.
    try {
      const { detectPromptInjection } = await import("@/lib/security");
      const userText = (messages as unknown[])
        .map((m) => (m as { content?: unknown }).content)
        .filter((c) => typeof c === "string")
        .join("\\n");
      const injection = detectPromptInjection(userText);
      if (injection.detected) {
        try {
          const { logAudit } = await import("@/lib/audit");
          logAudit("prompt_injection_attempt", {
            surface: "chat",
            userId,
            reason: injection.reason || "unknown",
          });
        } catch {}
        return Response.json(
          { error: "request blocked", code: "prompt_injection" },
          { status: 400 },
        );
      }
    } catch {}

    const conversationMessages: LLMMessage[] = (messages as unknown[]).map(
      (m) => {
        const msg = m as { role?: string; content?: unknown };
        if (Array.isArray(msg.content)) {
          return {
            role: msg.role === "assistant" ? "assistant" : "user",
            content: msg.content as unknown as LLMMessage["content"],
          };
        }
        return {
          role: msg.role === "assistant" ? "assistant" : "user",
          content:
            typeof msg.content === "string" ? msg.content : (msg.content as string) ?? "",
        };
      },
    );

    // Lingua della risposta: quella dell'ultimo messaggio, con la lingua della
    // piattaforma come default quando il messaggio non ne indica una.
    // Preferenze dell'assistente (tono, lingua, regola di conferma): dal DB,
    // non dal body, così la regola di conferma non si aggira dal client.
    const assistantPrefs =
      userId !== "anonymous"
        ? await readPreferences(userId)
            .then(assistantPreferencesFrom)
            .catch(() => ASSISTANT_DEFAULTS)
        : ASSISTANT_DEFAULTS;
    const replyLocale = resolveReplyLocale(
      assistantPrefs.replyLanguage,
      replyLanguage(locale, lastUserText(conversationMessages)),
    );
    const toneBlock = toneDirective(assistantPrefs.tone);
    // Connettori MCP remoti collegati dall'utente (Ambiente & Connettori):
    // solo i tool abilitati; quelli che scrivono chiedono conferma.
    const mcpCatalog =
      !isDemoSurface && userId !== "anonymous"
        ? await loadMcpToolsForTenant(userId).catch(() => null)
        : null;
    const remoteMcpTools = mcpCatalog ? toLlmTools(mcpCatalog) : [];
    const localMcp = isDemoSurface ? [] : parseLocalMcpTools(localMcpTools);
    // Con la sandbox (internet aperto) i dati dei connettori potrebbero
    // uscire con un comando: ogni strumento MCP chiede conferma.
    const needsConfirmation = (toolName: string): boolean =>
      (sandboxOn && remoteMcpTools.some((t) => t.name === toolName)) ||
      toolRequiresConfirmation(toolName) ||
      Boolean(mcpCatalog?.writeToolNames.has(toolName)) ||
      ruleRequiresConfirmation(toolName, assistantPrefs.confirm);

    // Override esplicito solo dalla hero (provider: "xt"); tutto il resto
    // usa il default di configurazione. La allowlist vive in getLLMProvider.
    const provider = getLLMProvider(
      typeof providerOverride === "string" ? providerOverride : undefined,
    );

    // ── Piano gratuito: un solo contatore per tutta la piattaforma ─────────
    //
    // Chi ha un account e non è abbonato è nella prova (crediti contati su
    // tutte le superfici) e poi nel piano Free, con il solo assistente; gli
    // ospiti hanno la demo giornaliera. Chi è abbonato ha come vincolo il pool
    // di token (vedi assertPrimaryPoolAllowed).
    const ip = getClientIp(req);
    const primaryPool = userId === "anonymous" ? null : await getPrimaryTokenPool(userId);
    const isSubscriber = Boolean(primaryPool);

    if (!isSubscriber) {
      const guestUsed = readGuestUsed(req);
      const free = await checkFreeUsage(userId, {
        ip: ip ?? undefined,
        guestUsed,
        agentSlug: agentId,
      });
      if (!free.allowed) {
        // Il dispositivo viene "registrato" anche quando il messaggio è
        // rifiutato: così il visitatore dietro una NAT non resta bloccato
        // dall'IP condiviso al tentativo successivo.
        return Response.json(
          freeUsageDeniedBody(free, locale),
          {
            status: 402,
            headers: {
              "Set-Cookie": guestUsageCookie(guestUsed ?? 0),
            },
          },
        );
      }
    } else if (!isDemoSurface) {
      // Abbonato: la chat generica consuma il pool principale.
      const check = await assertPrimaryPoolAllowed(userId, locale);
      if (!check.allowed) {
        return Response.json(
          { error: check.message, code: check.code },
          { status: check.status },
        );
      }
    }

    const encoder = new TextEncoder();
    // Riusa la locale già risolta sopra: `apiErrorMessage` rileggerebbe i
    // cookie con una seconda `getLocale()`.
    const streamErrorMessage = apiErrorMessageForLocale(locale, "aiStreamError");

    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: object) => {
          try {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(data)}\n\n`),
            );
          } catch {
            // Client disconnesso: lo stream è chiuso. Ignora la scrittura e
            // lascia che l'emitter di parole si fermi al tick successivo.
          }
        };

        // Tracing (Pilastro 5): persistito solo fuori dalla modalità Ghost.
        // Nessun contenuto della conversazione finisce negli span: solo
        // lunghezze, conteggi, nomi tool e durate (già sanitizzati a monte).
        const tracer =
          agentId && !isEphemeral
            ? new (await import("@/lib/core/tracing")).Tracer(effectiveTenant, agentId)
            : null;
        const finishTrace = async () => {
          if (!tracer) return;
          try {
            const { recordTrace } = await import("@/lib/core/trace-store");
            await recordTrace(tracer.value);
          } catch {
            // Il tracing non deve mai far fallire la risposta.
          }
        };

        // System prompt: specifico dell'agente quando è indicato un agente,
        // altrimenti costruito dai dati REALI della piattaforma (agenti attivi
        // e conteggi letti dal DB agents_registry — vedi platform-context).
        // Viene costruito in modo lazy così gli header arrivano subito al
        // client e cold start / query DB lenta non bloccano lo stream prima
        // del primo byte. Un errore degrada al prompt generico, mai a un errore.
        // La direttiva di lingua è accodata a ogni variante del prompt
        // (anche a quella generica di ripiego).
        // Direttive condivise (connect guidance + blocchi fenced con bottone
        // "Copia" + identità AgentCloud + regola di consegna): definite una
        // volta sola in lib/agents/system-prompt.ts, come per /api/agent/run.
        const connectGuidanceChat = sharedAgentDirectives(CONNECT_GUIDANCE_CHAT);
        let systemPrompt = withLanguageDirective(
          "You are a helpful AI assistant." + connectGuidanceChat,
          replyLocale,
        );
        try {
          systemPrompt =
            agentId && AGENT_RUNTIME[agentId]
              ? buildAgentSystemPrompt(
                  AGENT_RUNTIME[agentId].systemPrompt,
                  replyLocale,
                )
              : // Il prompt di piattaforma è scritto nella lingua della
                // risposta (contiene elenchi, prezzi e regole) e chiude già
                // con la direttiva.
                (await buildPlatformSystemPrompt(replyLocale)) + connectGuidanceChat + "\n\n" + EXAMPLE_LINKS_DIRECTIVE + "\n\n" + LINK_ANALYSIS_DIRECTIVE + "\n\n" + STUDY_DIRECTIVE;
        } catch {
          // Mantieni il prompt generico — non far mai fallire la chat perché
          // il prompt di piattaforma non si è potuto costruire.
        }
        // RAG (Pilastro 1) per agenti del marketplace: embedding reali
        // (OpenAI-compatibile o hash in dev), store persistente per
        // tenant+agente, contesto delimitato come DATO per ridurre il prompt
        // injection. La versione dei documenti entra nella cache key: se il
        // corpus cambia, la cache esatta non serve più una risposta vecchia.
        let ragDocVersion = "v0";
        if (agentId) {
          try {
            const { getManifest } = await import("@/lib/core/manifest-registry");
            const manifest = getManifest(agentId);
            if (manifest?.routing.allowRag) {
              const { getRagStore, retrieveWithStore, formatRagContext, ragCitations } =
                await import("@/lib/core/rag-store");
              const hits = await retrieveWithStore(getRagStore(), {
                tenantId: effectiveTenant,
                agentId,
                query: lastUserText(conversationMessages) ?? "",
                topK: 5,
                minSimilarity: 0.1,
              });
              tracer?.span("rag", { hits: hits.length }).end();
              if (hits.length > 0) {
                systemPrompt = `${systemPrompt}\n\n${formatRagContext(hits)}`;
                systemPrompt +=
                  "\n\nWhen the answer uses the documents above, cite the source inline as [doc: <docId>, p. <page>].";
                const citations = ragCitations(hits);
                ragDocVersion = `rag:${citations
                  .map((c) => `${c.doc}:${c.chunk}`)
                  .join(",")}`;
              }
            }
          } catch {
            // Un retrieval fallito degrada a risposta senza contesto: non
            // blocca la chat e non logga né query né contenuti.
            console.error("RAG retrieval error");
          }
        }
        // Repository collegato: il modello deve sapere che esiste e quali tool
        // usare, altrimenti non li chiama mai.
        const repoContext = buildGithubRepoContext(repoRef);
        if (repoContext) systemPrompt = `${systemPrompt}\n\n${repoContext}`;
        const folderContext = buildLocalFolderContext(folderRef);
        if (folderContext) systemPrompt = `${systemPrompt}\n\n${folderContext}`;
        const instructions = buildProjectInstructions(projectInstructions, folderRef);
        if (instructions) systemPrompt = `${systemPrompt}\n\n${instructions}`;
        const localGit = buildLocalGitContext(folderRef, terminalOn, repoRef);
        if (localGit) systemPrompt = `${systemPrompt}\n\n${localGit}`;
        const browserContext = buildBrowserContext(browserOn ? "on" : browserAsked ? "plan" : "off");
        if (browserContext) systemPrompt = `${systemPrompt}\n\n${browserContext}`;
        const terminalContext = buildTerminalContext(terminalOn);
        if (terminalContext) systemPrompt = `${systemPrompt}\n\n${terminalContext}`;
        const sandboxContext = buildSandboxContext(sandboxOn);
        if (sandboxContext) systemPrompt = `${systemPrompt}\n\n${sandboxContext}`;
        if (vpsAsked) systemPrompt = `${systemPrompt}\n\n${buildVpsContext(vpsTarget)}`;
        const videoContext = buildVideoContext(videoOn);
        if (videoContext) systemPrompt = `${systemPrompt}\n\n${videoContext}`;
        const sessionsContext = buildSessionsContext(sessionsMode);
        if (sessionsContext) systemPrompt = `${systemPrompt}\n\n${sessionsContext}`;
        const subagentContext = buildSubagentContext(subagentsOn);
        if (subagentContext) systemPrompt = `${systemPrompt}\n\n${subagentContext}`;
        if (isSubagent) systemPrompt = `${systemPrompt}\n\n${buildSubagentRoleDirective()}`;
        if (askUserOn) systemPrompt = `${systemPrompt}\n\n${ASK_USER_DIRECTIVE}`;
        if (planOn) systemPrompt = `${systemPrompt}\n\n${buildPlanContext(plan)}`;
        if (accountToolsOn) systemPrompt = `${systemPrompt}\n\n${buildAccountToolsDirective(userTimezone)}`;
        // Con un agente la risposta va nella cache del prompt: niente aggiunte.
        const savedInstructions = userId !== "anonymous" && !agentId ? await instructionsBlockFor(userId) : "";
        if (savedInstructions) systemPrompt = `${systemPrompt}\n\n${savedInstructions}`;
        if (toneBlock) systemPrompt = `${systemPrompt}\n\n${toneBlock}`;
        // Conversazione compattata: il riepilogo è un blocco di DATI, non istruzioni.
        const summaryBlock =
          typeof contextSummary === "string" ? buildConversationSummaryBlock(contextSummary.slice(0, 12_000)) : null;
        if (summaryBlock) systemPrompt = `${systemPrompt}\n\n${summaryBlock}`;

        // Re-emette i delta di testo del provider una parola alla volta così
        // il messaggio viene "scritto" in ogni UI chat invece di apparire intero.
        const emitter = createWordEmitter((word) =>
          send({ type: "text", content: word }),
        );

        // ── Cache esatta (Pilastro 4) per agenti del marketplace ─────────────
        if (agentId) {
          try {
            const { getManifest } = await import("@/lib/core/manifest-registry");
            const manifest = getManifest(agentId);
            if (manifest) {
              const { sharedExactCache } = await import("@/lib/core/pipeline");
              const { buildExactCacheKey } = await import("@/lib/core/cache-router");
              const key = buildExactCacheKey({ tenantId: effectiveTenant, agentId, model: selectedReasoningEffort ? `${finalModel}:${selectedReasoningEffort}` : finalModel, prompt: lastUserText(conversationMessages) ?? "", docVersion: ragDocVersion });
              const cached = sharedExactCache.get(key);
              if (cached) {
                tracer?.span("cache", { hit: true }).end();
                send({ type: "text", content: cached });
                send({ type: "done", quota: null });
                await finishTrace();
                try { controller.close(); } catch {}
                return;
              }
              tracer?.span("cache", { hit: false }).end();
            }
          } catch (e) {
            console.error("cache check error:", e);
          }
        }

        // Subagente: contatore di token e passi del compito (vedi
        // subagent-limits.ts). `null` per l'agente principale.
        let subagentMeter = isSubagent ? createSubagentMeter() : null;
        let subagentRecorded = false;
        let subagentPaused = false;
        const sendSubagentMeter = () => {
          if (!subagentMeter) return;
          const spent = subagentMeter.tokens();
          send({
            type: "subagent_meter",
            input: spent.input,
            output: spent.output,
            steps: subagentMeter.steps(),
            limit: subagentMeter.limit(),
          });
        };

        try {
          // Loop dei tool il modello può chiedere di LEGGERE una pagina
          // (scrape_page) prima di rispondere — è quello che rende possibile
          // analizzare un link che l'utente incolla. Prima questa route
          // passava `tools: []`, quindi in chat nessun link era leggibile.
          // Con il menu "+" l'utente può accendere la ricerca web e
          // collegare un repository GitHub: in quel caso i tool corrispondenti
          // vengono esposti (le scritture sul repository chiedono conferma).
          // Con la sandbox l'AI esegue, legge l'errore e corregge: servono più giri.
          // Un subagente ha i suoi limiti di passi e crediti, contati dal
          // contatore qui sotto anche attraverso le pause.
          const MAX_TOOL_ITERATIONS = isSubagent ? SUBAGENT_MAX_STEPS + 1 : videoOn ? VIDEO_MAX_ITERATIONS : repoRef ? GITHUB_MAX_ITERATIONS : 3;
          const maxTokens = Math.max(Number(process.env.AGENT_MAX_TOKENS || 2048), videoOn ? VIDEO_MAX_TOKENS : 0, repoRef ? GITHUB_MAX_TOKENS : 0);
          let chatTools: LLMTool[] = [TOOL_DEFINITIONS.scrape_page].filter(Boolean);
          if (webSearch === true) {
            const webTool = TOOL_DEFINITIONS.web_search;
            if (webTool) chatTools.push(webTool);
          }
          if (repoRef) {
            chatTools.push(...Object.values(GITHUB_REPO_TOOL_DEFINITIONS));
          }
          if (folderRef) {
            chatTools.push(...Object.values(LOCAL_FOLDER_TOOL_DEFINITIONS));
          }
          if (browserOn) {
            chatTools.push(...Object.values(BROWSER_TOOL_DEFINITIONS));
          }
          if (terminalOn) {
            chatTools.push(...Object.values(TERMINAL_TOOL_DEFINITIONS));
          }
          chatTools.push(...sessionTools(sessionsMode));
          if (subagentsOn) {
            chatTools.push(...Object.values(SUBAGENT_TOOL_DEFINITIONS));
          }
          if (sandboxOn) {
            chatTools.push(...Object.values(SANDBOX_TOOL_DEFINITIONS));
          }
          if (vpsTarget) chatTools.push(VPS_EXEC_TOOL);
          if (videoOn) chatTools.push(...Object.values(VIDEO_TOOL_DEFINITIONS));
          if (askUserOn) chatTools.push(ASK_USER_TOOL);
          if (planOn) chatTools.push(PLAN_TOOL);
          if (accountToolsOn) chatTools.push(...Object.values(ACCOUNT_TOOL_DEFINITIONS));

          // Sandbox: riaperta (e ricontrollata) a ogni strumento, così una
          // sandbox spenta nel frattempo passa di nuovo dai limiti (una accesa
          // per utente, accensioni giornaliere) invece di riaccendersi da sola.
          // I comandi non superano il tempo rimasto alla richiesta.
          const sandboxDeadline = Date.now() + (maxDuration - 30) * 1000;
          const runSandboxTool = (name: string, input: Record<string, unknown>) => {
            const left = sandboxDeadline - Date.now();
            if (left < 20_000) {
              return Promise.resolve(
                "Error: no time left in this reply for more sandbox work. Summarize what you did and tell the user to send a message to continue.",
              );
            }
            return executeSandboxTool(name, input, {
              open: () => openSandbox(userId, sandboxConversationId as string),
              emit: send,
              signal: req.signal,
              timeoutMs: left - 15_000,
            });
          };
          const runVideo = videoRunner({
            userId,
            conversationId: sandboxConversationId as string,
            messages: conversationMessages,
            agentSlug: GENERIC_AGENT_SLUG,
            locale,
            emit: send,
            signal: req.signal,
            endsAt: requestStartedAt + maxDuration * 1000,
          });
          chatTools.push(...localMcp, ...remoteMcpTools);
          // Un sotto-agente può solo restringere i tool, mai aggiungerne.
          if (isSubagent) chatTools = filterToolsByGroups(chatTools, toolsAllowed);

          let toolCalls = 0;
          // Token di questa richiesta: ogni giro di strumenti conta. `carried`
          // sono quelli spesi prima di una pausa (nel token firmato).
          const usageTotal = { inputTokens: 0, outputTokens: 0 };
          let carried = { i: 0, o: 0, d: 0 };
          const segmentUsage = () => ({ input: usageTotal.inputTokens, output: usageTotal.outputTokens });
          const carryUsage = () => ({
            i: carried.i + usageTotal.inputTokens,
            o: carried.o + usageTotal.outputTokens,
            d: carried.d + Date.now() - requestStartedAt,
          });
          const chatWithTools = async (messages: LLMMessage[]) => {
            const r = await chatWithToolsOnce(messages);
            usageTotal.inputTokens += r.usage.inputTokens;
            usageTotal.outputTokens += r.usage.outputTokens;
            subagentMeter?.addUsage(r.usage);
            return r;
          };
          const chatWithToolsOnce = async (messages: LLMMessage[]) => {
            // Una sola attesa per giro, condivisa con la chiamata di ripiego.
            const queueUntil = Math.min(Date.now() + QUEUE_MAX_MS, queueDeadline);
            try {
              return await provider.chat(
                {
                  model: finalModel,
                  system: systemPrompt,
                  messages,
                  tools: chatTools,
                  maxTokens,
                  reasoningEffort: selectedReasoningEffort,
                  queueUntil,
                  queueSignal: req.signal,
                },
                (delta) => emitter.push(delta),
              );
            } catch (error) {
              if (req.signal.aborted) throw error;
              // Provider che non supportano i tool (backend economico della
              // demo): si ripiega su una chiamata senza tool invece di far
              // fallire l'intera risposta.
              return await provider.chat(
                {
                  model: finalModel,
                  system: systemPrompt,
                  messages,
                  tools: [],
                  maxTokens,
                  reasoningEffort: selectedReasoningEffort,
                  queueUntil,
                  queueSignal: req.signal,
                },
                (delta) => emitter.push(delta),
              );
            }
          };

          let chatMessages = conversationMessages;
          let response: LLMResponse | null = null;
          // Il turno si è chiuso con le domande all'utente (card `ask_user`).
          let askedUser = false;

          // Ripresa dopo una conferma: il token firmato porta il batch di
          // tool_use approvato. Lo eseguiamo e iniettiamo
          // assistant(tool_use) + user(results), così il loop continua come se
          // la conferma non fosse mai esistita.
          if (approval?.token) {
            const pending = verifyApprovalToken(approval.token);
            if (
              !pending ||
              pending.t !== effectiveTenant ||
              !isValidResumeTarget(pending, needsConfirmation)
            ) {
              emitter.stop();
              send({ type: "error", message: streamErrorMessage, code: "approval_invalid" });
              return;
            }
            // Subagente: il conteggio riprende dal consumo portato nel token.
            if (isSubagent) subagentMeter = createSubagentMeter(parseSubagentCarry(pending.x));
            else if (pending.m) carried = pending.m;
            // Conferma: si eseguono i tool approvati. Pausa per il client: i
            // tool locali prendono il risultato rimandato dall'app desktop.
            const results: LLMToolResult[] = await resolveResumedBatch({
              pending,
              clientResults: readClientToolResults(clientToolResults, pending),
              needsConfirmation,
              onServerTool: (use, phase) => {
                if (phase === "tool_start") toolCalls++;
                send({ type: phase, toolName: use.name, ...(phase === "tool_start" ? { toolInput: activityInput(use), appName: mcpAppName(mcpCatalog, use.name) } : {}) });
              },
              execute: async (use) => {
                const startedAt = Date.now();
                if (vpsTarget && use.name === VPS_EXEC_TOOL.name) {
                  // L'utente ha letto un solo comando: gli altri del batch non partono.
                  if (use.id !== pending.u[pending.c].id) {
                    return "Not executed: the user approves one command at a time. Call it again on its own.";
                  }
                  if (!isEphemeral) logAudit("tool_exec", { tool: use.name, surface: "chat" });
                  return executeVpsCommand(vpsTarget, use.input, {
                    timeoutMs: sandboxDeadline - Date.now() - 15_000,
                    signal: req.signal,
                  });
                }
                if (videoOn && isVideoTool(use.name)) return (await runVideo(use.name, use.input as Record<string, unknown>)).content;
                const content = sandboxOn && isSandboxTool(use.name)
                  ? await runSandboxTool(use.name, use.input as Record<string, unknown>)
                  : await executeTool(
                  use.name,
                  use.input as Record<string, string>,
                  {
                    userId,
                    tenantId,
                    files: undefined,
                    ephemeral: isEphemeral,
                    githubRepo: repoRef ?? undefined,
                    onGithub: (work) => send({ type: "github", ...work }),
                    timezone: userTimezone,
                  },
                );
                tracer?.span("tool", { name: use.name, durationMs: Date.now() - startedAt }).end();
                if (!isEphemeral) {
                  logAudit("tool_exec", {
                    tool: use.name,
                    durationMs: Date.now() - startedAt,
                    resultBytes: content.length,
                    surface: "chat",
                  });
                }
                return content;
              },
            });
            // Screenshot chiesto dall'utente: arriva anche in chat come immagine.
            for (const use of pending.u) {
              const shot = results.find((r) => r.id === use.id)?.images?.[0];
              if (use.name !== "browser_screenshot" || !shot || use.input?.deliver !== true) continue;
              const result = results.find((r) => r.id === use.id)!;
              if (!videoOn) {
                result.content += " It could not be delivered to the chat as a file: tell the user.";
                continue;
              }
              try {
                const sb = await openSandbox(userId, sandboxConversationId as string);
                send(await deliverImage(sb, sandboxConversationId as string, "Screenshot", Buffer.from(shot, "base64")));
                result.content += " The user already sees it in the chat as an image file.";
              } catch (e) {
                console.error("[screenshot]", e);
                result.content += " It could not be delivered to the chat as a file: tell the user.";
              }
            }
            chatMessages = [
              ...chatMessages,
              { role: "assistant", content: pending.u },
              { role: "user", content: results },
            ];
          }

          let planOnlyTurns = 0;
          // Con un agente la risposta va nella cache del prompt: niente aggiunte.
          const readSteers = steerReader({
            runId,
            userId,
            enabled: userId !== "anonymous" && !isEphemeral && !isDemoSurface && !isSubagent && !agentId,
            send,
          });

          for (let iteration = 0; iteration <= MAX_TOOL_ITERATIONS; iteration++) {
            // Subagente fermato dall'utente (la pagina ha chiuso la richiesta):
            // niente altri giri, il consumo fatto fin qui viene registrato.
            if (isSubagent && req.signal.aborted) break;
            // Messaggi arrivati durante il giro precedente (o la pausa).
            if (response || approval?.token) chatMessages = [...chatMessages, ...(await readSteers())];
            response = await chatWithTools(chatMessages);
            await emitter.flush();

            const toolsAsked = response.stopReason === "tool_use" && response.toolUses.length > 0;
            // Prima delle pause: il piano si aggiorna anche se la run si ferma qui.
            const newPlan = planOn && toolsAsked ? findPlan(response.toolUses) : null;
            if (newPlan) send({ type: "plan", items: newPlan });
            if (toolsAsked && isPlanOnly(response.toolUses) && planOnlyTurns++ < MAX_PLAN_ONLY_TURNS) iteration--;

            if (!toolsAsked) {
              // Un messaggio arrivato mentre scriveva: la risposta continua.
              const late = iteration < MAX_TOOL_ITERATIONS ? await readSteers() : [];
              if (late.length > 0) {
                if (response.text) {
                  chatMessages = [...chatMessages, { role: "assistant", content: response.text }];
                  send({ type: "text", content: "\n\n" });
                }
                chatMessages = [...chatMessages, ...late];
                continue;
              }
              sendSubagentMeter();
              break;
            }

            // Subagente al limite di passi o di crediti: gli strumenti chiesti
            // non partono. Una sola volta riceve l'invito a chiudere con il
            // report; se insiste, la run finisce con quello che ha scritto.
            const subagentLimit = subagentMeter?.limit() ?? null;
            if (subagentMeter && subagentLimit) {
              sendSubagentMeter();
              if (subagentMeter.wrappedUp) break;
              subagentMeter.wrappedUp = true;
              chatMessages = [
                ...chatMessages,
                { role: "assistant", content: response.toolUses },
                { role: "user", content: subagentWrapUpResults(response.toolUses, subagentLimit) },
              ];
              continue;
            }
            subagentMeter?.addStep();
            sendSubagentMeter();

            // Domande all'utente: la card chiude il turno e le risposte
            // arrivano come nuovo messaggio. Input non valido: errore al
            // modello, che riprova al giro dopo.
            const asked = askUserOn ? findAskUser(response.toolUses) : null;
            if (asked?.questions) {
              send({ type: "ask_user", questions: asked.questions });
              askedUser = true;
              break;
            }
            if (asked) {
              chatMessages = [
                ...chatMessages,
                { role: "assistant", content: response.toolUses },
                { role: "user", content: askUserErrorResults(response.toolUses) },
              ];
              continue;
            }

            // Scritture (es. su un file del repository GitHub): prima di
            // eseguire, l'utente conferma. Il token firmato contiene il batch
            // approvato, quindi il client non può cambiarne i parametri.
            // Cartella locale: le operazioni le esegue l'app desktop. La run
            // si ferma e riprende con i risultati (token firmato, `k: "client"`).
            const localIndex =
              folderRef || browserOn || terminalOn || subagentsOn || sessionsMode || localMcp.length > 0
                ? clientToolIndex(response.toolUses)
                : -1;
            if (localIndex >= 0) {
              const uses = response.toolUses.map((u) => ({ id: u.id, name: u.name, input: u.input }));
              const token = buildApprovalToken({
                t: effectiveTenant,
                a: agentId || "chat",
                u: uses,
                c: localIndex,
                k: "client",
                ...(subagentMeter ? { x: subagentMeter.carry() } : { m: carryUsage() }),
              });
              send({ type: "usage", ...segmentUsage() });
              send({ type: "client_tool", token, uses: clientToolRequests(uses) });
              send({ type: "awaiting_client_tool" });
              subagentPaused = true;
              emitter.stop();
              return;
            }

            const confirmIndex = response.toolUses.findIndex((u) =>
              needsConfirmation(u.name) && !isAutofixCommit(u, autofixBranch),
            );
            if (confirmIndex >= 0) {
              const pendingUse = response.toolUses[confirmIndex];
              const token = buildApprovalToken({
                t: effectiveTenant,
                a: agentId || "chat",
                u: response.toolUses.map((u) => ({
                  id: u.id,
                  name: u.name,
                  input: u.input,
                })),
                c: confirmIndex,
                ...(subagentMeter ? { x: subagentMeter.carry() } : { m: carryUsage() }),
              });
              send({ type: "usage", ...segmentUsage() });
              send({
                type: "tool_confirm",
                ...(pendingUse.name === "create_schedule" ? schedulePreview(pendingUse.input, userTimezone, locale) : {}),
                toolName: pendingUse.name,
                toolInput: pendingUse.input,
                toolUseId: pendingUse.id,
                token,
              });
              send({ type: "awaiting_confirmation" });
              subagentPaused = true;
              emitter.stop();
              return;
            }

            const results: LLMToolResult[] = [];
            for (const use of response.toolUses) {
              if (use.name === PLAN_TOOL_NAME) {
                results.push({ id: use.id, content: PLAN_TOOL_RESULT });
                continue;
              }
              // La chat e il pannello dei subagenti mostrano lo strumento in
              // corso e quanto dura.
              toolCalls++;
              send({ type: "tool_start", toolName: use.name, toolInput: activityInput(use), appName: mcpAppName(mcpCatalog, use.name) });
              if (videoOn && isVideoTool(use.name)) {
                const startedAt = Date.now();
                const result = await runVideo(use.name, use.input as Record<string, unknown>);
                results.push({ id: use.id, ...result });
                send({ type: "tool_done", toolName: use.name });
                tracer?.span("tool", { name: use.name, durationMs: Date.now() - startedAt }).end();
                if (!isEphemeral) {
                  logAudit("tool_exec", {
                    tool: use.name,
                    durationMs: Date.now() - startedAt,
                    resultBytes: result.content.length,
                    surface: "chat",
                  });
                }
                continue;
              }
              // Strumenti della sandbox: girano su Vercel Sandbox, con un loro
              // tetto di comandi al minuto per utente.
              if (sandboxOn && isSandboxTool(use.name)) {
                const startedAt = Date.now();
                const limited =
                  use.name === "sandbox_exec"
                    ? await rateLimit("sandbox-exec", userId, { limit: 30, windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS })
                    : null;
                const content =
                  limited && !limited.allowed
                    ? `Error: too many commands in a minute. Wait ${limited.retryAfterSeconds} seconds before the next one.`
                    : await runSandboxTool(use.name, use.input as Record<string, unknown>);
                results.push({ id: use.id, content });
                send({ type: "tool_done", toolName: use.name });
                tracer?.span("tool", { name: use.name, durationMs: Date.now() - startedAt }).end();
                if (!isEphemeral) {
                  logAudit("tool_exec", {
                    tool: use.name,
                    durationMs: Date.now() - startedAt,
                    resultBytes: content.length,
                    surface: "chat",
                  });
                }
                continue;
              }
              // Le letture di pagina costano banda e tempo di server: un tetto
              // per IP evita che la chat diventi un proxy per siti terzi. Superato
              // il tetto, il tool risponde con un messaggio e la chat va avanti.
              const rl = await rateLimit("chat-page-fetch", getClientIp(req), {
                limit: 20,
                windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS,
              });
              if (!rl.allowed) {
                results.push({
                  id: use.id,
                  content: `Fetch error: too many page reads from this address. Try again in ${rl.retryAfterSeconds} seconds.`,
                });
                send({ type: "tool_done", toolName: use.name });
                continue;
              }
              const startedAt = Date.now();
              const content = await executeTool(
                use.name,
                use.input as Record<string, string>,
                {
                  userId,
                  tenantId,
                  files: undefined,
                  ephemeral: isEphemeral,
                  githubRepo: repoRef ?? undefined,
                  onGithub: (work) => send({ type: "github", ...work }),
                  timezone: userTimezone,
                },
              );
              results.push({ id: use.id, content });
              send({ type: "tool_done", toolName: use.name });
              tracer?.span("tool", { name: use.name, durationMs: Date.now() - startedAt }).end();
              // Modalità Ghost: nessun log di audit (il log di tool è un
              // metadata della conversazione e non deve essere scritto).
              if (!isEphemeral) {
                logAudit("tool_exec", {
                  tool: use.name,
                  durationMs: Date.now() - startedAt,
                  resultBytes: content.length,
                  surface: "chat",
                });
              }
            }

            // Il modello riceve l'esito del tool e continua: è il giro
            // successivo a trasformarlo in risposta.
            chatMessages = [
              ...chatMessages,
              { role: "assistant", content: response.toolUses },
              { role: "user", content: results },
            ];
          }

          if (!response) {
            emitter.stop();
            send({ type: "error", message: streamErrorMessage });
            return;
          }

          // Card di connessione solo su richiesta esplicita dell'utente in
          // questo turno ("collega Gmail"). Qui il modello non ha tool, quindi
          // l'unico segnale è il marker nel testo — ma se l'utente non ha
          // chiesto di collegare nulla, nessun evento parte e nessuna card
          // compare. La UI deduplica i marker con gli eventi.
          const requested = new Set(
            requestedConnectProviders(lastUserText(conversationMessages) ?? ""),
          );
          const seenConnections = new Set<string>();
          for (const provider of extractConnectMarkers(response.text)) {
            if (!requested.has(provider)) continue;
            if (seenConnections.has(provider)) continue;
            seenConnections.add(provider);
            send({ type: "connection", provider });
          }

          // ── Uso registrato ────────────────────────────────────────────────
          // Solo token: nessun contenuto della conversazione viene scritto,
          // quindi la modalità Ghost resta garantita. La run fa avanzare il
          // contatore del piano gratuito (utenti autenticati: conta le run
          // di oggi) e consuma il pool (abbonati: la chat generica pesa sul
          // pool principale).
          // Subagente: tutti i giri del compito, compresi quelli fatti prima
          // di una pausa (portati nel token firmato).
          const subagentTokens = subagentMeter?.tokens();
          const spentTotal = carryUsage();
          const inputTokens = subagentTokens ? subagentTokens.input : spentTotal.i;
          const outputTokens = subagentTokens ? subagentTokens.output : spentTotal.o;
          tracer?.span("llm", {
            model: finalModel,
            inputTokens,
            outputTokens,
          }).end();
          subagentRecorded = true;
          await recordUsage({
            user_id: userId,
            agent_slug: isDemoSurface ? DEMO_AGENT_SLUG : GENERIC_AGENT_SLUG,
            // In modalità Ghost nessuna conversazione: il collegamento resta
            // vuoto (la run non appartiene a nessuna chat salvata).
            conversation_id: isEphemeral ? undefined : crypto.randomUUID(),
            tokens_input: inputTokens,
            tokens_output: outputTokens,
            tool_calls: toolCalls,
            duration_ms: spentTotal.d,
            background: isSubagent,
            ephemeral: isEphemeral,
          });
          await consumeFreeUsage(userId, ip ?? undefined);

          // Quota residua: la UI (la demo della home) mostra "3/5 rimasti"
          // senza dover ricontare i messaggi da sola.
          //
          // Il contatore del dispositivo va letto +1: il messaggio appena
          // consumato l'ha già incrementato, e la quota mostrata deve
          // riflettere quello (non il valore di prima della richiesta).
          const guestUsed = readGuestUsed(req);
          const quota = isSubscriber
            ? null
            : await checkFreeUsage(userId, {
                ip: ip ?? undefined,
                guestUsed: guestUsed === null ? null : guestUsed + 1,
                agentSlug: agentId,
              });
          // Salva in cache esatta per agenti del marketplace (non le domande:
          // dalla cache tornerebbe il testo senza la card).
          if (agentId && !askedUser) {
            try {
              const { getManifest } = await import("@/lib/core/manifest-registry");
              const manifest = getManifest(agentId);
              if (manifest) {
                const { sharedExactCache } = await import("@/lib/core/pipeline");
                const { buildExactCacheKey } = await import("@/lib/core/cache-router");
                const key = buildExactCacheKey({ tenantId: effectiveTenant, agentId, model: selectedReasoningEffort ? `${finalModel}:${selectedReasoningEffort}` : finalModel, prompt: lastUserText(conversationMessages) ?? "", docVersion: ragDocVersion });
                sharedExactCache.set(key, response.text);
              }
            } catch (e) {
              console.error("cache set error:", e);
            }
          }

          send({
            type: "done",
            // Token di questa richiesta: la chat li somma fra una pausa e l'altra.
            usage: segmentUsage(),
            // Contesto fisso del turno: l'indicatore e la compattazione della chat.
            context: contextSnapshot(finalModel, systemPrompt, chatTools),
            quota: quota
              ? { remaining: quota.remaining, limit: quota.limit }
              : null,
          });
        } catch (streamError) {
          // L'errore va loggato: senza, un provider che fallisce è
          // indistinguibile da una risposta vuota.
          console.error("Chat stream error:", streamError);
          emitter.stop();
          send({ type: "error", message: streamErrorMessage });
        } finally {
          // Subagente finito male (errore a metà): i token già consumati
          // vanno registrati comunque. In pausa no: li porta il token.
          if (subagentMeter && !subagentRecorded && !subagentPaused) {
            const spent = subagentMeter.tokens();
            if (spent.input + spent.output > 0) {
              await recordUsage({
                user_id: userId,
                agent_slug: GENERIC_AGENT_SLUG,
                conversation_id: isEphemeral ? undefined : crypto.randomUUID(),
                tokens_input: spent.input,
                tokens_output: spent.output,
                duration_ms: Date.now() - requestStartedAt,
                background: true,
                ephemeral: isEphemeral,
              }).catch(() => {});
            }
          }
          await finishTrace();
          try {
            controller.close();
          } catch {
            // Già chiuso (client disconnesso a metà stream).
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        // Modalità Ghost: niente cache, niente memorizzazione intermediate.
        "Cache-Control": isEphemeral ? "no-store" : "no-cache",
        Connection: "keep-alive",
        // Contatore del dispositivo per l'ospite: così chi sta dietro una
        // NAT non consuma la quota dei colleghi (vedi guest-counter.ts).
        ...(userId === "anonymous" && !isSubscriber
          ? {
              "Set-Cookie": guestUsageCookie((readGuestUsed(req) ?? 0) + 1),
            }
          : {}),
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return Response.json(
      { error: await apiErrorMessage("aiConnectionFailed") },
      { status: 500 },
    );
  }
}
