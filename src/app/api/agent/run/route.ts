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
import { getEnabledToolsForAgent } from "@/lib/agents/feature-flags";
import {
  ASK_USER_DIRECTIVE,
  ASK_USER_TOOL,
  askUserErrorResults,
  findAskUser,
} from "@/lib/agents/ask-user";
import {
  TOOL_DEFINITIONS,
  executeTool,
  normalizeConnectProvider,
} from "@/lib/agents/tools";
import {
  assertRunAllowed,
  recordUsageAndReportOverage,
} from "@/lib/billing/usage-tracking";
import { apiErrorMessageForLocale } from "@/lib/i18n/api-errors";
import { getLocale } from "@/lib/i18n/locale";
import { getLLMProvider } from "@/lib/llm";
import { QUEUE_MAX_MS } from "@/lib/llm/openai";
import { isReasoningEffort } from "@/lib/llm/reasoning";
import { lastUserText, replyLanguage } from "@/lib/agents/language";
import type { LLMMessage, LLMToolResult } from "@/lib/llm";
import { createWordEmitter } from "@/lib/stream";
import { AGENT_SETTINGS_DEFAULTS } from "@/lib/agents/agent-settings";
import { readAgentSettings } from "@/lib/agents/agent-settings-store";
import { agentNameDirective, buildAgentSystemPrompt } from "@/lib/agents/system-prompt";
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
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import {
  buildActionNotification,
  createAgentNotification,
} from "@/lib/agents/notifications";
import {
  incrementAnonymousFreeCount,
} from "@/lib/billing/free-limit";
import { checkFreeUsage, freeUsageDeniedBody } from "@/lib/billing/free-usage";
import { guestUsageCookie, readGuestUsed } from "@/lib/billing/guest-counter";
import { extractConnectMarkers, requestedConnectProviders } from "@/lib/integrations";
import { isMicrosoftTool as isMicrosoftToolName } from "@/lib/agents/microsoft-tools";
import { isOutlookTool as isOutlookToolName } from "@/lib/agents/outlook-tools";
import { isMicrosoftConnected, isOutlookConnected } from "@/lib/integrations/microsoft/tenant";
import {
  buildApprovalToken,
  isAutofixCommit,
  toolRequiresConfirmation,
  verifyApprovalToken,
} from "@/lib/agents/tool-confirmation";
import { logAudit } from "@/lib/audit";
import {
  buildSubagentContext,
  buildSubagentRoleDirective,
  subagentToolsForAgent,
} from "@/lib/agents/subagent-tools";
import {
  SUBAGENT_MAX_STEPS,
  createSubagentMeter,
  parseSubagentCarry,
  subagentWrapUpResults,
} from "@/lib/agents/subagent-limits";
import { skillEvent } from "@/lib/skills/event";
import { logSkillActivations, prepareSkillsForRun } from "@/lib/skills/installed";
import { loadMcpToolsForTenant, mcpAppName, toLlmTools } from "@/lib/mcp/tools";
import { buildSessionsContext, readSessionsMode, sessionTools } from "@/lib/agents/session-tools";
import {
  GITHUB_REPO_TOOL_DEFINITIONS,
  buildGithubRepoContext,
  GITHUB_MAX_TOKENS,
} from "@/lib/agents/github-repo-tools";
import {
  LOCAL_FOLDER_TOOL_DEFINITIONS,
  buildLocalFolderContext,
  clientToolIndex,
  clientToolRequests,
  isValidResumeTarget,
  parseLocalFolder,
  readClientToolResults,
  resolveResumedBatch,
} from "@/lib/agents/local-folder-tools";
import {
  ShortTermMemory,
  buildConversationSummaryBlock,
  llmMessageText,
  shortTermEntryFromLlmMessage,
} from "@/lib/memory/short-term";
import { createLlmConversationSummarizer } from "@/lib/memory/summarizer";
import { contextSnapshot, contextWindowFor } from "@/lib/llm/context-window";
import { serverShortTermMemoryNeeded } from "@/lib/chat/compaction";
import { estimateTokens } from "@/lib/memory/similarity";
import { resolveMemoryConfig } from "@/lib/memory/config";
import { ingestConversationMemory } from "@/lib/memory/ingest";
import { buildMemoryBlock } from "@/lib/memory/prompt";
import {
  getMemoryExtractor,
  getMemoryService,
} from "@/lib/memory/runtime";
import {
  anonymousSubjectId,
  createScope,
  isValidAnonSessionId,
} from "@/lib/memory/scope";
import type { MemoryMessage } from "@/lib/memory/types";
import { CREATE_MAX_TOKENS, CREATE_MODE_GUIDANCE } from "@/lib/agents/create-mode";
import {
  VIDEO_AGENTS,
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
import { hasActiveSubscription, hasProPlan } from "@/lib/sandbox/subscription";
import { BROWSER_TOOL_DEFINITIONS, buildBrowserContext } from "@/lib/agents/browser-tools";

/** Il render di un video può occupare quasi tutta la risposta. */
export const maxDuration = 300;

const DEFAULT_MAX_TOKENS = Number(process.env.AGENT_MAX_TOKENS || 4096);
const DEFAULT_MAX_ITERATIONS = 10;
// BETA BYPASS: higher limits for beta_tester/internal_qa
const BETA_MAX_TOKENS = 16384;
const BETA_MAX_ITERATIONS = 25;

// Rate limit per i chiamanti anonimi in anteprima (pagine pubbliche / embed).
// Due livelli: un filtro burst in memoria economico (per istanza) e il limite
// distribuito autoritativo via Supabase (vale tra tutte le istanze).
const ANON_LIMIT_MAX = Number(process.env.AGENT_ANON_RATE_LIMIT || 30);
const ANON_LIMIT_WINDOW_MS = RATE_LIMIT_WINDOWS.MINUTE_MS;
const anonBuckets = new Map<string, number[]>();

function isAnonRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - ANON_LIMIT_WINDOW_MS;
  const hits = (anonBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (hits.length >= ANON_LIMIT_MAX) {
    anonBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  anonBuckets.set(ip, hits);
  return false;
}

/**
 * POST /api/agent/run
 *
 * Body: { agentId, messages, files? }
 *
 * Motore di esecuzione degli agenti: risponde in SSE e gestisce il loop
 * modello→strumenti fino a MAX_ITERATIONS. Il chiamante è risolto lato server
 * dalla sessione Supabase, mai dal corpo della richiesta. Gli utenti loggati
 * passano dai controlli abbonamento + limite mensile; i chiamanti anonimi
 * (pagine pubbliche / embed) sono ammessi come anteprima ma senza quota.
 *
 * Il backend del modello è scelto con `getLLMProvider()`: xKiro
 * (OpenAI-compatible, `XT_API_KEY`) quando `AGENT_LLM_PROVIDER=xt|xkiro`
 * o quando è presente una chiave xKiro, Anthropic (Claude) altrimenti.
 */
export async function POST(req: Request) {
  const requestStartedAt = Date.now();
  // Le attese in coda, sommate su tutti i giri, lasciano almeno 100 secondi per rispondere.
  const queueDeadline = requestStartedAt + (maxDuration - 100) * 1000;
  const locale = await getLocale();

  let body: {
    agentId?: string;
    messages?: unknown;
    files?: unknown;
    /** Ripresa dopo la conferma di un tool che modifica contenuto esistente. */
    approval?: { token?: string };
    /**
     * Modalità Ghost (chat incognito): la run non deve lasciare tracce.
     * Messaggi, titolo, file, embedding e notifiche non vengono salvati;
     * restano solo i contatori di consumo (token) per quota e fatturazione.
     */
    ephemeral?: boolean;
    /** Repository GitHub collegato dalla chat (menu "+"): owner/repo/branch. */
    githubRepo?: { owner?: string; repo?: string; branch?: string };
    /**
     * Cartella del computer collegata dall'app desktop (menu "+"): id opaco,
     * nome e branch git. Espone i tool `local_folder_*`, eseguiti dal client.
     */
    localFolder?: unknown;
    /** Risultati delle operazioni locali, alla ripresa dopo `client_tool`. */
    clientToolResults?: unknown;
    /** Estensione del browser: l'agente lavora sulla pagina accanto (tool `browser_*`). */
    browser?: "extension";
    /** Ricerca web accesa dal menu "+": espone il tool `web_search`. */
    webSearch?: boolean;
    /** Effort selezionato dall'utente nel composer chat. */
    reasoningEffort?: unknown;
    /**
     * Sessione del widget anonimo (pagina pubblica / embed).
     *
     * Generata dal client e stabile nel localStorage del visitatore: senza
     * un soggetto stabile la memoria anonima sarebbe condivisa da chiunque,
     * con una sessione resta isolata come un utente. Il server non si
     * fida del valore: lo valida nella forma, e al visitatore autenticato
     * lo ignora.
     */
    anonSessionId?: string;
    /** Pagina /create: istruzioni di design e budget di token più alto. */
    createMode?: boolean;
    /**
     * Chat di AgentCloud: il browser compatta da sé la conversazione e manda
     * il riepilogo della parte compattata. Con uno dei due la memoria a breve
     * termine del server non si usa (rifarebbe il riepilogo a ogni messaggio).
     */
    contextSummary?: string;
    clientCompaction?: boolean;
    /** La pagina mostra la card delle domande (strumento `ask_user`). */
    askUser?: boolean;
    /** Fuso orario del browser: lo manda solo la chat. */
    timezone?: unknown;
    /** La pagina mostra il piano dal vivo: `[]`, o il piano corrente alla ripresa. */
    plan?: unknown;
    /** Id della risposta in corso: i messaggi scritti nel frattempo arrivano qui. */
    runId?: unknown;
    /** La pagina sa orchestrare i subagenti (strumento `spawn_subagent`). */
    subagents?: boolean;
    /** La pagina sa leggere le altre chat e scriverci (strumenti `sessions_*`). */
    sessions?: unknown;
    /** Pull request in auto-correzione: i commit su quel branch non chiedono conferma. */
    autofixBranch?: string;
    /** Questa richiesta È un subagente: copia dello stesso agente, con limiti. */
    subagent?: boolean;
    /** Conversazione con la sandbox: serve agli agenti che montano video. */
    sandbox?: { conversationId?: unknown };
  };
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: apiErrorMessageForLocale(locale, "invalidJson") },
      { status: 400 },
    );
  }

  const { agentId, messages, files, approval, ephemeral, githubRepo, localFolder, clientToolResults, webSearch, reasoningEffort, anonSessionId, createMode, contextSummary, clientCompaction } = body;
  // Subagente: una copia dello stesso agente avviata dall'agente principale.
  const isSubagent = body.subagent === true;
  // Domande all'utente: solo dalla chat che sa mostrare la card, mai da un
  // subagente (lavora in background, nessuno gli risponderebbe).
  const askUserOn = body.askUser === true && !isSubagent;
  const planOn = Array.isArray(body.plan) && !isSubagent;
  const selectedReasoningEffort = isReasoningEffort(reasoningEffort)
    ? reasoningEffort
    : undefined;
  // Modalità Ghost: nessuna persistenza della conversazione.
  const isEphemeral = ephemeral === true;
  const userTimezone = typeof body.timezone === "string" ? body.timezone.slice(0, 64) : undefined;

  if (!agentId || !Array.isArray(messages)) {
    return Response.json(
      { error: apiErrorMessageForLocale(locale, "missingAgentOrMessages") },
      { status: 400 },
    );
  }

  const config = AGENT_RUNTIME[agentId];
  if (!config) {
    return Response.json(
      { error: apiErrorMessageForLocale(locale, "agentNotFound") },
      { status: 404 },
    );
  }

  // Risolve il chiamante dalla sessione autenticata (mai fidarsi del body).
  // Le API key `ack_…` (scope per-agente) sono accettate SOLO qui e su
  // /api/v1/run: lo scope è enforced (403 su mismatch) così una key legata
  // a un agente non può agire su altri agenti o sull'account.
  let sessionUser = await getSessionUser();
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!sessionUser && bearerToken.length > 20) {
    try {
      const { isApiKey, isPat, resolveBearerCredential } = await import("@/lib/supabase/pat");
      if (isApiKey(bearerToken) || isPat(bearerToken)) {
        const cred = await resolveBearerCredential(bearerToken);
        if (cred) {
          if (cred.scopeAgent && cred.scopeAgent !== agentId) {
            return Response.json(
              { error: apiErrorMessageForLocale(locale, "keyScopeMismatch"), code: "KEY_SCOPE_MISMATCH" },
              { status: 403 },
            );
          }
          sessionUser = cred.user;
        }
      }
    } catch {
      // fallback silenzioso → anonymous
    }
  }
  const userId = sessionUser?.id ?? "anonymous";
  // Subagenti solo con un account: consumano i crediti di chi li avvia.
  if (isSubagent && userId === "anonymous") {
    return Response.json({ error: "sign in required", code: "SUBAGENT_AUTH" }, { status: 401 });
  }
  // L'agente principale può delegare; un subagente non ne crea altri.
  const subagentsOn = body.subagents === true && !isSubagent && userId !== "anonymous";

  // Stato admin: email di sessione in whitelist OPPURE `profiles.role = 'admin'`.
  // Deriva sempre dalla sessione verificata dal server e mai dal body, quindi
  // non può essere falsificato dalla waitlist pubblica. (Questo controllo
  // terminava con `|| true`, quindi era sempre vero: ogni chiamante, anche
  // anonimo, saltava i limiti di utilizzo e di fatturazione.)
  const isAdmin = await resolveIsAdmin(sessionUser);

  // BETA BYPASS: beta_tester/internal_qa get unlimited tokens and iterations
  let isBeta = false;
  if (process.env.ENABLE_WAITLIST_BETA_BYPASS === "true" && sessionUser) {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const admin = createAdminClient();
    if (admin) {
      const { data: profile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", sessionUser.id)
        .maybeSingle();
      isBeta = profile?.role === "beta_tester" || profile?.role === "internal_qa";
    }
  }
  // Modalità Crea solo per chi ha fatto login: gli anonimi restano al budget base.
  const isCreateMode = createMode === true && Boolean(sessionUser);
  // Video: gli agenti di marketing li montano nella sandbox della chat, con le
  // stesse regole d'accesso (abbonati attivi o admin, mai in Ghost).
  const videoChat = body.sandbox?.conversationId;
  const videoOn =
    sandboxEnabled() &&
    Boolean(sessionUser) &&
    !isSubagent &&
    VIDEO_AGENTS.includes(agentId) &&
    isValidConversationId(videoChat) &&
    sandboxAccess({
      enabled: true,
      userId,
      ephemeral: isEphemeral,
      demo: false,
      isAdmin,
      activeSubscription: await hasActiveSubscription(userId),
    }).allowed;
  const MAX_TOKENS = Math.max(
    isBeta ? BETA_MAX_TOKENS : DEFAULT_MAX_TOKENS,
    isCreateMode ? CREATE_MAX_TOKENS : 0,
    videoOn ? VIDEO_MAX_TOKENS : 0,
    githubRepo ? GITHUB_MAX_TOKENS : 0,
  );
  // Un subagente ha un tetto suo: i passi del compito, più il giro in cui
  // gli si chiede di chiudere e quello del report (vedi subagent-limits.ts).
  const MAX_ITERATIONS = isSubagent
    ? SUBAGENT_MAX_STEPS + 2
    : isBeta
      ? BETA_MAX_ITERATIONS
      : videoOn
        ? VIDEO_MAX_ITERATIONS
        : DEFAULT_MAX_ITERATIONS;

  const tenantId = sessionUser?.id ?? undefined;

  // Applica i limiti abbonamento + piano per gli utenti reali (saltati per gli
  // anonimi e per gli admin, che hanno accesso completo e illimitato).
  const check = await assertRunAllowed(userId, agentId, locale, isAdmin);
  const ipForFree = getClientIp(req);

  // Piano gratuito per chi non ha abbonamento attivo: prova di 7 giorni per
  // chi ha un account, demo giornaliera per gli ospiti. Admin e beta bypassano. Gli abbonati attivi non
  // passano da qui.
  //
  // `enforceFree` vive fuori dal blocco: serve anche dopo, per impostare il
  // cookie del contatore del dispositivo all'ospite.
  let enforceFree = false;
  if (!isAdmin && !isBeta) {
    if (userId === "anonymous") {
      enforceFree = true;
    } else if (
      !check.allowed &&
      (check.code === "NOT_SUBSCRIBED" ||
        check.code === "SUBSCRIPTION_INACTIVE" ||
        check.code === "SUBSCRIPTION_EXPIRED")
    ) {
      enforceFree = true;
    }

    if (enforceFree) {
      // Contatore unico del piano gratuito: per gli ospiti si tiene il più
      // generoso fra IP e dispositivo (chi sta dietro una NAT non paga per i
      // colleghi), per gli autenticati la prova o il piano Free.
      const free = await checkFreeUsage(userId, {
        ip: ipForFree ?? undefined,
        guestUsed: readGuestUsed(req),
        agentSlug: agentId,
      });
      if (!free.allowed) {
        return Response.json(
          freeUsageDeniedBody(free, locale),
          { status: 402 },
        );
      }
    } else if (!check.allowed) {
      return Response.json(
        { error: check.message, code: check.code },
        { status: check.status },
      );
    }
  } else if (!check.allowed) {
    return Response.json(
      { error: check.message, code: check.code },
      { status: check.status },
    );
  }

  // Throttle dei chiamanti anonimi in anteprima: prima il filtro burst per
  // istanza, poi il limite distribuito (autoritativo tra tutte le istanze).
  if (userId === "anonymous") {
    const ip = ipForFree;
    const burstLimited = isAnonRateLimited(ip);
    const distributed = await rateLimit("agent-run-anon", ip, {
      limit: ANON_LIMIT_MAX,
      windowMs: ANON_LIMIT_WINDOW_MS,
    });
    if (burstLimited || !distributed.allowed) {
      return Response.json(
        {
          error: apiErrorMessageForLocale(locale, "rateLimited"),
          code: "RATE_LIMITED",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(distributed.retryAfterSeconds),
          },
        },
      );
    }
  }

  // Tenant effettivo per i tool: stessa regola di `resolveTenant` in
  // integration-tools (utente autenticato, altrimenti tenant condiviso).
  // Non è mai vuoto: il token di conferma dei tool contiene il tenant e un
  // tenant vuoto non passerebbe la validazione della forma.
  const effectiveTenant = userId !== "anonymous" ? userId : "anonymous";

  // Repository GitHub collegato dalla chat (menu "+"): il modello ci lavora
  // con i tool `github_repo_*`. Solo forma nota: niente URL, niente percorsi.
  const repoRef =
    githubRepo &&
    typeof githubRepo.owner === "string" &&
    githubRepo.owner.trim() &&
    typeof githubRepo.repo === "string" &&
    githubRepo.repo.trim()
      ? {
          owner: githubRepo.owner.trim(),
          repo: githubRepo.repo.trim(),
          branch:
            typeof githubRepo.branch === "string" && githubRepo.branch.trim()
              ? githubRepo.branch.trim()
              : undefined,
        }
      : null;

  // Cartella locale collegata dall'app desktop: i tool `local_folder_*` li
  // esegue il client (il server non vede il disco dell'utente).
  const folderRef = parseLocalFolder(localFolder);

  // Pagina accanto all'estensione: stessa regola del browser in chat (Pro, Max, prova o admin).
  const browserAsked = body.browser === "extension" && !isSubagent;
  const browserOn = browserAsked && sessionUser !== null && (isAdmin || (await hasProPlan(sessionUser.id)));

  // Rispetta i feature flag: espone solo gli strumenti abilitati per l'agente.
  let enabledToolNames = getEnabledToolsForAgent(agentId);

  // Normalizza i messaggi in ingresso nella forma condivisa LLMMessage.
  // Il client invia stringhe oppure blocchi vision [{type:"text"...},{type:"image"...}] per l'ultimo messaggio.
  const initialMessages: LLMMessage[] = (messages as unknown[]).map((m) => {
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
        typeof msg.content === "string"
          ? msg.content
          : (msg.content as string) ?? "",
    };
  });

  // Lingua della risposta: quella dell'ultimo messaggio dell'utente, con la
  // lingua della piattaforma come default (vedi `language.ts`). Decisa qui e
  // non dal modello, che ha negli strumenti e nel prompt esempi in italiano.
  const replyLocale = replyLanguage(locale, lastUserText(initialMessages));

  // Queste tre attese sono indipendenti tra loro: una sola andata/ritorno in
  // parallelo invece di tre in sequenza, così la risposta parte prima.
  //  - connessioni Microsoft/Outlook: i tool si espongono solo se il provider è
  //    collegato (su un provider non collegato restituirebbero solo un errore
  //    e sposterebbero peso nel contesto del modello — stessa logica delle
  //    liste per agente);
  //  - competenze (progressive disclosure): nel system prompt finisce solo
  //    l'indice (nome + descrizione + rischio); il corpo della SKILL.md entra
  //    nel contesto solo se la richiesta corrisponde a una description. Vedi
  //    `lib/skills/runtime.ts` e `lib/skills/installed.ts`.
  //  - memoria a lungo termine: i fatti più rilevanti per la richiesta
  //    entrano nel prompt come blocco `<memoria>`. Se la memoria non è
  //    disponibile la richiesta va avanti senza (fail-safe).
  //
  // La configurazione è per tenant: il flag `memory_enabled` e i parametri
  // arrivano dalla configurazione del tenant per quell'agente (default del
  // progetto quando non c'è un override).
  //
  // Per un utente autenticato il soggetto è l'utente stesso. Per un
  // visitatore anonimo il soggetto è la sessione del widget (`anon:<id>`).
  // Senza una sessione valida l'anonimo non ha memoria: una memoria senza
  // soggetto sarebbe condivisa da chiunque, e non farla è più sicuro.
  const anonSubject =
    userId === "anonymous" &&
    typeof anonSessionId === "string" &&
    isValidAnonSessionId(anonSessionId)
      ? anonymousSubjectId(anonSessionId)
      : null;
  const memoryScope =
    userId !== "anonymous"
      ? createScope(userId, agentId, userId)
      : anonSubject
        ? createScope("anonymous", agentId, anonSubject)
        : null;
  const userText = lastUserText(initialMessages) ?? "";
  // Guardia prompt-injection sui messaggi utente (FASE 5).
  try {
    const { detectPromptInjection } = await import("@/lib/security");
    const injection = detectPromptInjection(userText);
    if (injection.detected) {
      try {
        logAudit("prompt_injection_attempt", {
          surface: "agent-run",
          userId,
          agentId,
          reason: injection.reason || "unknown",
        });
      } catch {}
      return Response.json(
        { error: "request blocked", code: "prompt_injection" },
        { status: 400 },
      );
    }
  } catch {}
  const [microsoftConnected, outlookConnected, skillsRun, memoryRuntime, assistantPrefs, savedInstructions, agentSettings] =
    await Promise.all([
      isMicrosoftConnected(effectiveTenant),
      isOutlookConnected(effectiveTenant),
      prepareSkillsForRun({
        accountId: userId !== "anonymous" ? userId : null,
        agentSlug: agentId,
        // `lastUserText` può tornare undefined (nessun messaggio utente): in
        // quel caso non c'è nulla su cui abbinare una skill.
        userText,
      }),
      memoryScope
        ? getMemoryService(agentId, memoryScope.tenantId)
            .then(async (runtime) => ({
              config: runtime.config,
              hits: runtime.config.enabled
                ? await runtime.service.search(memoryScope, userText, {
                    limit: runtime.config.retrievalK,
                  })
                : [],
            }))
            .catch(() => null)
        : Promise.resolve(null),
      // Preferenze dell'assistente (tono, lingua, regola di conferma): lette
      // dal DB e non dal body, così la regola di conferma non si aggira.
      userId !== "anonymous"
        ? readPreferences(userId)
            .then(assistantPreferencesFrom)
            .catch(() => ASSISTANT_DEFAULTS)
        : Promise.resolve(ASSISTANT_DEFAULTS),
      userId !== "anonymous" ? instructionsBlockFor(userId) : Promise.resolve(""),
      userId !== "anonymous" ? readAgentSettings(userId, agentId) : Promise.resolve(AGENT_SETTINGS_DEFAULTS),
    ]);
  const effectiveReplyLocale = resolveReplyLocale(assistantPrefs.replyLanguage, replyLocale);
  const toneBlock = toneDirective(assistantPrefs.tone);
  const nameBlock = agentNameDirective(agentSettings.customName);
  const memoryConfig = memoryRuntime?.config ?? resolveMemoryConfig(agentId);
  // Blocco di memoria per il prompt. `null` quando non c'è niente da
  // ricordare: un blocco vuoto sarebbe solo rumore.
  const memoryBlock = buildMemoryBlock(memoryRuntime?.hits ?? [], {
    tokenBudget: memoryConfig.tokenBudget,
  });
  if (!microsoftConnected) {
    enabledToolNames = enabledToolNames.filter((t) => !isMicrosoftToolName(t));
  }
  if (!outlookConnected) {
    enabledToolNames = enabledToolNames.filter((t) => !isOutlookToolName(t));
  }
  const enabledTools = enabledToolNames
    .map((tool) => TOOL_DEFINITIONS[tool])
    .filter(Boolean);

  // Tool del repository GitHub collegato: sono dinamici come i tool MCP,
  // perché dipendono da cosa l'utente ha collegato. Vanno aggiunti DOPO il
  // filtro dei feature flag dell'agente.
  if (repoRef) {
    enabledTools.push(...Object.values(GITHUB_REPO_TOOL_DEFINITIONS));
  }
  if (folderRef) {
    enabledTools.push(...Object.values(LOCAL_FOLDER_TOOL_DEFINITIONS));
  }
  if (browserOn) enabledTools.push(...Object.values(BROWSER_TOOL_DEFINITIONS));

  // Ricerca web accesa dal menu "+": il tool entra anche se l'agente non lo
  // aveva tra i suoi default. L'utente l'ha chiesto esplicitamente.
  if (webSearch === true && !enabledTools.some((t) => t.name === "web_search")) {
    const webTool = TOOL_DEFINITIONS.web_search;
    if (webTool) enabledTools.push(webTool);
  }

  // Tool MCP delle integrazioni esterne collegate dall'utente.
  //
  // Sono dinamici (dipendono da cosa l'utente ha collegato e da quali tool
  // ha abilitato), quindi non possono stare nella lista statica dei tool.
  // Vengono caricati dopo il filtro dei feature flag: sono già filtrati dal
  // lato utente (connessione + toggle), e il namespace li rende innocui per
  // le liste statiche.
  const mcpCatalog = await loadMcpToolsForTenant(effectiveTenant);
  enabledTools.push(...toLlmTools(mcpCatalog));
  if (videoOn) enabledTools.push(...Object.values(VIDEO_TOOL_DEFINITIONS));
  if (askUserOn) enabledTools.push(ASK_USER_TOOL);
  if (planOn) enabledTools.push(PLAN_TOOL);
  // Memoria, azioni pianificate e skill da un messaggio: solo dalla chat (che
  // manda il fuso orario e sa mostrare le conferme), mai in Ghost.
  const accountToolsOn = Boolean(userTimezone) && userId !== "anonymous" && !isEphemeral && !isSubagent;
  if (accountToolsOn) enabledTools.push(...Object.values(ACCOUNT_TOOL_DEFINITIONS));
  // Delega: li esegue la pagina, che avvia run parallele di questa route.
  if (subagentsOn) enabledTools.push(...subagentToolsForAgent());
  // Altre chat dell'utente: vivono nella pagina, che esegue questi strumenti.
  const sessionsMode = userId === "anonymous" || isEphemeral || isSubagent ? null : readSessionsMode(body.sessions);
  enabledTools.push(...sessionTools(sessionsMode));
  const sessionsBlock = buildSessionsContext(sessionsMode);
  const subagentBlock = isSubagent ? buildSubagentRoleDirective() : buildSubagentContext(subagentsOn);

  // Un tool che scrive chiede la conferma dell'utente. Per i tool nativi la
  // lista è statica; per i tool MCP dipende da cosa dichiara il server
  // (annotation) e dal nome del tool.
  const needsConfirmation = (toolName: string): boolean =>
    toolRequiresConfirmation(toolName) ||
    mcpCatalog.writeToolNames.has(toolName) ||
    ruleRequiresConfirmation(toolName, assistantPrefs.confirm);

  // Risolve il backend del modello una volta per richiesta (xKiro o Anthropic).
  const provider = getLLMProvider();

  const skillsIndex = skillsRun.indexBlock;
  // Repository collegato: il prompt dice al modello su quale codice può
  // lavorare e con quali tool (senza questo i tool github_repo_* restano
  // scoperti e il modello non li usa mai).
  const repoContext = buildGithubRepoContext(repoRef);
  const folderContext = buildLocalFolderContext(folderRef);
  const browserContext = buildBrowserContext(browserOn ? "on" : browserAsked ? "plan" : "off", "extension");

  const encoder = new TextEncoder();
  const conversationId = crypto.randomUUID();
  const executionErrorMessage = apiErrorMessageForLocale(
    locale,
    "executionError",
  );
  let inputTokens = 0;
  let outputTokens = 0;
  // Chiamate ai tool della run: contate per il billing (tool_calls in agent_runs)
  // e loggate in modo strutturato, senza mai il contenuto dei documenti.
  let toolCalls = 0;
  // Subagente: token e passi del compito, anche attraverso le pause.
  let subagentMeter = isSubagent ? createSubagentMeter() : null;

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

      // Re-emette il testo del provider una parola alla volta così le chat
      // degli agenti "scrivono" la risposta invece di mostrarla tutta insieme.
      const emitter = createWordEmitter((word) =>
        send({ type: "text", content: word }),
      );

      // Card di connessione: compare SOLO se l'utente l'ha chiesta
      // esplicitamente in questo turno ("collega Gmail"). Se il modello parla
      // di collegare un'app di sua iniziativa, nessun evento parte: la card
      // non deve mai spammare per costringere alla connessione. Una sola card
      // per provider.
      const userRequestedProviders = new Set(
        requestedConnectProviders(lastUserText(initialMessages) ?? ""),
      );
      const sentConnections = new Set<string>();
      const emitConnectCard = (provider: string) => {
        if (!userRequestedProviders.has(provider)) return;
        if (sentConnections.has(provider)) return;
        sentConnections.add(provider);
        send({ type: "connection", provider });
      };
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

      // Token di questa richiesta: la chat li somma fra una pausa e l'altra.
      const sendUsage = () => send({ type: "usage", input: inputTokens, output: outputTokens });

      try {
        let conversationMessages = [...initialMessages];
        const runVideo = videoRunner({
          userId,
          conversationId: videoChat as string,
          messages: initialMessages,
          agentSlug: agentId,
          locale,
          emit: send,
          signal: req.signal,
          endsAt: requestStartedAt + maxDuration * 1000,
        });

        // Memoria a breve termine: quando la cronologia della conversazione
        // supera la soglia di token, i messaggi più vecchi vengono compressi
        // in un riassunto e il riassunto li sostituisce nel contesto del
        // modello. Se il riassunto non è disponibile, la cronologia resta
        // quella che è: l'agente risponde comunque.
        //
        // Il riassunto entra nel system prompt come blocco delimitato e
        // marcato come dato (non come istruzioni).
        let summaryBlock: string | null =
          typeof contextSummary === "string" ? buildConversationSummaryBlock(contextSummary.slice(0, 12_000)) : null;
        // La chat compatta nel browser: la memoria del server si salta solo per
        // chi ha una sessione, e torna come rete di sicurezza oltre il 90%.
        const serverMemory = serverShortTermMemoryNeeded({
          fromChatCompaction: typeof contextSummary === "string" || clientCompaction === true,
          signedIn: userId !== "anonymous",
          historyTokens: initialMessages.reduce(
            (total, message) => total + estimateTokens(shortTermEntryFromLlmMessage(message).text),
            0,
          ),
          window: contextWindowFor(config.model),
        });
        if (serverMemory && memoryConfig.enabled && initialMessages.length > 0) {
          const shortTerm = new ShortTermMemory({
            tokenThreshold: memoryConfig.shortTermTokenThreshold,
            summarizer: createLlmConversationSummarizer({ model: config.model }),
          });
          shortTerm.push(initialMessages.map(shortTermEntryFromLlmMessage));
          if (shortTerm.needsCompaction()) {
            const compacted = await shortTerm.compact();
            if (compacted) {
              const kept = shortTerm
                .getEntries()
                .map((entry) => entry.payload as LLMMessage)
                .filter(Boolean);
              conversationMessages = kept;
              // Rete di sicurezza sopra un riepilogo del browser: si tengono entrambi.
              summaryBlock = buildConversationSummaryBlock(
                [typeof contextSummary === "string" ? contextSummary.slice(0, 12_000) : "", shortTerm.getSummary() ?? ""]
                  .filter((part) => part.trim())
                  .join("\n\n"),
              );
              logAudit("memory_summarize", {
                userId,
                agent: agentId,
                messagesBefore: initialMessages.length,
                messagesAfter: kept.length,
                summaryChars: shortTerm.getSummary()?.length ?? 0,
              });
            }
          }
        }
        // Skill caricate in questo turno: precedono l'ultimo messaggio
        // dell'utente, così l'utente non può sovrascriverle.
        if (skillsRun.turnMessage) {
          conversationMessages = [
            ...conversationMessages.slice(0, -1),
            { role: "user", content: skillsRun.turnMessage },
            conversationMessages[conversationMessages.length - 1],
          ];
          // Una ripresa dopo una conferma è lo stesso turno: già mostrate.
          if (!approval?.token) {
            for (const skill of skillsRun.skills) {
              const event = skillEvent(skill, locale);
              if (event) send(event);
            }
          }
        }

        // Ripresa dopo una conferma: il token firmato porta il batch di tool_use
        // approvato (firmato, quindi il client non può cambiarne tool o input).
        // Eseguiamo i tool e iniettiamo assistant(tool_use) + user(results), così
        // il loop continua come se la conferma non fosse esistita.
        if (approval?.token) {
          const pending = verifyApprovalToken(approval.token);
          if (
            !pending ||
            pending.t !== effectiveTenant ||
            pending.a !== agentId ||
            !isValidResumeTarget(pending, needsConfirmation)
          ) {
            emitter.stop();
            send({ type: "error", message: executionErrorMessage, code: "approval_invalid" });
            return;
          }
          // Subagente: il conteggio riprende dal consumo portato nel token.
          if (isSubagent) subagentMeter = createSubagentMeter(parseSubagentCarry(pending.x));
          // Conferma: si eseguono i tool approvati. Pausa per il client: i
          // tool locali prendono il risultato rimandato dall'app desktop.
          const results: LLMToolResult[] = await resolveResumedBatch({
            pending,
            clientResults: readClientToolResults(clientToolResults, pending),
            needsConfirmation,
            onServerTool: (use, phase) =>
              send({
                type: phase,
                toolName: use.name,
                ...(phase === "tool_start"
                  ? { toolInput: isVideoTool(use.name) ? videoToolInput(use.input) : use.input, appName: mcpAppName(mcpCatalog, use.name) }
                  : {}),
              }),
            execute: async (use) => {
              const startedAt = Date.now();
              if (videoOn && isVideoTool(use.name)) return (await runVideo(use.name, use.input as Record<string, unknown>)).content;
              const result = await executeTool(
                use.name,
                use.input as Record<string, string>,
                { userId, tenantId, files: files as Record<string, string> | undefined, ephemeral: isEphemeral, githubRepo: repoRef ?? undefined, onGithub: (work) => send({ type: "github", ...work }), agentSlug: agentId, timezone: userTimezone },
              );
              logAudit("tool_exec", {
                userId,
                agent: agentId,
                tool: use.name,
                durationMs: Date.now() - startedAt,
                resultBytes: result.length,
                resumed: true,
              });
              return result;
            },
          });
          toolCalls += results.length;
          conversationMessages = [
            ...conversationMessages,
            { role: "assistant", content: pending.u },
            { role: "user", content: results },
          ];
        }

        let iterations = 0;
        let planOnlyTurns = 0;
        const readSteers = steerReader({
          runId: body.runId,
          userId,
          enabled: userId !== "anonymous" && !isEphemeral && !isSubagent,
          send,
        });
        // Testo delle risposte del modello: serve alla memoria a lungo
        // termine, che guarda lo scambio completo (domande + risposte).
        const assistantAnswers: string[] = [];

        // Modalità Crea: modello dedicato opzionale (id xKiro, es. anthropic/claude-sonnet-5).
        let createModel = isCreateMode ? process.env.CREATE_LLM_MODEL?.trim() || undefined : undefined;

        while (iterations < MAX_ITERATIONS) {
          // Subagente fermato dall'utente (la pagina ha chiuso la richiesta):
          // niente altri giri; il consumo fatto fin qui viene registrato sotto.
          if (isSubagent && req.signal.aborted) break;
          // Messaggi arrivati durante il giro precedente (o la pausa).
          if (iterations > 0 || approval?.token) {
            conversationMessages = [...conversationMessages, ...(await readSteers())];
          }
          iterations++;

          const chatParams: Parameters<typeof provider.chat>[0] = {
            model: createModel || config.model,
            // Il system prompt dell'agente è in inglese e non parla di lingua:
            // la direttiva (lingua del messaggio, altrimenti lingua della
            // piattaforma) è quella condivisa, uguale per tutti gli agenti.
            // Direttive condivise e ordine sono definiti una volta sola in
            // lib/agents/system-prompt.ts, così route e test usano lo stesso
            // prompt (connect guidance, formato, identità, consegna, lingua).
            system: buildAgentSystemPrompt(config.systemPrompt, effectiveReplyLocale, undefined, skillsIndex) +
              (nameBlock ? `\n\n${nameBlock}` : "") +
              (toneBlock ? `\n\n${toneBlock}` : "") +
              (repoContext ? `\n\n${repoContext}` : "") +
              (folderContext ? `\n\n${folderContext}` : "") +
              (browserContext ? `\n\n${browserContext}` : "") +
              (videoOn ? `\n\n${buildVideoContext(true)}` : "") +
              (memoryBlock ? `\n\n${memoryBlock}` : "") +
              (summaryBlock ? `\n\n${summaryBlock}` : "") +
              (isCreateMode ? `\n\n${CREATE_MODE_GUIDANCE}` : "") +
              (subagentBlock ? `\n\n${subagentBlock}` : "") +
              (sessionsBlock ? `\n\n${sessionsBlock}` : "") +
              (askUserOn ? `\n\n${ASK_USER_DIRECTIVE}` : "") +
              (planOn ? `\n\n${buildPlanContext(body.plan)}` : "") +
              (accountToolsOn ? `\n\n${buildAccountToolsDirective(userTimezone)}` : "") +
              (savedInstructions ? `\n\n${savedInstructions}` : ""),
            messages: conversationMessages,
            tools: enabledTools,
            maxTokens: MAX_TOKENS,
            reasoningEffort: selectedReasoningEffort,
            queueUntil: Math.min(Date.now() + QUEUE_MAX_MS, queueDeadline),
            queueSignal: req.signal,
          };
          let streamed = false;
          const onDelta = (delta: string) => {
            streamed = true;
            emitter.push(delta);
          };
          let response: Awaited<ReturnType<typeof provider.chat>>;
          try {
            response = await provider.chat(chatParams, onDelta);
          } catch (error) {
            // Modello dedicato non disponibile sul gateway: si ripiega su quello
            // dell'agente, purché l'utente non abbia già visto testo.
            if (!createModel || streamed || req.signal.aborted) throw error;
            console.error(`[create] model ${createModel} failed, falling back to the agent model`);
            createModel = undefined;
            response = await provider.chat({ ...chatParams, model: config.model }, onDelta);
          }

          inputTokens += response.usage.inputTokens;
          outputTokens += response.usage.outputTokens;
          subagentMeter?.addUsage(response.usage);

          // Lascia finire le parole in coda prima degli eventi tool / del turno
          // successivo, così lo stream resta leggibile e ordinato.
          await emitter.flush();

          if (response.stopReason === "end_turn") {
            if (response.text) assistantAnswers.push(response.text);
            // Un messaggio arrivato mentre scriveva: la risposta continua.
            const late = iterations < MAX_ITERATIONS ? await readSteers() : [];
            if (late.length > 0) {
              if (response.text) {
                conversationMessages = [...conversationMessages, { role: "assistant", content: response.text }];
                send({ type: "text", content: "\n\n" });
              }
              conversationMessages = [...conversationMessages, ...late];
              continue;
            }
            // Eventi `connection` solo per i marker che l'utente ha chiesto:
            // `emitConnectCard` filtra da solo sui provider richiesti.
            for (const provider of extractConnectMarkers(response.text)) {
              emitConnectCard(provider);
            }
            // Log delle competenze attivate in questo turno (dashboard +
            // metriche). Best-effort: non deve mai far fallire la run.
            // Modalità Ghost: nessun log — è analytics della conversazione.
            if (!isEphemeral) {
              await logSkillActivations({
                accountId: userId !== "anonymous" ? userId : null,
                agentSlug: agentId,
                runId: conversationId,
                skills: skillsRun.skills,
                outcome: "success",
                tokens: inputTokens + outputTokens,
              });
            }
            sendSubagentMeter();
            // Contesto fisso del turno: l'indicatore e la compattazione della chat.
            sendUsage();
            send({ type: "done", context: contextSnapshot(chatParams.model, chatParams.system, chatParams.tools) });
            break;
          }

          if (response.stopReason === "tool_use" && response.toolUses.length > 0) {
            // Prima delle pause: il piano si aggiorna anche se la run si ferma qui.
            const plan = planOn ? findPlan(response.toolUses) : null;
            if (plan) send({ type: "plan", items: plan });
            if (isPlanOnly(response.toolUses) && planOnlyTurns++ < MAX_PLAN_ONLY_TURNS) iterations--;
            // Subagente al limite di passi o di crediti: gli strumenti chiesti
            // non partono. Una sola volta riceve l'invito a chiudere con il
            // report; se insiste, la run finisce con quello che ha scritto.
            const subagentLimit = subagentMeter?.limit() ?? null;
            if (subagentMeter && subagentLimit) {
              sendSubagentMeter();
              if (subagentMeter.wrappedUp) {
                send({ type: "done" });
                break;
              }
              subagentMeter.wrappedUp = true;
              conversationMessages = [
                ...conversationMessages,
                { role: "assistant", content: response.toolUses },
                { role: "user", content: subagentWrapUpResults(response.toolUses, subagentLimit) },
              ];
              continue;
            }
            // Domande all'utente: la card chiude il turno, le risposte
            // arrivano come nuovo messaggio. Input non valido: errore al
            // modello, che riprova al giro dopo.
            const asked = askUserOn ? findAskUser(response.toolUses) : null;
            if (asked?.questions) {
              if (response.text) assistantAnswers.push(response.text);
              send({ type: "ask_user", questions: asked.questions });
              send({ type: "done" });
              break;
            }
            if (asked) {
              conversationMessages = [
                ...conversationMessages,
                { role: "assistant", content: response.toolUses },
                { role: "user", content: askUserErrorResults(response.toolUses) },
              ];
              continue;
            }

            // Conferma umana (Open Decision 14): se il batch contiene un tool che
            // modifica contenuto esistente, non eseguiamo NULLA e mettiamo in
            // pausa. Eseguire i tool "sicuri" dello stesso batch e fermarsi dopo
            // li farebbe rieseguire alla ripresa, con effetti duplicati (es. due
            // file creati). Il client approva e riprende con il token.
            // Cartella locale: le operazioni le esegue l'app desktop. La run
            // si ferma, il client esegue e riprende con i risultati (token
            // firmato con `k: "client"`, come per la conferma). Ha la
            // precedenza sulla conferma: un tool del server che chiede
            // conferma nello stesso batch non viene eseguito alla ripresa e
            // il modello lo richiama da solo (vedi `resolveResumedBatch`).
            const localIndex = folderRef || browserOn || subagentsOn || sessionsMode ? clientToolIndex(response.toolUses) : -1;
            if (localIndex >= 0) {
              await emitter.flush();
              subagentMeter?.addStep();
              sendSubagentMeter();
              const uses = response.toolUses.map((u) => ({ id: u.id, name: u.name, input: u.input }));
              const token = buildApprovalToken({
                t: effectiveTenant,
                a: agentId,
                u: uses,
                c: localIndex,
                k: "client",
                ...(subagentMeter ? { x: subagentMeter.carry() } : {}),
              });
              send({ type: "client_tool", token, uses: clientToolRequests(uses) });
              send({ type: "awaiting_client_tool" });
              break;
            }

            const confirmIndex = response.toolUses.findIndex((u) =>
              needsConfirmation(u.name) && !isAutofixCommit(u, body.autofixBranch),
            );
            if (confirmIndex >= 0) {
              await emitter.flush();
              subagentMeter?.addStep();
              sendSubagentMeter();
              const token = buildApprovalToken({
                t: effectiveTenant,
                a: agentId,
                u: response.toolUses.map((u) => ({ id: u.id, name: u.name, input: u.input })),
                c: confirmIndex,
                ...(subagentMeter ? { x: subagentMeter.carry() } : {}),
              });
              const pendingUse = response.toolUses[confirmIndex];
              send({
                type: "tool_confirm",
                ...(pendingUse.name === "create_schedule" ? schedulePreview(pendingUse.input, userTimezone, locale) : {}),
                toolName: pendingUse.name,
                toolInput: pendingUse.input,
                toolUseId: pendingUse.id,
                token,
              });
              send({ type: "awaiting_confirmation" });
              break;
            }

            const toolResults: LLMToolResult[] = [];
            subagentMeter?.addStep();
            sendSubagentMeter();

            for (const use of response.toolUses) {
              if (use.name === PLAN_TOOL_NAME) {
                toolResults.push({ id: use.id, content: PLAN_TOOL_RESULT });
                continue;
              }
              send({
                type: "tool_start",
                toolName: use.name,
                toolInput: isVideoTool(use.name) ? videoToolInput(use.input) : use.input,
                appName: mcpAppName(mcpCatalog, use.name),
              });
              const toolStartedAt = Date.now();

              if (videoOn && isVideoTool(use.name)) {
                const video = await runVideo(use.name, use.input as Record<string, unknown>);
                toolCalls++;
                logAudit("tool_exec", {
                  userId,
                  agent: agentId,
                  tool: use.name,
                  durationMs: Date.now() - toolStartedAt,
                  resultBytes: video.content.length,
                });
                send({ type: "tool_done", toolName: use.name });
                toolResults.push({ id: use.id, ...video });
                continue;
              }

              // Inline connect card: emit immediately so UI can render without waiting
              // for the next LLM turn. Solo per provider supportati: la card punta a
              // /api/integrations/<provider>/authorize, quindi un nome inventato dal
              // modello mostrerebbe un pulsante che non porta da nessuna parte.
              if (use.name === "request_integration_connect") {
                const prov = normalizeConnectProvider(
                  String((use.input as Record<string, unknown>)?.provider ?? ""),
                );
                // Anche il tool mostra la card solo su richiesta esplicita:
                // se il modello lo chiama di sua iniziativa, il risultato
                // testuale resta ma senza card che spinge alla connessione.
                if (prov) emitConnectCard(prov);
              }

              const result = await executeTool(
                use.name,
                use.input as Record<string, string>,
                {
                  userId,
                  // Tenant id === id utente autenticato per chi ha una sessione,
                  // e tenant id condiviso per i possessori del codice (niente
                  // account): è così che gli strumenti Shopify (e altri) leggono
                  // le credenziali del negozio giusto invece di ripiegare sulle
                  // env var.
                  tenantId,
                  files: files as Record<string, string> | undefined,
                  // Modalità Ghost: i tool restano permessi, ma nessuna
                  // traccia della conversazione viene scritta.
                  ephemeral: isEphemeral,
                  // Repository GitHub collegato: i tool `github_repo_*`
                  // lavorano su questo repository.
                  githubRepo: repoRef ?? undefined,
                  onGithub: (work) => send({ type: "github", ...work }),
                  agentSlug: agentId,
                  timezone: userTimezone,
                },
              );

              // Le azioni importanti (file creato, prodotto pubblicato, evento
              // prenotato, lead catturato, ...) diventano notifiche in-app così
              // l'utente sa sempre cosa hanno fatto i suoi agenti. Best-effort
              // e coerente tra admin e utente reale: anche i possessori del
              // codice (anteprima senza login) ricevono notifiche sotto l'identità
              // condivisa del tenant, così la preview è testabile come un account vero.
              //
              // Modalità Ghost: NESSUNA notifica. Le notifiche contengono
              // metadata della conversazione (oggetto dell'email, nome del
              // file, titolo del prodotto) e in modalità incognito non devono
              // essere conservate da nessuna parte.
              const notificationUserId =
                userId !== "anonymous" ? userId : sessionUser?.id ?? null;
              if (notificationUserId && !isEphemeral) {
                const action = buildActionNotification(
                  use.name,
                  use.input as Record<string, string>,
                  result,
                );
                if (action) {
                  await createAgentNotification({
                    userId: notificationUserId,
                    agentSlug: agentId,
                    kind: action.kind,
                    params: action.params,
                  }).catch(() => {});
                }
              }

              toolCalls++;
              // Log strutturato: user, tool, esito (durata/byte), MAI il contenuto
              // dei documenti: l'audit non deve diventare una copia dei file.
              // Modalità Ghost: nessun audit (nessun metadata di conversazione).
              if (!isEphemeral) {
                logAudit("tool_exec", {
                  userId,
                  agent: agentId,
                  tool: use.name,
                  durationMs: Date.now() - toolStartedAt,
                  resultBytes: result.length,
                });
              }

              send({ type: "tool_done", toolName: use.name });

              // Carrello: il frontend aggiorna il badge/contatore via evento e
              // rende la card [[CART:slug]] inline. Solo su successo (JSON cart_added).
              if (use.name === "marketplace_add_to_cart" && result.includes('"type":"cart_added"')) {
                try {
                  const parsed = JSON.parse(result) as { agent_slug?: string };
                  if (parsed.agent_slug) send({ type: "cart_updated", agent_slug: parsed.agent_slug });
                } catch {
                  // ignora payload malformati: il testo resta comunque in chat
                }
              }

              // Disconnessione: il frontend invalida lo stato integrazioni via evento.
              if (use.name === "integration_disconnect" && result.includes('"type":"integration_disconnected"')) {
                try {
                  const parsed = JSON.parse(result) as { provider?: string };
                  if (parsed.provider) send({ type: "integration_disconnected", provider: parsed.provider });
                } catch {
                  // ignora payload malformati
                }
              }

              if (result.startsWith('{"type":"file_created"')) {
                try {
                  const parsed = JSON.parse(result);
                  send({
                    type: "file",
                    filename: parsed.filename,
                    content: parsed.content,
                    // Campi artifact (assenti per write_file legacy): il client
                    // li usa per id stabile, tipo e titolo del blocco.
                    ...(parsed.artifact && typeof parsed.artifact === "object" ? { artifact: parsed.artifact } : {}),
                  });
                } catch {
                  // ignora payload file malformati
                }
              }

              toolResults.push({ id: use.id, content: result });
            }

            conversationMessages = [
              ...conversationMessages,
              { role: "assistant", content: response.toolUses },
              { role: "user", content: toolResults },
            ];
          } else {
            // Stop inatteso (max_tokens / length / stop): niente loop tool.
            for (const provider of extractConnectMarkers(response.text)) {
              emitConnectCard(provider);
            }
            sendSubagentMeter();
            // Contesto fisso del turno: l'indicatore e la compattazione della chat.
            sendUsage();
            send({ type: "done", context: contextSnapshot(chatParams.model, chatParams.system, chatParams.tools) });
            break;
          }
        }

        emitter.stop();
        // Anche quando la run si ferma per una conferma o per il computer.
        sendUsage();

        // Memoria a lungo termine: dalla conversazione appena conclusa si
        // estraggono i fatti da ricordare e si scrivono come memory item.
        //
        // La memoria mantiene le stesse regole del retrieval: per un utente
        // autenticato il soggetto è l'utente, per un visitatore anonimo con
        // una sessione widget valida è `anon:<session>` (isolata e con un
        // TTL breve). Senza soggetto stabile non si estrae nulla: una
        // memoria condivisa da tutti gli ospiti sarebbe una fuga di dati.
        //
        // Modalità Ghost: niente memoria, niente tracce.
        // Fall-safe: se l'estrazione fallisce l'agente ha già risposto e la
        // run è già finita.
        // Subagente: il suo scambio è lavoro interno (istruzioni dell'agente
        // principale e report), non una conversazione dell'utente da ricordare.
        if (!isEphemeral && !isSubagent && memoryConfig.enabled && memoryScope) {
          try {
            const memoryMessages: MemoryMessage[] = [];
            for (const message of conversationMessages) {
              if (message.role !== "user" && message.role !== "assistant") continue;
              const text = llmMessageText(message);
              if (!text) continue;
              memoryMessages.push({ role: message.role, content: text });
            }
            for (const answer of assistantAnswers) {
              memoryMessages.push({ role: "assistant", content: answer });
            }
            if (memoryMessages.length > 0) {
              const { service } = await getMemoryService(agentId, memoryScope.tenantId);
              // La memoria di una sessione anonima scade presto: non è un
              // archivio, è la continuità della conversazione del widget.
              const anonExpiresAt =
                memoryConfig.anonTtlDays > 0
                  ? new Date(
                      Date.now() + memoryConfig.anonTtlDays * 86_400_000,
                    ).toISOString()
                  : null;
              await ingestConversationMemory({
                service,
                extractor: getMemoryExtractor(config.model),
                scope: memoryScope,
                messages: memoryMessages,
                conversationId,
                expiresAt: memoryScope.tenantId === "anonymous"
                  ? anonExpiresAt
                  : undefined,
                // L'esito dell'estrazione è una voce di audit (soprattutto
                // il "mode", che dice su quanto della storia ha lavorato il
                // modello): è il modo economico di controllare che il
                // watermark stia risparmiando davvero.
                logger: logAudit,
              });
            }
          } catch (error) {
            console.error("memory: ingestion skipped", error);
          }
        }

        // Registra la run (conversazione + token) a fine esecuzione.
        // Anche i possessori del codice registrano l'uso sotto l'identità del tenant
        // così la dashboard mock mostra gli stessi grafici/costi di un utente reale.
        //
        // Modalità Ghost: restano solo i contatori di token (quota e billing).
        // Nessun collegamento a una conversazione e nessun contenuto: la
        // conversazione non viene salvata da nessuna parte.
        const usageUserId =
          userId !== "anonymous" ? userId : true ? sessionUser?.id ?? null : null;
        if (usageUserId) {
          await recordUsageAndReportOverage({
            user_id: usageUserId,
            agent_slug: agentId,
            conversation_id: conversationId,
            tokens_input: inputTokens,
            tokens_output: outputTokens,
            tool_calls: toolCalls,
            duration_ms: Date.now() - requestStartedAt,
            background: isSubagent,
            ephemeral: isEphemeral,
          });
        } else if (userId === "anonymous") {
          // Anonimo in freemium: incrementa il contatore distribuito
          await incrementAnonymousFreeCount(ipForFree).catch(() => {});
        }
      } catch (error) {
        // Senza questo log un provider che rifiuta la chiave è invisibile:
        // l'utente vede solo l'errore generico in chat.
        console.error(
          `Agent run error (${agentId}):`,
          error instanceof Error ? error.message.slice(0, 600) : error,
        );
        emitter.stop();
        send({
          type: "error",
          message: executionErrorMessage,
        });
      } finally {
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
      // Contatore del dispositivo per l'ospite (NAT-friendly).
      ...(userId === "anonymous" && enforceFree
        ? { "Set-Cookie": guestUsageCookie((readGuestUsed(req) ?? 0) + 1) }
        : {}),
    },
  });
}
