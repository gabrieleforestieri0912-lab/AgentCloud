/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

/**
 * Chat principale della piattaforma (/chat).
 *
 * Come funziona: gestisce conversazioni multiple (sidebar + localStorage),
 * selettore agente (con relativo system prompt e tool), invio verso /api/chat
 * (assistente generico) o /api/agent/run (agente selezionato) e streaming SSE
 * parola per parola in bolle che crescono. Supporta allegati (drag&drop,
 * "+", paste) condivisi via ChatAttachments, ripristino della sessione demo
 * dell'hero e gestione errori con link al supporto.
 */
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import AgentThinkingIndicator from "@/components/AgentThinkingIndicator";
import {
 LayoutDashboard,
 MessageSquare,
 Plus,
 PanelLeftOpen,
 Menu,
 Bot,
 ArrowDown,
 MessageCircleQuestion,
 Pin,
 Share2,
 Ghost,
 Search,
 X,
 PanelRight,
} from "@/components/icons";
import Image from "next/image";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { artifactCreateFor } from "@/lib/i18n/artifact-create";
import { type CodeCommentPayload } from "./MarkdownText";
import SettingsDialog from "@/components/SettingsDialog";
import { useKeyboardViewport } from "@/hooks/useKeyboardViewport";
import ChatOnboarding from "./ChatOnboarding";
import {
 chatAttachLabels,
 useChatAttachments,
} from "@/components/ChatAttachments";
import { chatPlusMenuLabels } from "@/components/ChatPlusMenu";
import { chatAttachPopupLabels, type RecentAttachFile } from "@/components/ChatAttachPopup";
import type { ReasoningEffort } from "@/lib/llm/reasoning";
import {
 addGithubRepo,
 readActiveGithubRepo,
 readGithubRepos,
 removeGithubRepo,
 setActiveGithubRepo as persistActiveGithubRepo,
 type GithubRepoLink,
} from "@/lib/github-repos";
import {
 MAX_CLIENT_TOOL_ROUNDS,
 desktopBrowser,
 desktopFolders,
 desktopMcp,
 desktopTerminal,
 localFolderPayload,
 parseClientToolEvent,
 persistActiveFolderId,
 readActiveFolderId,
 runClientTools,
 type ClientToolRequest,
 type LinkedFolder,
} from "@/lib/local-folders";
import { isMediaFile, withAllVideoVersions } from "@/lib/video/artifact";
import { buildVisionText, composeUserContent, toFilesMap, toVisionBlocks } from "@/lib/chat-attachments";
import { diffLines } from "@/lib/chat-diff";
import { clearSandboxCommands, isSandboxEvent, pushSandboxEvent } from "@/lib/workspace/sandbox-terminal";
import { notifySandboxActivity, sandboxClient, useSandboxStatus } from "@/lib/workspace/sandbox-client";
import type { ChatAttachment } from "@/lib/chat-attachments";
import { createClient } from "@/lib/supabase/client";
import AgentSubscribeCard from "./AgentSubscribeCard";
import AgentAvatar from "./AgentAvatar";
import Cloudy from "./Cloudy";
import TypingDots from "./TypingDots";
import { avatarThumbnail } from "@/lib/avatar";
import type { AccountIdentity } from "@/lib/account-identity";
import { AGENTS, localizeAgent, type Agent, type AgentNames } from "@/lib/agents";
import {
 HERO_CONVERSATION_STORAGE_KEY,
 HERO_CONVERSATION_HISTORY_KEY,
} from "./HeroSection";
import SubscribePaywallModal from "./SubscribePaywallModal";
import DemoLimitModal from "./DemoLimitModal";
import {
 completeStep,
 createConnectionStep,
 createSkillStep,
 createToolStep,
 type AgentStatus,
 type AgentStep,
 summarizeToolInput,
} from "@/lib/agent-activity";
import {
 chatTextZoom,
 CHAT_SIDEBAR_WIDTH_KEY,
 clearChatAccountData,
 readActiveConversation,
 readChatAccountOwner,
 readChatDrafts,
 readChatTextSize,
 readPanel,
 rememberPanel,
 PREVIEW_PANEL_KEY,
 WORKSPACE_PANEL_KEY,
 readDefaultAgent,
 readSidebarOpen,
 saveActiveConversation,
 saveChatDrafts,
 saveSidebarOpen,
 writeChatAccountOwner,
 type ChatTextSize,
} from "@/lib/chat-settings";
import { useResizableSidebar } from "@/lib/useResizableSidebar";
import { hydrateMissingPreferences } from "@/lib/preferences-sync";
import { formatTokens } from "@/lib/format-tokens";
import FileCard from "./FileCard";
import { type ChatFileChange } from "./ChatFileChanges";
import PreviewPanel from "./PreviewPanel";
import {
 currentVersion,
 mergeFileRecords,
 parseChatFiles,
 replaceFileBlockContent,
 type ChatFileRecord,
} from "@/lib/chat-files";
import { isInstallable, updateSavedApp } from "@/lib/artifact-apps-client";
import {
 createProject,
 projectContextBlock,
 readProjects,
 saveProjects,
 type Project,
} from "@/lib/projects";
import { getBrain, brainContextBlock, fetchBrain } from "@/lib/business-brain";
import { readActiveBusinessLocal, writeActiveBusinessLocal } from "@/lib/businesses";
import {
 formatAskUserAnswers,
 readAskUserQuestions,
 withAskedQuestions,
} from "@/lib/agents/ask-user";
import { parsePlan, type PlanItem } from "@/lib/agents/plan-tool";
// Modalità Ghost (chat incognito): helper puri che decidono COSA si persiste.
import {
 ephemeralConversationIds,
 isEphemeralConversation,
 persistableConversations,
 withEphemeralFlag,
} from "@/lib/ghost-mode";
import { useGhostMode } from "./GhostModeProvider";
import GhostModeButton from "./GhostModeButton";
import GhostConfirmDialog from "./GhostConfirmDialog";
import ProjectFormModal from "./chat/ProjectFormModal";
import { useShareLinks } from "./chat/useShareLinks";

import {
 formatTime,
 generateId,
 insertBeforeQueued,
 mergeIntoMessage,
 forkConversation,
 getConvTitle,
 hasAutoTitle,
 type LocalConversation,
 type LocalMessage,
  withTurnStats,
  type MessageStats,
 type MessageOrigin,
} from "./chat/chat-model";
import { browserTimezone } from "@/lib/agents/schedule-draft";
import ShareConversationModal from "./chat/ShareConversationModal";
import PersonalizationView from "./chat/PersonalizationView";
import AllChatsView from "./chat/AllChatsView";
import ArtifactsView from "./chat/ArtifactsView";
import ProjectsView from "./chat/ProjectsView";
import ChatSidebar from "./chat/ChatSidebar";
import LiveSeconds from "./chat/LiveSeconds";
import MessageList from "./chat/MessageList";
import PinnedMessages from "./chat/PinnedMessages";
import { useReadAloud } from "./chat/useReadAloud";
import { speakableText } from "@/lib/read-aloud";
import ChatComposer from "./chat/ChatComposer";
import AutomationDialog, { type AutomationRequest } from "./chat/AutomationDialog";
import ScheduledView from "./chat/ScheduledView";
import NotificationPrefsDialog, { notifPromptSeen } from "./chat/NotificationPrefsDialog";
import PendingApprovals from "./PendingApprovals";
import AgentStatusPill from "./chat/AgentStatusPill";
import SlashCommandMenu, { useSlashCommands } from "./chat/SlashCommandMenu";
import SideChatPanel, { type SideChatSource } from "./chat/SideChatPanel";
import { DEV_SERVERS_COPY } from "./chat/workspace/dev-servers-copy";
import WorkspacePanel, { type WorkspaceTab } from "./chat/workspace/WorkspacePanel";
import { pickToFiles } from "@/lib/workspace/page-pick";
import { changeTotals, useSandboxChanges } from "./chat/workspace/ChangesView";
import SummarySidebar from "./chat/workspace/SummarySidebar";
import { useWorkspaceShortcuts } from "./chat/workspace/shortcuts";
import ApprovalCard from "./chat/workspace/ApprovalCard";
import {
 SUBAGENTS_STORAGE_KEY,
 clearAllSubagents,
 onDesktopApproval,
 removeConversationSubagents,
 stopConversationSubagents,
 subagentExecutor,
} from "@/lib/workspace/subagents";
import SubagentsBar from "./chat/workspace/SubagentsBar";
import PullRequestBar from "./chat/PullRequestBar";
import { usePullMonitor } from "./chat/usePullMonitor";
import { MAX_AUTOFIX_RUNS, applyGithubEvent, autofixFrom, type GithubWork } from "@/lib/chat/github-work";
import { runSessionTool, sessionStatus, withSessionOrigin } from "@/lib/chat/sessions";
import { sessionWorkCopy } from "@/lib/i18n/session-work";
import { playSound } from "@/lib/sounds";
import { GIT_COMMANDS, isGitCommand, matchAgent, type GitCommandId, type SlashCommandId } from "./chat/slash-commands";
import type { AutomateChoice } from "./ChatPlusMenu";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import { useDesktopChatHistory } from "@/lib/useDesktopChatHistory";
import DesktopNavButtons from "@/components/DesktopNavButtons";
import dynamic from "next/dynamic";
import { usageMeterCopy } from "@/lib/i18n/usage-meter";
import { ContextRing } from "./chat/ContextMeter";
import type { UsageLimits } from "@/lib/billing/describe-limits";
import {
 apiView,
 compactionPlan,
 contextUsage,
 insertCompactDivider,
 shouldAutoCompact,
} from "./chat/context-compaction";
import type { ContextSnapshot } from "@/lib/llm/context-window";
import { capCompactMessages } from "@/lib/chat/compaction";
import { EVENTS, trackOnce } from "@/lib/analytics";
import { instructionsFromConversation } from "@/lib/agents/schedule-draft";

// Caricato a parte: porta con sé i testi delle novità.
const ChatUpdates = dynamic(() => import("@/components/chat/ChatUpdates"), { ssr: false });

/**
 * Quanto della conversazione deve uscire dalla vista prima di mostrare
 * "Vai in fondo". Un messaggio corto che sta (quasi) tutto a schermo — anche
 * se il padding del composer crea un po' di overflow — non deve far comparire
 * il bottone: serve solo quando il thread è lungo e la coda è davvero coperta.
 */
const GO_BOTTOM_OVERFLOW_PX = 72;

type ChatInterfaceProps = {
 initialQuery?: string;
 landingStart?: boolean;
 isAuthenticated?: boolean;
 agentId?: string;
 /** Nome localizzato dell'agente mostrato quando la chat è stata aperta per un agente. */
 agentLabel?: string;
 availableAgents?: { slug: string; name: string }[];
 /** Nomi dati dall'utente ai suoi agenti (slug → nome). */
 agentNames?: AgentNames;
 ownedAgentSlugs?: string[];
 trialAgentSlugs?: string[];
 /** Identità risolta lato server (email/nome/avatar) per la sidebar account. */
 account?: AccountIdentity | null;
};

/**
 * NOTA: lo stato della modalità Ghost vive in `GhostModeProvider`, montato dal
 * server component di /chat (vedi src/app/chat/page.tsx). Qui il componente
 * resta UNO solo: dividerlo in due (wrapper + interno) faceva scattare le
 * regole del React Compiler su un file che ne contiene già altre (refs usati
 * come stato, callback che referenziano funzioni dichiarate più avanti).
 */
export default function ChatInterface({
 initialQuery,
 landingStart = false,
 isAuthenticated = false,
 agentId,
 agentLabel,
 availableAgents = [],
 agentNames,
 ownedAgentSlugs = [],
 trialAgentSlugs = [],
 account = null,
}: ChatInterfaceProps) {
 const { dict, locale } = useLanguage();
 const attachLabels = chatAttachLabels(dict);
 const plusLabels = useMemo(() => chatPlusMenuLabels(dict), [dict]);
 const attachPopupLbl = useMemo(() => chatAttachPopupLabels(dict), [dict]);
 // ── Modalità Ghost (chat incognito) ──────────────────────────────────────
 // `isGhostMode` è lo stato globale (volatile) della modalità; la conversazione
 // fantasma è marcata `ephemeral: true` e questa è la fonte di verità per la
 // persistenza: ogni scrittura controlla il flag, non lo stato della UI.
 const ghost = useGhostMode();
 const isGhostMode = ghost.isGhostMode;
 // Dialog di conferma Ghost aperto: "enter" (la chat aperta ha messaggi) o
 // "exit" (la chat fantasma ha messaggi da eliminare definitivamente).
 const [ghostDialog, setGhostDialog] = useState<"enter" | "exit" | null>(null);
 // Id della chat fantasma da ripulire dalla memoria (stream, coda).
 // La pulizia dei ref avviene in un effect, NON dentro l'handler del bottone:
 // l'handler è passato come prop a un componente, e il React Compiler
 // assume che una prop di un componente custom possa essere chiamata durante
 // il render (e segnalerebbe come errore l'accesso ai ref).
 const [ghostCleanupId, setGhostCleanupId] = useState<string | null>(null);
 const [conversations, setConversations] = useState<LocalConversation[]>([]);
 const [activeAgentId, setActiveAgentId] = useState(agentId || "");
 const [selectedAgentSlugs, setSelectedAgentSlugs] = useState<string[]>(agentId ? [agentId] : []);
 const [activeId, setActiveId] = useState<string | null>(null);
 const [input, setInput] = useState(initialQuery || "");
 // Invito ad accedere per l'ospite arrivato dalla landing: si apre solo
 // quando ha finito i messaggi gratuiti della demo, non prima della risposta.
 const [showLandingAuthPrompt, setShowLandingAuthPrompt] = useState(false);
 // Conversazioni che stanno attualmente generando (una per conv; più conv
 // possono streamare in parallelo dopo uno switch). isTyping / hasPartialReply
 // sono DERIVATI dalla conversazione attiva: così uno switch a metà
 // generazione non disabilita l'input di un'altra chat, l'indicatore resta
 // nella chat giusta e la risposta non finisce nella chat sbagliata.
 const [streamingConvs, setStreamingConvs] = useState<string[]>([]);
 // Quando è partita la risposta in corso di ogni conversazione (secondi in diretta).
 const [turnStarts, setTurnStarts] = useState<Record<string, number>>({});
 // True da quando la risposta della conv attiva ha iniziato lo streaming (la
 // bolla cresce parola per parola). L'indicatore a tre puntini appare solo
 // prima dell'arrivo della prima parola.
 const [partialConvs, setPartialConvs] = useState<string[]>([]);
 const isTyping = activeId !== null && streamingConvs.includes(activeId);
 const hasPartialReply = activeId !== null && partialConvs.includes(activeId);
 // Id dei messaggi dell'assistente che stiano ANCORA crescendo parola per
 // parola. Serve a una cosa sola: sostituire l'avatar con i tre puntini
 // finché il messaggio non è finito, così l'avatar compare a fine risposta
 // (gli id sono univoci, quindi più agenti in parallelo non si pestano).
 const [streamingMsgIds, setStreamingMsgIds] = useState<string[]>([]);
 const markStreamingMsg = (id: string) =>
 setStreamingMsgIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
 const clearStreamingMsg = (id: string) =>
 setStreamingMsgIds((prev) => prev.filter((x) => x !== id));
 const [sidebarOpen, setSidebarOpen] = useState(true);
 const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
 const [sidebarPeek, setSidebarPeek] = useState(false);
 const [chatSearchOpen, setChatSearchOpen] = useState(false);
 const [chatSearchQuery, setChatSearchQuery] = useState("");
 // Visibilità EFFETTIVA della sidebar. In modalità Ghost la sidebar è
 // sempre nascosta, anche se l'utente l'aveva aperta: la sua preferenza
 // (`sidebarOpen`) non viene toccata, quindi al termine della modalità la
 // sidebar torna esattamente com'era prima.
 const sidebarVisible = sidebarOpen && !isGhostMode;
 const mobileSidebarVisible = mobileSidebarOpen && !isGhostMode;
 // Larghezza della sidebar: regolabile trascinando il bordo destro (come su
 // Claude), persistita in localStorage. Solo desktop: su mobile è un drawer.
 const sidebarResize = useResizableSidebar(CHAT_SIDEBAR_WIDTH_KEY, 256);
 // Sidebar chiusa su desktop (fuori da Ghost): riapre in sovrimpressione
 // quando il mouse passa sul bordo sinistro, senza spostare i contenuti.
 const sidebarPeekable =
 !sidebarVisible && !isGhostMode && sidebarResize.isDesktop;
 const sidebarFloating = sidebarPeekable && sidebarPeek;

 // Sync preferenze: ciò che manca nel browser (nuovo device, storage
 // svuotato) arriva dal DB — larghezza sidebar, sidebar aperta, size testo,
 // agente predefinito. Gira una volta per mount, è un solo GET.
 useEffect(() => {
 void hydrateMissingPreferences();
 }, []);

 // Scroll lock del body mentre il drawer della cronologia è aperto su mobile.
 useEffect(() => {
 if (!mobileSidebarOpen) return;
 const prev = document.body.style.overflow;
 document.body.style.overflow = "hidden";
 return () => {
 document.body.style.overflow = prev;
 };
 }, [mobileSidebarOpen]);
 const [sidebarSession, setSidebarSession] = useState<import("@supabase/supabase-js").Session | null>(null);
 // Proprietà dei dati locali: la cronologia/bozze/progetti vivono in
 // localStorage, che è del BROWSER e non dell'account. Quando entra un
 // utente diverso dall'ultimo che ha usato la chat qui, i dati vecchi non
 // devono comparire (né essere ereditati). La hydrate parte solo DOPO che
 // l'identità è risolta e l'eventuale cambio account ripulito.
 const [chatAccountReady, setChatAccountReady] = useState(false);
 const chatOwnerPreparedRef = useRef<string | null>(null);
 // Menu account: si apre dal bottone account in sidebar. Lo stato vive qui
 // perché la sidebar ristretta deve chiuderlo.
 const [accountMenuOpen, setAccountMenuOpen] = useState(false);
 // Impostazioni in-modal: aperte da menu account o dalla rotella nella
 // topbar, senza navigare fuori dalla chat.
 const [settingsOpen, setSettingsOpen] = useState(false);
 // L'identità arriva dal server (prop `account`): la sidebar mostra subito
 // l'account reale e non i segnaposto "?"/"..." mentre la sessione del browser
 // si carica in background.
 // L'input parte centrato nella pagina; dopo il primo messaggio si sposta in basso
 const [inputCentered, setInputCentered] = useState(true);
 // Pannello attivo nella sidebar: chat, tools o agents
 const [sidebarView, setSidebarView] = useState<"chat" | "projects" | "artifacts" | "scheduled" | "personalization" | "chats">("chat");
 const [showOnboarding, setShowOnboarding] = useState(false);
 // Preferenze notifiche al centro: una volta per account, dopo il tour.
 const [notifPrompt, setNotifPrompt] = useState(false);
 const [showArchived, setShowArchived] = useState(false);
  // Vista "Chat e attivita" (tutte le chat): ricerca, filtro e selezione multipla.
  const [chatsQuery, setChatsQuery] = useState("");
  const [chatsFilter, setChatsFilter] = useState<"all" | "active" | "archived" | "pinned" | "shared">("all");
  const [chatsFilterOpen, setChatsFilterOpen] = useState(false);
  const [chatsSelectMode, setChatsSelectMode] = useState(false);
  const [chatsSelected, setChatsSelected] = useState<string[]>([]);
 const [renamingId, setRenamingId] = useState<string | null>(null);
 // Menù opzioni per conversazione: un solo bottone "⋯" apre le azioni.
 const [conversationMenuId, setConversationMenuId] = useState<string | null>(null);
 // Condivisione in sola lettura: id della conversazione col modale aperto,
 // link creato, stato di caricamento/errore/copia.
 // Progetti (organizzazione locale, come i Projects di Claude): filtro attivo,
 // modale crea/modifica, form controllati.
 const [projects, setProjects] = useState<Project[]>([]);
 const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
 const [projectModal, setProjectModal] = useState<{ mode: "create" } | { mode: "edit"; id: string } | null>(null);
 const [projectFormName, setProjectFormName] = useState("");
 const [projectFormInstructions, setProjectFormInstructions] = useState("");
 const [projectFormAgents, setProjectFormAgents] = useState<string[]>([]);
 const [projectDeleteArmed, setProjectDeleteArmed] = useState(false);
 const projectsRef = useRef<Project[]>([]);
 useEffect(() => {
 projectsRef.current = projects;
 }, [projects]);
 // Repository GitHub collegati (menu "+"): l'agente ci lavora con i tool
 // `github_repo_*`. Il token GitHub resta nelle integrazioni del tenant.
 const [githubRepos, setGithubRepos] = useState<GithubRepoLink[]>([]);
 const [activeGithubRepo, setActiveGithubRepo] = useState<GithubRepoLink | null>(null);
 const [githubConnected, setGithubConnected] = useState(false);
 // Cartelle del computer (solo app desktop): l'agente ci lavora con i tool
 // `local_folder_*`, eseguiti qui tramite il ponte del desktop.
 const [desktopFoldersAvailable, setDesktopFoldersAvailable] = useState(false);
 const [localFolders, setLocalFolders] = useState<LinkedFolder[]>([]);
 const [activeLocalFolder, setActiveLocalFolder] = useState<LinkedFolder | null>(null);
 // Ricerca web: quando è accesa il modello può usare il tool `web_search`.
 const [webSearchEnabled, setWebSearchEnabled] = useState(false);
 // Profondità per la prossima richiesta: vive nel composer, non nelle impostazioni.
 const [reasoningEffort, setReasoningEffort] = useState<ReasoningEffort>("medium");
 // Tutti i file generati nelle conversazioni (non eliminate) per il gruppo Artefatti.
 const allFiles = useMemo(() => {
 const out: { convId: string; convTitle: string; slug: string; name: string }[] = [];
 for (const c of conversations) {
 if (c.deleted_at) continue;
 for (const m of c.messages) {
 if (m.role !== "assistant" || !m.files) continue;
 for (const f of m.files) {
 if (!f.versions || f.versions.length === 0) continue;
 out.push({ convId: c.id, convTitle: c.title, slug: f.slug, name: f.title || f.name });
 }
 }
 }
 return out;
 }, [conversations]);

 // Allegati recenti per il popup "Carica o aggiungi file": ultime versioni
 // degli artefatti generati, uno per slug (i più recenti vengono prima).
 const attachRecentFiles = useMemo(() => {
 const seen = new Set<string>();
 const out: RecentAttachFile[] = [];
 for (const c of conversations) {
 if (c.deleted_at) continue;
 for (const m of c.messages) {
 if (m.role !== "assistant" || !m.files) continue;
 for (const f of m.files) {
 if (!f.versions || f.versions.length === 0 || isMediaFile(f.type) || seen.has(f.slug)) continue;
 seen.add(f.slug);
 out.push({
 slug: f.slug,
 name: f.title || f.name || "file",
 content: f.versions[f.versions.length - 1].content,
 });
 if (out.length >= 5) return out;
 }
 }
 }
 return out;
 }, [conversations]);

 /** File generati nelle conversazioni DEL PROGETTO selezionato: sono il
 "contesto" mostrato nella home del progetto (a destra dell'input). */
 const projectFiles = useMemo(() => {
 if (!selectedProjectId) return [];
 const out: { convId: string; record: ChatFileRecord }[] = [];
 for (const c of conversations) {
 if (c.deleted_at || c.projectId !== selectedProjectId) continue;
 for (const m of c.messages) {
 if (m.role !== "assistant" || !m.files) continue;
 for (const f of m.files) {
 if (!f.versions || f.versions.length === 0) continue;
 out.push({ convId: c.id, record: f });
 }
 }
 }
 return out;
 }, [conversations, selectedProjectId]);

 /** Apri un artefatto: vai alla sua conversazione e apri l'anteprima. */
 function openArtifact(convId: string, slug: string) {
 if (convId !== activeId) switchConversation(convId);
 setSidebarView("chat");
 setPreviewSlug(slug);
 setMobileSidebarOpen(false);
 }
 // Solo client (localStorage): si legge al mount per non divergere dal server.
 // Gate: solo dopo il check di proprietà (cambio account) — progetti e repo
 // GitHub sono contenuti dell'account.
 useEffect(() => {
 if (!chatAccountReady) return;
 setProjects(readProjects());
 setGithubRepos(readGithubRepos());
 setActiveGithubRepo(readActiveGithubRepo());
 // eslint-disable-next-line react-hooks/set-state-in-effect
 }, [chatAccountReady]);

 // GitHub collegato come integrazione? Il menu lo mostra: un repository
 // collegato senza account GitHub non può essere usato dai tool.
 useEffect(() => {
 let cancelled = false;
 fetch("/api/integrations/status")
 .then((r) => (r.ok ? r.json() : { providers: [] }))
 .then((data: { providers?: { provider: string; status?: string }[] }) => {
 if (cancelled) return;
 setGithubConnected(
 (data.providers ?? []).some(
 (p) => p.provider === "github" && p.status === "connected",
 ),
 );
 })
 .catch(() => {});
 return () => {
 cancelled = true;
 };
 }, []);

 // Spazio di lavoro a destra della chat: Browser e Terminale solo nell'app
 // desktop che li espone, Sessioni (sotto-agenti) per chi ha un account.
 const [browserBridge, setBrowserBridge] = useState<ReturnType<typeof desktopBrowser>>(null);
 const [terminalBridge, setTerminalBridge] = useState<ReturnType<typeof desktopTerminal>>(null);
 const [desktopBridge, setDesktopBridge] = useState<NonNullable<Window["agentcloud"]> | null>(null);
 const [workspaceOpen, setWorkspaceOpen] = useState(false);
 const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("launcher");
 const workspaceAvailable = Boolean(browserBridge || terminalBridge || isAuthenticated);
 useEffect(() => {
 setBrowserBridge(desktopBrowser());
 setTerminalBridge(desktopTerminal());
 setDesktopBridge(window.agentcloud ?? null);
 // Il pannello lasciato aperto torna com'era dopo un aggiornamento della pagina.
 const savedTab = readPanel(WORKSPACE_PANEL_KEY);
 if (savedTab) {
 setWorkspaceTab(savedTab as WorkspaceTab);
 setWorkspaceOpen(true);
 }
 // Le finestre di permesso del desktop dicono quale sotto-agente aspetta.
 return window.agentcloud?.onApproval?.(onDesktopApproval);
 }, []);
 function openWorkspace(tab: WorkspaceTab) {
 setWorkspaceTab(tab);
 setWorkspaceOpen(true);
 rememberPanel(WORKSPACE_PANEL_KEY, tab);
 }
 function closeWorkspace() {
 setWorkspaceOpen(false);
 rememberPanel(WORKSPACE_PANEL_KEY, null);
 }
 // Letto dentro gli stream (closure vecchie): il pannello è già aperto?
 const workspaceOpenRef = useRef(false);
 useEffect(() => {
 workspaceOpenRef.current = workspaceOpen;
 }, [workspaceOpen]);

 // Cartelle collegate nell'app desktop: lette dal main a ogni apertura
 // (il branch git può essere cambiato nel frattempo).
 useEffect(() => {
 if (!chatAccountReady) return;
 const bridge = desktopFolders();
 if (!bridge) return;
 let cancelled = false;
 setDesktopFoldersAvailable(true);
 bridge
 .list()
 .then((folders) => {
 if (cancelled) return;
 setLocalFolders(folders);
 const activeId = readActiveFolderId();
 setActiveLocalFolder(folders.find((f) => f.id === activeId) ?? null);
 })
 .catch(() => {});
 return () => {
 cancelled = true;
 };
 }, [chatAccountReady]);

 /** Apre il selettore di sistema e rende attiva la cartella scelta. */
 async function pickLocalFolder() {
 const bridge = desktopFolders();
 if (!bridge) return;
 try {
 const folder = await bridge.pick();
 if (!folder) return;
 setLocalFolders(await bridge.list());
 persistActiveFolderId(folder.id);
 setActiveLocalFolder(folder);
 } catch (error) {
 // Chi annulla riceve `null`: qui è andato storto qualcosa, e va detto.
 console.error("Cartella non collegata:", error);
 setSlashNotice(DEV_SERVERS_COPY[locale].linkFailed);
 }
 }

 /** Sceglie la cartella su cui l'agente lavorerà (null = nessuna). */
 function selectLocalFolder(folder: LinkedFolder | null) {
 persistActiveFolderId(folder?.id ?? null);
 setActiveLocalFolder(folder);
 }

 /** Scollega una cartella: il desktop dimentica anche il percorso. */
 async function unlinkLocalFolder(folder: LinkedFolder) {
 const bridge = desktopFolders();
 if (!bridge) return;
 try {
 await bridge.remove(folder.id);
 setLocalFolders(await bridge.list());
 } catch {
 setLocalFolders((prev) => prev.filter((f) => f.id !== folder.id));
 }
 if (activeLocalFolder?.id === folder.id) selectLocalFolder(null);
 }

 /** Collega un repository GitHub (con il branch di lavoro) e lo rende quello attivo. */
 function linkGithubRepo(owner: string, repo: string, branch?: string) {
 const link = addGithubRepo(owner, repo, branch);
 if (!link) return;
 setGithubRepos(readGithubRepos());
 setActiveGithubRepo(link);
 }

 /** Scollega un repository GitHub. */
 function unlinkGithubRepo(repo: GithubRepoLink) {
 removeGithubRepo(repo.owner, repo.repo);
 setGithubRepos(readGithubRepos());
 setActiveGithubRepo(readActiveGithubRepo());
 }

 /** Sceglie il repository su cui l'agente lavorerà. */
 function selectGithubRepo(repo: GithubRepoLink) {
 persistActiveGithubRepo(repo);
 setActiveGithubRepo(repo);
 }

 /**
 * "Aggiungi al progetto": se c'è una conversazione attiva la sposta nel
 * progetto scelto, altrimenti il progetto diventa quello predefinito per le
 * prossime chat.
 */
 function addToProject(projectId: string) {
 setSelectedProjectId(projectId);
 if (activeId) moveConversationToProject(activeId, projectId);
 setSidebarView("projects");
 }

 // Il menu "+" può chiedere di usare una skill: la richiesta finisce
 // nell'input come testo, cosi' l'utente la rivede e la modifica prima di
 // inviarla.
 useEffect(() => {
 const onUseSkill = (e: Event) => {
 const detail = (e as CustomEvent<{ name?: string }>).detail;
 const name = detail?.name?.trim();
 if (!name) return;
 setInput((prev) =>
 (prev ? `${prev} ` : "") + plusLabels.useSkill.replace("{name}", name),
 );
 };
 window.addEventListener("agentcloud:use-skill", onUseSkill);
 return () => window.removeEventListener("agentcloud:use-skill", onUseSkill);
 }, [plusLabels.useSkill]);
 const [renameValue, setRenameValue] = useState("");
 // Azioni sotto la risposta AI: "copiato" è un feedback temporaneo, il pollice
 // su/giù è una preferenza locale della conversazione (nessuna API di feedback
 // oggi: non inventiamo una chiamata che non esiste).
 const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
 const { readingMsgId, toggleReadAloud } = useReadAloud(locale, activeId);
 const [msgFeedback, setMsgFeedback] = useState<Record<string, "up" | "down">>({});
 // Preferenze pollice su/giù ripristinate al mount: sopravvivono al reload
 // senza bisogno di un backend (vedi commento sopra).
 useEffect(() => {
 try {
 const raw = localStorage.getItem("agentcloud-msg-feedback");
 if (raw) setMsgFeedback(JSON.parse(raw));
 } catch {
 // localStorage non disponibile: si parte senza feedback.
 }
 }, []);
 // Freemium giornaliero: il blocco autoritativo arriva dal server (402) — vedi banner limite sopra l'input
 //
 // Per chi è abbonato il limite non è sui messaggi ma sul POOL DI TOKEN del
 // piano: budget condiviso fra gli agenti del piano, misurato nel periodo di
 // abbonamento. È quello che l'utente deve vedere: quanto ha consumato e
 // quanto gli resta.
 type TokenBudget = {
 planId: string | null;
 tokenLimit: number;
 used: number;
 remaining: number;
 ratio: number;
 periodEnd: string | null;
 level: "ok" | "warning" | "critical";
 exhausted: boolean;
 };
 type DailyLimitInfo =
 | { unlimited: true; budget?: TokenBudget }
 | {
 unlimited: false;
 remaining: number;
 /** Crediti della prova (+ inviti), crediti del giorno (piano Free) o messaggi del giorno (ospiti). */
 limit: number;
 /** Piano Free e demo ospiti: prossimo reset a mezzanotte UTC. */
 resetAt: string | null;
 /** Prova gratuita (null per gli ospiti). */
 trial: { endsAt: string; expired: boolean } | null;
 /** Prova finita: solo l'assistente, con i crediti giornalieri. */
 onFreePlan: boolean;
 /** Crediti extra ancora disponibili (0 = niente inviti validi). */
 bonusAvailable: number;
 bonusEarned: number;
 /** Messaggi extra per referral, per il copy del banner inviti. */
 bonusPerReferral: number;
 /** Codice invito dell'utente, per costruire /signup?ref=… */
 inviteCode: string | null;
 };
 const [dailyLimit, setDailyLimit] = useState<DailyLimitInfo | null>(null);
 // Limiti mostrati accanto all'account nella sidebar.
 const [usageLimits, setUsageLimits] = useState<UsageLimits | null>(null);
 // Bump per ricaricare il contatore dopo ogni risposta completata.
 const [limitTick, setLimitTick] = useState(0);
 const limitSlug = selectedAgentSlugs.length === 1 && selectedAgentSlugs[0] ? selectedAgentSlugs[0] : null;

 /**
 * Riga del budget di token, pronta per il render.
 *
 * Il testo è localizzato qui (il componente `TokenBudgetLine` è solo
 * presentazione) e resta `null` per chi non ha un budget: gli abbonati
 * hanno il pool, gli altri (piano gratuito) no.
 */
 const tokenBudgetLine = (() => {
 const budget = dailyLimit?.unlimited ? dailyLimit.budget : undefined;
 if (!budget) return null;
 const text = budget.exhausted
 ? t(dict.chat.tokenBudgetExhausted, {
 limit: formatTokens(budget.tokenLimit),
 })
 : t(dict.chat.tokenBudget, {
 used: formatTokens(budget.used),
 limit: formatTokens(budget.tokenLimit),
 date: budget.periodEnd
 ? new Date(budget.periodEnd).toLocaleDateString(undefined, {
 day: "numeric",
 month: "short",
 })
 : "-",
 });
 return { ratio: budget.ratio, level: budget.level, text };
 })();

 // Piano gratuito (prova, piano Free, o demo giornaliera per gli ospiti)
 // e budget di token del piano: mostrati sopra l'input.
 //
 // L'agente è opzionale nella richiesta: senza agent il server risponde con
 // il pool principale dell'utente, così il budget è visibile anche prima di
 // aver scelto un agente (è il budget del piano che l'utente ha comprato).
 useEffect(() => {
 let cancelled = false;
 const qs = limitSlug ? `?agent=${encodeURIComponent(limitSlug)}` : "";
 fetch(`/api/agent/limit${qs}`, { credentials: "same-origin" })
 .then((r) => (r.ok ? r.json() : null))
 .then((data) => {
 if (cancelled || !data) return;
 setUsageLimits({
 windows: data.windows ?? null,
 trial: data.trial ? { used: data.used, limit: data.limit, endsAt: data.trial.endsAt, freeResetAt: data.onFreePlan ? data.resetAt : null } : null,
 unenforced: Boolean(data.unenforced),
 });
 if (data.unlimited) {
 // Abbonato: nessun limite di messaggi, ma c'è il budget di token.
 const p = data.pool;
 setDailyLimit({
 unlimited: true,
 budget: p
 ? {
 planId: p.planId ?? null,
 tokenLimit: Number(p.tokenLimit) || 0,
 used: Number(p.used) || 0,
 remaining: Number(p.remaining) || 0,
 ratio: Number(p.ratio) || 0,
 periodEnd: p.periodEnd ?? null,
 level: (p.level ?? "ok") as "ok" | "warning" | "critical",
 exhausted: Boolean(data.exhausted),
 }
 : undefined,
 });
 } else if (typeof data.remaining === "number") {
 setDailyLimit({
 unlimited: false,
 remaining: data.remaining,
 limit: data.limit ?? 5,
 resetAt: typeof data.resetAt === "string" ? data.resetAt : null,
 trial:
 data.trial && typeof data.trial.endsAt === "string"
 ? { endsAt: data.trial.endsAt, expired: Boolean(data.trial.expired) }
 : null,
 onFreePlan: Boolean(data.onFreePlan),
 bonusAvailable: Number(data.bonus?.available) || 0,
 bonusEarned: Number(data.bonus?.earned) || 0,
 bonusPerReferral: Number(data.bonus?.perReferral) || 3,
 inviteCode: typeof data.inviteCode === "string" ? data.inviteCode : null,
 });
 }
 })
 .catch(() => {});
 return () => {
 cancelled = true;
 };
 }, [limitSlug, limitTick]);
 const creditsCopy = usageMeterCopy(locale);
 const dailyResetTime =
 dailyLimit && !dailyLimit.unlimited && dailyLimit.resetAt
 ? new Date(dailyLimit.resetAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
 : "—";
 // Piano Free con un agente selezionato: solo l'assistente è incluso.
 const freeAgentLocked = Boolean(dailyLimit && !dailyLimit.unlimited && dailyLimit.onFreePlan && selectedAgentSlugs.some(Boolean));
 // null = chiuso; "" = limite dell'assistente, senza un agente da sbloccare.
 const [paywallSlug, setPaywallSlug] = useState<string | null>(null);
 // Feedback "copiato" del link di invito nel banner paywall.
 const [inviteCopied, setInviteCopied] = useState(false);

 /**
 * Copia il link di invito personale (/signup?ref=…): ogni persona che si
 * registra da quel link completando l'auth aggiunge messaggi alla prova
 * gratuita (vedi lib/billing/free-usage.ts).
 */
 const copyInviteLink = useCallback(() => {
 if (!dailyLimit || dailyLimit.unlimited || !dailyLimit.inviteCode) return;
 const url = `${window.location.origin}/signup?ref=${encodeURIComponent(dailyLimit.inviteCode)}`;
 const done = () => {
 setInviteCopied(true);
 window.setTimeout(() => setInviteCopied(false), 2000);
 };
 // Fallback select + execCommand: serve sia dove la Clipboard API non
 // esiste (context non secure, webview) sia quando writeText RIFIUTA
 // (permesso negato, documento non focalizzato). Prima il rifiuto finiva
 // in un catch silenzioso: l'utente cliccava "Copia link" e non succedeva
 // nulla, senza alcun indizio.
 const fallback = () => {
 const ta = document.createElement("textarea");
 ta.value = url;
 ta.style.position = "fixed";
 ta.style.opacity = "0";
 document.body.appendChild(ta);
 ta.select();
 try {
 document.execCommand("copy");
 done();
 } catch {
 // Il link resta visibile nel banner: l'utente può copiarlo a mano.
 }
 document.body.removeChild(ta);
 };
 if (navigator.clipboard?.writeText) {
 navigator.clipboard.writeText(url).then(done).catch(fallback);
 return;
 }
 fallback();
 }, [dailyLimit]);
 // Id dell'ultimo messaggio utente inviato: la sua bolla entra con
 // l'animazione `animate-msg-send` (si azzera da sola dopo l'animazione).
 const [justSentId, setJustSentId] = useState<string | null>(null);
 // Preferenze rapide (pannello della rotella): agente usato dalle nuove chat e
 // dimensione del testo dell'area messaggi. Persistite in localStorage.
 const [defaultAgentSlug, setDefaultAgentSlug] = useState("");
 // Default salvato che punta a un agente NON più esistente/online: si parte
 // puliti (nessuna selezione) e si avvisa in modo discreto, MAI con errori.
 const [defaultAgentFallback, setDefaultAgentFallback] = useState<string | null>(null);
 const [chatTextSize, setChatTextSize] = useState<ChatTextSize>("md");
 const initializedRef = useRef(false);
 const CHAT_HISTORY_KEY = "agentcloud_chat_history_v2";
 // Streaming per-conversazione anche come ref: la coda dei messaggi (Invio
 // premuto mentre la chat genera) va processata alla fine dello stream, dove
 // lo stato React del render corrente non è ancora aggiornato.
 const streamingRef = useRef<Set<string>>(new Set());
 // Controller per fermare la generazione (pulsante Stop): uno per
 // conversazione, così lo stop non tocca mai gli altri stream.
 const abortControllers = useRef<Map<string, AbortController>>(new Map());
 // Conversazioni fermate dall'utente: l'AbortError in volo non deve
 // diventare una bolla di errore.
 const stopRequested = useRef<Set<string>>(new Set());
 /**
 * Conferma umana dei tool che modificano documenti esistenti. Quando il server
 * manda `tool_confirm`, salviamo il token (firmato lato server: il client non
 * può cambiare tool o argomenti) e la funzione che riprende la stessa
 * richiesta con l'approvazione.
 */
 const resumesRef = useRef(new Map<string, (token: string) => Promise<void>>());
 // Una per chat: più chat possono aspettare l'utente nello stesso momento.
 const [pendingApprovals, setPendingApprovals] = useState<Record<string, {
 toolName: string;
 token: string;
 agentName?: string;
 toolInput?: Record<string, unknown>;
 detail?: string;
 preview?: string;
 }>>({});
 const pendingApproval = activeId ? pendingApprovals[activeId] : undefined;
 function clearApproval(convId: string) {
 resumesRef.current.delete(convId);
 setPendingApprovals((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== convId)));
 }
 // File attualmente aperto nel pannello di anteprima (slug del blocco
 // <agentcloud_file>). Nullo = pannello chiuso.
 const [previewSlug, setPreviewSlugState] = useState<string | null>(null);
 const setPreviewSlug = useCallback((slug: string | null) => {
 setPreviewSlugState(slug);
 rememberPanel(PREVIEW_PANEL_KEY, slug);
 }, []);
 useEffect(() => {
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setPreviewSlugState(readPanel(PREVIEW_PANEL_KEY));
 }, []);
 // Contatore per il reset del pannello dopo restore/edit dell'utente.
 const [panelEpoch, setPanelEpoch] = useState(0);
 // Ultimo file sincronizzato col DB: evita di ripostare a ogni token.
 const syncedFilesRef = useRef<string>("");

 /** Approva il tool in attesa e riprende la generazione. */
 async function approvePending() {
 const pending = pendingApproval;
 const resume = activeId ? resumesRef.current.get(activeId) : undefined;
 if (!activeId || !pending || !resume) return;
 clearApproval(activeId);
 try {
 await resume(pending.token);
 } catch {
 // La ripresa riporta gli errori nell'ActivityFeed come ogni altra run.
 }
 }

 /** Annulla: nessun tool eseguito, la chat torna disponibile. */
 function denyPending() {
 if (activeId) clearApproval(activeId);
 }

 /** Ferma la generazione in corso senza errori e senza perdere il parziale. */
 function stopStreaming(convId: string) {
 stopRequested.current.add(convId);
 // Lo Stop vale per tutto il turno: anche i subagenti della conversazione.
 stopConversationSubagents(convId);
 // Le richieste di permesso ancora aperte vengono negate.
 window.agentcloud?.approvals?.cancel();
 try {
 abortControllers.current.get(convId)?.abort();
 } catch {
 // nessuno stream attivo: niente da fermare
 }
 }
 // Messaggi in atteso per conversazione: la bolla è già visibile, l'invio
 // all'API parte appena la generazione in corso termina.
 const queueRef = useRef<Record<string, { text: string; pending: ChatAttachment[]; msgId: string }[]>>({});
 const [queuedMsgs, setQueuedMsgs] = useState<Record<string, "waiting" | "merging">>({});
 // Risposta in corso a cui si può ancora aggiungere un messaggio (stesso
 // account, un solo agente, mai Ghost): vedi src/lib/chat/steering.ts.
 const runsRef = useRef<Record<string, { runId: string; task: string }>>({});
 /** Bolle visibili ma non ancora inviate di una conversazione. */
 function queuedIdsOf(convId: string): Set<string> {
 return new Set((queueRef.current[convId] ?? []).map((q) => q.msgId));
 }

 function unqueue(convId: string, ids: string[]) {
 const rest = (queueRef.current[convId] ?? []).filter((q) => !ids.includes(q.msgId));
 if (rest.length > 0) queueRef.current[convId] = rest;
 else delete queueRef.current[convId];
 setQueuedMsgs((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.includes(id))));
 }

 /**
 * Il messaggio riguarda il lavoro in corso? Lo decide il server, che in quel
 * caso lo passa alla risposta. Qui resta in coda finché non arriva l'evento
 * `steer_merged`: se qualcosa va storto parte da solo a fine risposta.
 */
 async function offerToRun(convId: string, messageId: string, message: string) {
 const run = runsRef.current[convId];
 if (!run || !run.task.trim()) return;
 try {
 const res = await fetch("/api/chat/steer", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ runId: run.runId, messageId, task: run.task, message }),
 });
 const { merge } = (await res.json()) as { merge?: boolean };
 if (merge && runsRef.current[convId]?.runId === run.runId) {
 setQueuedMsgs((prev) => (prev[messageId] ? { ...prev, [messageId]: "merging" } : prev));
 }
 } catch {
 // Resta in coda.
 }
 }

 // Bozze per conversazione: testo e allegati non ancora inviati. Quando si
 // cambia chat la bozza corrente viene salvata qui e viene ripristinata quella
 // di destinazione, così il testo o un'immagine preparati in una chat non
 // "viaggiano" dentro un'altra e non finiscono nel messaggio sbagliato.
 const draftsRef = useRef<Record<string, { input: string; attachments: ChatAttachment[] }>>({});

 const messagesRef = useRef<HTMLDivElement>(null);
 const inputRef = useRef<HTMLTextAreaElement>(null);

 const artifactCreate = artifactCreateFor(locale);

 // Copia sincronizzata delle conversazioni: dentro sendMessage (async) lo
 // stato React è quello del render precedente, quindi la cronologia va letta
 // da qui per restare corretta anche quando parte un messaggio in coda.
 const conversationsRef = useRef<LocalConversation[]>([]);
 useEffect(() => {
 conversationsRef.current = conversations;
 }, [conversations]);
 /**
 * True se la conversazione indicata è una chat fantasma.
 *
 * Fonte di verità: il flag `ephemeral` sulla conversazione (non lo stato
 * della UI): se i due divergono, vince il dato e la conversazione non
 * viene mai persistita.
 */
 function isEphemeralConv(id: string | null): boolean {
 if (!id) return false;
 return isEphemeralConversation(
 conversationsRef.current.find((c) => c.id === id),
 );
 }
 // True finché l'utente è in fondo alla conversazione. L'auto-scroll scatta
 // solo allora: in streaming gli aggiornamenti parola per parola scorrono il
 // contenitore direttamente (istantaneo, niente animazione smooth che lotta
 // col dito), e la lettura dei messaggi più vecchi non viene mai interrotta
 // da uno "strattone" verso il basso.
 const stickToBottom = useRef(true);

 const activeConv = conversations.find((c) => c.id === activeId);
 const messages = useMemo(() => activeConv?.messages ?? [], [activeConv]);
 // Compattazione del contesto (vedi chat/context-compaction.ts): stima del
 // prossimo invio e conversazioni che stanno scrivendo il riepilogo.
 const [compactingConvs, setCompactingConvs] = useState<string[]>([]);
 const compactingRef = useRef<Set<string>>(new Set());
 const activeContextUsage = useMemo(
 () => (activeConv ? contextUsage(activeConv.messages, activeConv.context) : null),
 [activeConv],
 );
 const isStreamingActive = streamingConvs.includes(activeId ?? "");
 // La conversazione attiva è una chat fantasma? (titolo, salvataggio file e
 // richieste al backend dipendono da questo flag).
 const activeIsEphemeral = isEphemeralConversation(activeConv);

 /**
 * File di un messaggio: versioni già salvate + eventuale blocco che sta
 * arrivando ora nello stream. `parseChatFiles` è chiamato a ogni token, ma
 * solo per l'ultimo messaggio dell'assistente (gli altri sono immutabili).
 */
 const filesOfMessage = useCallback(
 (msg: LocalMessage, isLive: boolean): ChatFileRecord[] => {
 const blocks = isLive ? parseChatFiles(msg.content).files : [];
 // Solo i blocchi completi: un file che il modello sta ancora scrivendo non
 // deve comparire (card, chip in sidebar, anteprima) mentre cresce, con il
 // contatore righe che cambia. Compare quando è pronto, a fine messaggio.
 const complete = blocks.filter((b) => b.status !== "streaming");
 if (complete.length === 0) return msg.files ?? [];
 return mergeFileRecords(msg.files, complete, activeConv?.created_at);
 },
 [activeConv?.created_at],
 );

 /** File della conversazione aperta, dal più recente. */
 const conversationFiles = useMemo(() => {
 const out: { record: ChatFileRecord; messageId: string; agentSlug?: string }[] = [];
 for (const msg of messages) {
 if (msg.role !== "assistant") continue;
 const isLive = isStreamingActive && msg.id === messages[messages.length - 1]?.id;
 for (const record of filesOfMessage(msg, isLive)) {
 out.push({ record, messageId: msg.id, agentSlug: msg.agentSlug });
 }
 }
 return out.reverse();
 }, [messages, isStreamingActive, filesOfMessage]);

 // Artefatti installati come app desktop: ogni modifica fatta in chat arriva
 // al server, da cui il client si aggiorna all'apertura. Il contenuto visto
 // per primo fa solo da riferimento: aprire una vecchia chat non riscrive nulla.
 const canInstallApps = isAuthenticated && Boolean(activeId) && !activeIsEphemeral;
 const appContents = useRef(new Map<string, string>());
 useEffect(() => {
 if (!canInstallApps || isStreamingActive) return;
 const done = new Set<string>();
 for (const { record } of conversationFiles) {
 const key = `${activeId}:${record.slug}`;
 // conversationFiles parte dal messaggio più recente: vale la prima occorrenza.
 if (done.has(key) || !isInstallable(record)) continue;
 done.add(key);
 const content = currentVersion(record).content;
 const seen = appContents.current.get(key);
 appContents.current.set(key, content);
 if (seen !== undefined && seen !== content) void updateSavedApp(key, record).catch(() => undefined);
 }
 }, [canInstallApps, isStreamingActive, conversationFiles, activeId]);

 const latestAssistantFileChanges = useMemo<ChatFileChange[]>(() => {
 let lastUserIndex = -1;
 for (let index = messages.length - 1; index >= 0; index--) {
 if (messages[index].role === "user") {
 lastUserIndex = index;
 break;
 }
 }

 const turnStart = lastUserIndex + 1;
 const turnFiles = new Map<string, ChatFileRecord>();
 for (let index = turnStart; index < messages.length; index++) {
 const message = messages[index];
 if (message.role !== "assistant") continue;

 const isLive = isStreamingActive && index === messages.length - 1;
 const records = isLive
 ? mergeFileRecords(
 message.files,
 parseChatFiles(message.content).files,
 activeConv?.created_at,
 )
 : filesOfMessage(message, false);
 for (const record of records) turnFiles.set(record.slug, record);
 }

 const previousMessages = messages.slice(0, turnStart).reverse();
 return Array.from(turnFiles.values()).flatMap((record) => {
 const currentContent = record.versions[record.versions.length - 1]?.content;
 if (currentContent === undefined) return [];

 let previousContent = "";
 for (const message of previousMessages) {
 if (message.role !== "assistant") continue;

 const previousRecord = message.files?.find((file) => file.slug === record.slug);
 if (previousRecord?.versions.length) {
 previousContent = previousRecord.versions[previousRecord.versions.length - 1].content;
 break;
 }

 const previousBlock = parseChatFiles(message.content).files.find(
 (file) => file.id === record.slug,
 );
 if (previousBlock) {
 previousContent = previousBlock.content;
 break;
 }
 }

 if (isMediaFile(record.type)) return [];
 const lines = diffLines(previousContent, currentContent);
 return lines.length > 0 ? [{ slug: record.slug, name: record.name, lines }] : [];
 });
 }, [messages, isStreamingActive, filesOfMessage, activeConv?.created_at]);

 const activePreviewFile = useMemo(() => {
 if (!previewSlug) return null;
 for (const entry of conversationFiles) {
 if (entry.record.slug === previewSlug) return withAllVideoVersions(entry.record, conversationFiles.map((f) => f.record));
 }
 return null;
 }, [previewSlug, conversationFiles]);

 const isPreviewStreaming =
 !!activePreviewFile &&
 isStreamingActive &&
 messages[messages.length - 1]?.role === "assistant" &&
 parseChatFiles(messages[messages.length - 1].content).files.some(
 (f) => f.id === activePreviewFile.slug && f.status === "streaming",
 );

 /** Chiede al modello di rigenerare un file interrotto o troppo grande. */
 const retryFile = useCallback(
 (record: ChatFileRecord) => {
 if (!activeId) return;
 void handleSendWithText(
 `Il file "${record.name}" non è stato creato correttamente. Ricrealo con lo stesso id "${record.slug}".`,
 activeId,
 );
 },
 // handleSendWithText è stabile: non richiede dipendenze per non ricreare
 // la callback a ogni render.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 [activeId],
 );

 /** Salva il file su Drive/Docs/Notion passando dal tool dell'agente collegato. */
 const saveFileToIntegration = useCallback(
 (provider: "google-drive" | "google-docs" | "notion", record: ChatFileRecord, content: string) => {
 if (!activeId) return;
 void handleSendWithText(
 `Salva il contenuto del file "${record.name}" su ${provider === "google-drive" ? "Google Drive" : provider === "google-docs" ? "Google Docs" : "Notion"}.`,
 activeId,
 );
 void content;
 },
 // eslint-disable-next-line react-hooks/exhaustive-deps
 [activeId],
 );

 /**
 * Aggiunge una versione al file e aggiorna il blocco nel messaggio: così la
 * modifica (restore o editing utente) è quella che l'agente vede al turno
 * dopo, che persiste nel reload e che finisce nel sync verso il DB.
 */
 const pushFileVersion = useCallback((slug: string, content: string, createdBy: "ai" | "user") => {
 setConversations((prev) =>
 prev.map((c) => {
 let touched = false;
 const messages = c.messages.map((m) => {
 const rec = (m.files ?? []).find((f) => f.slug === slug);
 if (!rec) return m;
 touched = true;
 const nextVersion = rec.currentVersion + 1;
 const versions = [
 ...rec.versions,
 { version: nextVersion, content, created_at: new Date().toISOString(), created_by: createdBy },
 ];
 const files = (m.files ?? []).map((f) =>
 f.slug === slug ? { ...f, currentVersion: nextVersion, updated: true, versions } : f,
 );
 return { ...m, files, content: replaceFileBlockContent(m.content, slug, content) };
 });
 return touched ? { ...c, messages } : c;
 }),
 );
 setPanelEpoch((n) => n + 1);
 }, []);

 /** Ripristina una versione precedente come NUOVA versione (mai distruttivo). */
 const handleRestoreFile = useCallback(
 (record: ChatFileRecord, version: number) => {
 const v = record.versions.find((x) => x.version === version);
 if (!v) return;
 pushFileVersion(record.slug, v.content, "user");
 },
 [pushFileVersion],
 );

 /** Salva una modifica utente come nuova versione (created_by=user). */
 const handleEditFile = useCallback(
 (record: ChatFileRecord, content: string) => {
 pushFileVersion(record.slug, content, "user");
 },
 [pushFileVersion],
 );

 // Titolo dell'intestazione: il nome dell'agente attivo quando ne è selezionato
 // uno (CTA marketplace o selettore in sidebar), altrimenti il nome generico
 // dell'assistente.
 // Admin / possessori del codice vedono l'intero catalogo (stessa gestione
 // degli utenti normali, con cronologia)
 const effectiveAvailableAgents = useMemo(() => {
 if (availableAgents.length > 0) return availableAgents;
 return [];
 }, [availableAgents]);

 // ── Automazioni dalla chat ────────────────────────────────────────────
 // Testi di automazioni, comandi "/" e chat secondaria (modulo dedicato).
 const toolsCopy = useMemo(() => chatToolsCopy(locale), [locale]);
 const workCopy = useMemo(() => sessionWorkCopy(locale), [locale]);
 const [automationRequest, setAutomationRequest] = useState<AutomationRequest | null>(null);
 // Sale a ogni chiusura del dialog: la vista Azioni pianificate si ricarica.
 const [schedulesReload, setSchedulesReload] = useState(0);
 // Chat secondaria aperta su un passaggio selezionato di una risposta.
 const [sideChat, setSideChat] = useState<SideChatSource | null>(null);

 // Sandbox della conversazione (chat web): stato e modifiche, condivisi da
 // pannello di lavoro e barra Riepilogo.
 // Ghost: nessuna sandbox (la chat non deve lasciare tracce, nemmeno file).
 // I video usano la stessa sandbox anche nell'app desktop, dove per il resto
 // c'è il terminale del computer.
 const videoConversationId = isAuthenticated && !isGhostMode ? activeId : null;
 const videoStatus = useSandboxStatus(videoConversationId).status;
 const sandboxConversationId = terminalBridge ? null : videoConversationId;
 const sandboxStatus = terminalBridge ? null : videoStatus;
 const attach = useChatAttachments(
 videoConversationId && videoStatus?.enabled
 ? { conversationId: videoConversationId, allowed: videoStatus.allowed, copy: toolsCopy.video }
 : null,
 );
 const saveVideo = desktopFolders()?.saveVideo;
 const videoFolder =
 activeLocalFolder && saveVideo
 ? {
 name: activeLocalFolder.name,
 save: (fileName: string, data: ArrayBuffer) => saveVideo(activeLocalFolder.id, fileName, data),
 }
 : null;
 const sandboxChangesData = useSandboxChanges(sandboxConversationId, Boolean(sandboxStatus?.allowed));
 const workspaceSandbox = useMemo(
 () => ({ status: sandboxStatus, changes: sandboxChangesData.changes, changesState: sandboxChangesData.state }),
 [sandboxStatus, sandboxChangesData.changes, sandboxChangesData.state],
 );
 // Barra Riepilogo (solo schermi larghi): sempre visibile dal piano Pro in su,
 // nella prova (che è di Pro) e per gli account senza limiti.
 const summaryVisible =
 workspaceAvailable &&
 Boolean(
 usageLimits &&
 (usageLimits.unenforced ||
 (usageLimits.windows
 ? ["Pro", "Max"].includes(usageLimits.windows.planName ?? "")
 : usageLimits.trial && !usageLimits.trial.freeResetAt)),
 );
 /** Chat laterale dal launcher: senza citazione, con l'ultima risposta come contesto. */
 const openSideChatFromLauncher = useCallback(() => {
 const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant")?.content ?? "";
 setSideChat({ source: lastAnswer, quote: "" });
 }, [messages]);
 useWorkspaceShortcuts(
 {
 changes: () => openWorkspace("changes"),
 // Senza app desktop il Browser non c'è: il tasto resta al browser.
 browser: () => {
 if (!browserBridge) return false;
 openWorkspace("browser");
 },
 files: () => openWorkspace("files"),
 terminal: () => (workspaceOpen && workspaceTab === "terminal" ? closeWorkspace() : openWorkspace("terminal")),
 sideChat: () => (sideChat ? setSideChat(null) : openSideChatFromLauncher()),
 },
 workspaceAvailable,
 );
 const closeSideChat = useCallback(() => setSideChat(null), []);
 // Solo gli agenti attivi sull'account possono eseguire da soli: è la
 // stessa regola che il server applica alla creazione.
 const automationAgents = useMemo(
 () =>
 ownedAgentSlugs.map((slug) => ({
 slug,
 name:
 effectiveAvailableAgents.find((a) => a.slug === slug)?.name ??
 AGENTS.find((a) => a.slug === slug)?.name ??
 slug,
 })),
 [ownedAgentSlugs, effectiveAvailableAgents],
 );

 /**
 * Apre "Nuova automazione". `text` (da /pianifica) vince sulla chat; senza
 * testo le istruzioni sono le richieste della conversazione aperta.
 */
 function openAutomation(choice: AutomateChoice, text?: string) {
 const conv = conversationsRef.current.find((c) => c.id === activeId);
 const fromConversation = conv ? instructionsFromConversation(conv.messages) : "";
 const instructions = text?.trim() || fromConversation || input.trim();
 const titled = conv && conv.messages.length > 0 ? conv.title : "";
 setAutomationRequest({
 preset: choice === "monday" ? "weekly" : "daily",
 weekday: 1,
 name: titled || instructions.split("\n")[0].replace(/^- /, "").slice(0, 80),
 instructions,
 fromChat: !text?.trim() && Boolean(fromConversation),
 agentSlug: selectedAgentSlugs.find((s) => ownedAgentSlugs.includes(s)),
 });
 }

 // Business Brain dell'account: copia locale aggiornata all'apertura, così
 // la chat usa la versione salvata anche da un altro dispositivo.
 // Profilo dell'attività attiva (selettore dell'header della dashboard):
 // l'id arriva dal server, così vale anche quello scelto su un altro dispositivo.
 useEffect(() => {
 if (!isAuthenticated) return;
 void fetch("/api/businesses", { cache: "no-store" })
 .then((res) => (res.ok ? res.json() : null))
 .then((data: { activeId?: string | null } | null) => {
 if (data?.activeId) writeActiveBusinessLocal(data.activeId);
 return fetchBrain(readActiveBusinessLocal());
 })
 .catch(() => fetchBrain(readActiveBusinessLocal()));
 }, [isAuthenticated]);

 // ── Comandi "/" ───────────────────────────────────────────────────────
 // Avviso breve sotto il menu dei comandi (es. "nessuna risposta da fermare").
 const [slashNotice, setSlashNotice] = useState<string | null>(null);
 useEffect(() => {
 if (!slashNotice) return;
 const timer = setTimeout(() => setSlashNotice(null), 4000);
 return () => clearTimeout(timer);
 }, [slashNotice]);

 /**
 * Compatta la conversazione: i messaggi vecchi diventano un riepilogo scritto
 * dall'AI, salvato come divisore "compact" (in Ghost resta in memoria come il
 * resto della chat). Restituisce i messaggi aggiornati, oppure null se non
 * c'era niente da compattare o il riepilogo non è riuscito: in quel caso si
 * continua con la conversazione intera.
 */
 async function compactConversation(
 convId: string,
 { manual, excludeId, signal }: { manual: boolean; excludeId?: string; signal?: AbortSignal },
 ): Promise<LocalMessage[] | null> {
 const conv = conversationsRef.current.find((c) => c.id === convId);
 if (!conv || compactingRef.current.has(convId)) return null;
 const plan = compactionPlan(conv.messages.filter((m) => m.id !== excludeId));
 if (!plan) {
 if (manual) setSlashNotice(toolsCopy.context.nothingToCompact);
 return null;
 }
 compactingRef.current.add(convId);
 setCompactingConvs((prev) => [...prev, convId]);
 setSlashNotice(toolsCopy.context.compacting);
 try {
 const res = await fetch("/api/chat/compact", {
 method: "POST",
 signal,
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(
 withEphemeralFlag(
 {
 messages: capCompactMessages(plan.toSummarize.map((m) => ({ role: m.role, content: m.content }))),
 previousSummary: plan.previousSummary ?? undefined,
 },
 isEphemeralConversation(conv),
 ),
 ),
 });
 const data = (await res.json().catch(() => null)) as { summary?: unknown } | null;
 const summary = typeof data?.summary === "string" ? data.summary.trim() : "";
 if (!res.ok || !summary) throw new Error("compaction failed");
 const divider: LocalMessage = {
 id: generateId(),
 role: "system",
 systemKind: "compact",
 content: "",
 summary,
 compactedCount: plan.toSummarize.length,
 created_at: new Date().toISOString(),
 };
 // Il ref va aggiornato subito: sendMessage costruisce la cronologia da lì.
 const latest = conversationsRef.current.find((c) => c.id === convId)?.messages ?? conv.messages;
 const next = insertCompactDivider(latest, plan.lastId, divider);
 conversationsRef.current = conversationsRef.current.map((c) => (c.id === convId ? { ...c, messages: next } : c));
 setConversations((prev) =>
 prev.map((c) => (c.id === convId ? { ...c, messages: insertCompactDivider(c.messages, plan.lastId, divider) } : c)),
 );
 setSlashNotice(null);
 return next;
 } catch {
 // Stop dell'utente: nessun avviso, il messaggio non parte.
 setSlashNotice(stopRequested.current.has(convId) ? null : toolsCopy.context.failed);
 return null;
 } finally {
 compactingRef.current.delete(convId);
 setCompactingConvs((prev) => prev.filter((id) => id !== convId));
 }
 }

 /** `/commit`, `/ship`, `/code-review`…: partono come messaggio, il server li spiega all'agente. */
 function runGitCommand(id: GitCommandId, arg: string) {
 if (!activeId) return;
 const local = desktopTerminal() !== null && activeLocalFolder?.branch;
 if (!activeGithubRepo && !local) {
 setSlashNotice(workCopy.needRepo);
 return;
 }
 if (id === "steward" && activeGithubRepo) {
 const { owner, repo } = activeGithubRepo;
 const now = Date.now();
 const number = Number(/\d+/.exec(arg)?.[0]) || undefined;
 patchGithub(activeId, (work) => {
 const same = work?.owner === owner && work.repo === repo && (!number || number === work.number) ? work : undefined;
 return { owner, repo, ...(number ? { number } : {}), ...same, at: now, autofix: autofixFrom(same?.pull, now) };
 });
 }
 submitMessage(`/${GIT_COMMANDS[id][0]}${arg ? ` ${arg}` : ""}`, activeId, []);
 }

 function runSlashCommand(id: SlashCommandId, arg: string) {
 const copy = toolsCopy.slash;
 if (isGitCommand(id)) {
 runGitCommand(id, arg);
 return;
 }
 if (id === "plan") {
 openAutomation("daily", arg);
 return;
 }
 if (id === "agent") {
 // "" = assistente generale; altrimenti uno degli agenti disponibili.
 const target = arg ? matchAgent(arg, effectiveAvailableAgents) : null;
 if (arg && !target) {
 setSlashNotice(copy.agentNotFound);
 return;
 }
 const slug = target?.slug ?? "";
 const already = slug ? selectedAgentSlugs.length === 1 && selectedAgentSlugs[0] === slug : selectedAgentSlugs.length === 0;
 if (!already) toggleAgent(slug);
 return;
 }
 if (id === "compact") {
 if (activeId && !streamingRef.current.has(activeId)) void compactConversation(activeId, { manual: true });
 return;
 }
 if (id === "stop") {
 if (activeId && isTyping) {
 stopStreaming(activeId);
 setSlashNotice(copy.stopped);
 } else {
 setSlashNotice(copy.nothingToStop);
 }
 return;
 }
 const destinations: Record<"connect" | "brain" | "approvals", string> = {
 connect: arg ? `/dashboard/connections?q=${encodeURIComponent(arg.toLowerCase())}` : "/dashboard/connections",
 brain: "/dashboard/brain",
 approvals: "/dashboard/approvals",
 };
 window.location.assign(destinations[id]);
 }

 const slash = useSlashCommands({
 input,
 setInput: (value) => handleInputChange(value),
 copy: toolsCopy.slash,
 work: workCopy,
 agents: effectiveAvailableAgents,
 onRun: runSlashCommand,
 onUseSkill: (name) => handleInputChange(plusLabels.useSkill.replace("{name}", name)),
 onOpenPlugin: (slug) => window.location.assign(`/plugins/${slug}`),
 });

 // Catalogo localizzato per slug: serve agli avatar dei messaggi, alla pill
 // dell'agente che sta conversando e al selettore dell'header.
 const agentsBySlug = useMemo(() => {
 const map = new Map<string, Agent>();
 for (const a of AGENTS) map.set(a.slug, localizeAgent(a, locale, agentNames));
 return map;
 }, [locale, agentNames]);

 // Nome mostrato per la selezione attiva. Il catalogo dell'utente ha la
 // precedenza, poi il catalogo statico: una chat riaperta (o aperta senza
 // ?agent=) deve comunque mostrare il nome dell'agente selezionato.
 const activeAgentDisplayName =
 selectedAgentSlugs.length === 0
 ? dict.chat.assistantName
 : selectedAgentSlugs.length === 1
 ? effectiveAvailableAgents.find((a) => a.slug === selectedAgentSlugs[0])?.name ??
 agentsBySlug.get(selectedAgentSlugs[0])?.name ??
 (agentLabel && selectedAgentSlugs[0] ? agentLabel : undefined) ??
 dict.chat.assistantName
 : t(dict.chat.multiAgents, { count: selectedAgentSlugs.length });

 /** Agente che ha prodotto una bolla (null per l'assistente generico). */
 const agentForMessage = useCallback(
 (msg: LocalMessage) =>
 msg.agentSlug ? agentsBySlug.get(msg.agentSlug) ?? null : null,
 [agentsBySlug],
 );

 const selectedAgents = useMemo(
 () =>
 selectedAgentSlugs
 .map((slug) => agentsBySlug.get(slug))
 .filter((a): a is Agent => Boolean(a)),
 [selectedAgentSlugs, agentsBySlug],
 );

 const activeAgent = selectedAgents.length === 1 ? selectedAgents[0] : null;

 // Diagnostica: se il server conosce l'utente ma la sessione non è leggibile
 // dal browser, l'account resta mostrato (dati del server) — ma lo segnaliamo
 // in console, perché lo stesso problema riguarda anche navbar e carrello.
 useEffect(() => {
 if (!account || sidebarSession) return;
 const timer = setTimeout(() => {
 console.warn(
 "[account] sessione non leggibile dal browser (cookie sb-* assenti o non aggiornati): l'account è mostrato dai dati del server.",
 );
 }, 3000);
 return () => clearTimeout(timer);
 }, [account, sidebarSession]);

 // Identità mostrata nella sidebar account: prima quella risolta dal server
 // (immediata), poi — appena disponibile — la sessione letta nel browser, che
 // la sostituisce arricchendola con l'avatar.
 const accountEmail = sidebarSession?.user?.email || account?.email || "";
 // Thumbnail piccolo: l'avatar è mostrato a 28–36px, non serve il formato originale.
 const accountAvatarUrl = avatarThumbnail(
 sidebarSession?.user?.user_metadata?.avatar_url ||
 sidebarSession?.user?.user_metadata?.picture ||
 account?.avatarUrl ||
 null,
 64,
 );
 const accountLabelBase: string =
 sidebarSession?.user?.user_metadata?.full_name ||
 sidebarSession?.user?.email ||
 account?.name ||
 account?.email ||
 "";
 // Tooltip dell'avatar: nome e email quando entrambi presenti.
 const accountTooltip: string | null =
 accountLabelBase && accountEmail && accountLabelBase !== accountEmail
 ? `${accountLabelBase} · ${accountEmail}`
 : accountLabelBase || accountEmail || null;

 const chatAgentCatalog = useMemo(
  () => AGENTS.map((agent) => localizeAgent(agent, locale, agentNames)),
  [locale, agentNames],
 );
 const selectableAgents = useMemo(() => {
  const bySlug = new Map<string, Agent>();
  for (const available of effectiveAvailableAgents) {
   if (!available.slug) continue;
   const agent = agentsBySlug.get(available.slug);
   if (agent) bySlug.set(agent.slug, agent);
  }
  for (const slug of selectedAgentSlugs) {
   const agent = agentsBySlug.get(slug);
   if (agent) bySlug.set(agent.slug, agent);
  }
  return [...bySlug.values()];
 }, [effectiveAvailableAgents, agentsBySlug, selectedAgentSlugs]);

 /** Quante chat mostra la sidebar prima del pulsante "Mostra tutte". */
 const SIDEBAR_CONV_LIMIT = 8;

 /** Conversazioni visibili nella sidebar: stesse regole di prima (archivio e
 filtro progetto) ma con le chat fissate sempre per prime, subito sopra
 le altre così restano raggiungibili a un colpo d'occhio. */
 const visibleConversations = useMemo(() => {
 const list = conversations.filter(
 (c) =>
 (showArchived ? c.archived_at && !c.deleted_at : !c.archived_at && !c.deleted_at) &&
 (!selectedProjectId || c.projectId === selectedProjectId),
 );
 // Sort stabile: solo le fissate risalgono, il resto conserva l'ordine.
 return list
 .map((c, i) => ({ c, i }))
 .sort((a, b) => Number(!!b.c.pinned) - Number(!!a.c.pinned) || a.i - b.i)
 .map(({ c }) => c);
 }, [conversations, showArchived, selectedProjectId]);

 // Titolo dell'argomento al posto del primo messaggio copiato: si chiede una volta
 // per conversazione, comprese quelle vecchie che si vedono nella sidebar.
 const titledRef = useRef<Set<string>>(new Set());
 useEffect(() => {
 if (!isAuthenticated) return;
 for (const conv of visibleConversations.slice(0, SIDEBAR_CONV_LIMIT)) {
 const { id } = conv;
 const message = conv.messages.find((m) => m.role === "user")?.content.trim();
 if (!message || conv.ephemeral || titledRef.current.has(id) || !hasAutoTitle(conv, dict.chat.newChat)) continue;
 titledRef.current.add(id);
 void fetch("/api/chat/title", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ message: message.slice(0, 2000) }),
 })
 .then((r) => (r.ok ? r.json() : null))
 .then((data: { title?: string } | null) => {
 const title = data?.title;
 if (!title) return;
 // Nel frattempo l'utente può averla rinominata: vince il suo nome.
 setConversations((prev) =>
 prev.map((c) => (c.id === id && hasAutoTitle(c, dict.chat.newChat) ? { ...c, title } : c)),
 );
 })
 .catch(() => {});
 }
 }, [visibleConversations, isAuthenticated, dict.chat.newChat]);

 /** Elenco della vista "Chat e attivita": tutte le chat non eliminate,
  *  filtrate per stato/filtro attivo e per ricerca sul titolo, con le
  *  fissate sempre per prime. */
 const allChatsList = useMemo(() => {
  const q = chatsQuery.trim().toLowerCase();
  return conversations
  .filter((c) => {
   if (c.deleted_at) return false;
   if (chatsFilter === "active") return !c.archived_at;
   if (chatsFilter === "archived") return !!c.archived_at;
   if (chatsFilter === "pinned") return !!c.pinned;
   if (chatsFilter === "shared") return !!c.shareToken;
   return true;
  })
  .filter((c) => !q || c.title.toLowerCase().includes(q))
  .map((c, i) => ({ c, i }))
  .sort((a, b) => Number(!!b.c.pinned) - Number(!!a.c.pinned) || a.i - b.i)
  .map(({ c }) => c);
 }, [conversations, chatsFilter, chatsQuery]);

 /** Fissa o sfissa una conversazione in cima all'elenco della sidebar. */
 function toggleConversationPin(convId: string) {
 setConversations((prev) =>
 prev.map((c) => (c.id === convId ? { ...c, pinned: !c.pinned } : c)),
 );
 }

 /** Cambia l'agente della chat: il nuovo SOSTITUISCE il precedente (un solo
 agente per chat), mai in aggiunta. Il cambio resta NELLA STESSA
 conversazione e inserisce un divisore di sistema "agent-switch" che
 avvisa l'utente ("Ora stai parlando con X"): i messaggi precedenti
 restano visibili sotto il divisore. Unica eccezione: la chat nuova
 ancora vuota, che cambia agente sul posto senza divisore (niente da
 separare). Ricliccare l'agente attivo lo deseleziona (si torna
 all'assistente generico). */
 function toggleAgent(slug: string) {
 const next =
 !slug || (selectedAgentSlugs.length === 1 && selectedAgentSlugs[0] === slug)
  ? []
  : [slug];
 const resolveName = (s: string) =>
 effectiveAvailableAgents.find((a) => a.slug === s)?.name ??
 agentsBySlug.get(s)?.name ??
 (agentLabel && selectedAgentSlugs.includes(s) ? agentLabel : undefined) ??
 s;
 const activeConv = conversationsRef.current.find((c) => c.id === activeId);
 if (!activeConv) {
 setSelectedAgentSlugs(next);
 setActiveAgentId(next[0] ?? "");
 return;
 }
 const prevKey = selectedAgentSlugs.join("|");
 if (prevKey === next.join("|")) return;
 if (activeConv.messages.length === 0) {
 // Chat nuova ancora vuota: cambia agente sul posto, senza divisore.
 setSelectedAgentSlugs(next);
 setActiveAgentId(next[0] ?? "");
 setConversations((prev) =>
 prev.map((c) =>
 c.id === activeConv.id ? { ...c, agentSlugs: [...next] } : c,
 ),
 );
 return;
 }
 // Stessa chat: avvisa con un divisore prima di continuare.
 const fromSlug = selectedAgentSlugs[0];
 const toSlug = next[0];
 const divider: LocalMessage = {
 id: generateId(),
 role: "system",
 content: "",
 created_at: new Date().toISOString(),
 systemKind: "agent-switch",
 agentSlug: toSlug,
 agentName: toSlug ? resolveName(toSlug) : dict.chat.assistantName,
 switchFromSlug: fromSlug,
 switchFromName: fromSlug ? resolveName(fromSlug) : dict.chat.assistantName,
 };
 setSelectedAgentSlugs(next);
 setActiveAgentId(next[0] ?? "");
 setConversations((prev) =>
 prev.map((c) =>
 c.id === activeConv.id
 ? { ...c, agentSlugs: [...next], messages: [...c.messages, divider] }
 : c,
 ),
 );
 setMobileSidebarOpen(false);
 }

 /** Collaborare: AGGIUNGE un agente alla selezione senza sostituire quelli
 già presenti (il send loopa su tutti). Attivato dal "+" in basso nel
 selettore; la scelta di una riga in modalità normale resta radio
 (chiude il selettore, cambia agente). Se la chat ha già messaggi,
 un divisore di sistema avvisa che l'agente entra in collaborazione. */
 function addAgentToChat(slug: string) {
 // Niente duplicati: l'agente potrebbe essere già nella chat.
 if (selectedAgentSlugs.includes(slug)) {
 return;
 }
 const resolveName = (s: string) =>
 effectiveAvailableAgents.find((a) => a.slug === s)?.name ??
 agentsBySlug.get(s)?.name ??
 (agentLabel && selectedAgentSlugs.includes(s) ? agentLabel : undefined) ??
 s;
 const next = [...selectedAgentSlugs, slug];
 const activeConv = conversationsRef.current.find((c) => c.id === activeId);
 if (!activeConv) {
 setSelectedAgentSlugs(next);
 return;
 }
 // Unisco l'agente alla selezione: il "primario" resta il primo.
 // Con la chat ancora vuota non serve divisore.
 if (activeConv.messages.length === 0) {
 setSelectedAgentSlugs(next);
 setConversations((prev) =>
 prev.map((c) =>
 c.id === activeConv.id ? { ...c, agentSlugs: [...next] } : c,
 ),
 );
 return;
 }
 const divider: LocalMessage = {
 id: generateId(),
 role: "system",
 content: "",
 created_at: new Date().toISOString(),
 systemKind: "agent-switch",
 agentSlug: slug,
 agentName: resolveName(slug),
 switchFromName: resolveName(selectedAgentSlugs[0] ?? ""),
 addedAgent: true,
 };
 setSelectedAgentSlugs(next);
 setConversations((prev) =>
 prev.map((c) =>
 c.id === activeConv.id
 ? { ...c, agentSlugs: [...next], messages: [...c.messages, divider] }
 : c,
 ),
 );
 setMobileSidebarOpen(false);
 }

 // Categoria canonica (inglese): quella di `selectedAgents` è tradotta.
 const activeCategoryKey =
 selectedAgents.length === 1 ? AGENTS.find((a) => a.slug === selectedAgents[0].slug)?.category : undefined;
 const activeThinkingCategory =
 selectedAgents.length !== 1
 ? "general"
 : activeCategoryKey === "E-commerce & Finance"
 ? "ecommerce"
 : activeCategoryKey === "Customer Service"
 ? "support"
 : activeCategoryKey === "Business & Operations"
 ? "operations"
 : activeCategoryKey === "Marketing & Sales"
 ? "marketing"
 : "general";
 const activeThinkingPhrases = dict.chat.thinkingSteps[activeThinkingCategory];

 const [isAtBottom, setIsAtBottom] = useState(true);
 // Domanda dell'AI ancora senza risposta: chi è risalito nella chat non vede la
 // card in fondo, quindi un avviso sopra l'input la cita e ci porta.
 const lastMessage = messages[messages.length - 1];
 const waitingQuestion =
 !isTyping && !lastMessage?.questionAnswers ? lastMessage?.questions?.[0]?.question : undefined;
 // Il contenitore dei messaggi esiste solo quando c'è una conversazione, e
 // AnimatePresence lo monta DOPO l'animazione di uscita della schermata vuota:
 // al primo render con messaggi `messagesRef.current` è ancora null, quindi un
 // effetto che dipende solo da `hasMessages` non aggancerebbe mai i listener
 // (rotella, touch, osservatori). Teniamo il nodo anche nello stato così gli
 // effetti ripartono quando il contenitore è davvero nel DOM.
 const [messagesNode, setMessagesNode] = useState<HTMLDivElement | null>(null);
 const attachMessages = useCallback((node: HTMLDivElement | null) => {
 messagesRef.current = node;
 setMessagesNode(node);
 }, []);
 // Solo per lo scroll "smooth": gli eventi generati a metà animazione non
 // devono essere letti come uno scroll dell'utente.
 const smoothScrollUntil = useRef(0);
 // Ultima posizione di fondo impostata da NOI: serve a distinguere un vero
 // scroll dell'utente (scrollTop ben sopra il fondo) dagli eventi provocati dal
 // contenuto che cresce mentre il pin sta arrivando.
 const pinnedScrollTop = useRef(0);
 const lastTouchY = useRef<number | null>(null);
 const contentRef = useRef<HTMLDivElement>(null);
 // Il composer è `absolute` sopra il container di scroll: la parte della chat
 // che l'utente vede davvero finisce al bordo superiore del composer, non al
 // bordo del box di scroll. Serve a sapere se la coda dei messaggi si vede.
 const composerRef = useRef<HTMLDivElement>(null);
 // Il wrapper del composer ha un gradiente trasparente in cima: la linea che
 // copre davvero i messaggi è il dock interno (input, chip, selettore).
 const composerDockRef = useRef<HTMLDivElement>(null);
 const visibleChatBottom = useCallback((elRect: DOMRect) => {
 const dockRect = composerDockRef.current?.getBoundingClientRect();
 if (dockRect && dockRect.top < elRect.bottom) return dockRect.top;
 const composerRect = composerRef.current?.getBoundingClientRect();
 if (composerRect && composerRect.top < elRect.bottom) return composerRect.top;
 return elRect.bottom;
 }, []);
 /**
 * Distanza (px) fra la linea visibile sotto i messaggi e la coda della
 * conversazione.
 *
 * >= 0 → la fine dei messaggi si vede ancora (conversazione corta che sta
 * tutta nella view, oppure si è in fondo);
 * < 0 → la coda è fuori dalla vista (sotto il fondo o dietro il composer) e
 * solo a quel punto il bottone "Vai in fondo" ha senso comparire.
 */
 const contentEndGap = useCallback(() => {
 const el = messagesRef.current;
 const content = contentRef.current;
 if (!el || !content) return 0;
 const elRect = el.getBoundingClientRect();
 return visibleChatBottom(elRect) - content.getBoundingClientRect().bottom;
 }, [visibleChatBottom]);
 /**
 * True se i messaggi stanno nella view: non c'è un thread lungo da
 * "recuperare" in fondo. Il padding sotto i messaggi può far scorrere il
 * contenitore lo stesso, ma il bottone non deve comparire per quello.
 */
 const conversationFitsInView = useCallback(() => {
 const el = messagesRef.current;
 const content = contentRef.current;
 if (!el || !content) return true;
 const elRect = el.getBoundingClientRect();
 const visibleHeight = Math.max(0, visibleChatBottom(elRect) - elRect.top);
 return content.offsetHeight <= visibleHeight + GO_BOTTOM_OVERFLOW_PX;
 }, [visibleChatBottom]);
 /** Il bottone serve solo se il thread non ci sta e la coda è coperta. */
 const isConversationEndHidden = useCallback(() => {
 if (conversationFitsInView()) return false;
 return contentEndGap() < -GO_BOTTOM_OVERFLOW_PX;
 }, [conversationFitsInView, contentEndGap]);

 // Un solo scroll per frame: durante lo streaming arrivano decine di mutazioni
 // al secondo (ogni token) e ognuna chiamava scrollTo + due letture di
 // layout, provocando "scatti" visibili e lavoro inutile.
 const pinFrame = useRef<number | null>(null);
 const pendingSmooth = useRef(false);

 const unpin = useCallback(() => {
 stickToBottom.current = false;
 setIsAtBottom(!isConversationEndHidden());
 }, [isConversationEndHidden]);

 /**
 * Riporta in fondo la conversazione (istantaneo durante lo streaming, smooth
 * su richiesta).
 *
 * Non combatte con l'utente: se la posizione è più in alto del fondo che
 * abbiamo impostato NOI (es. sta trascinando la barra mentre l'AI scrive),
 * l'auto-scroll si stacca invece di riportarla giù a ogni token.
 */
 const pinToBottom = useCallback(
 (smooth = false, force = false) => {
 if (force) {
 // Richiesta esplicita dell'utente (bottone "Vai in fondo"): riaggancia
 // anche se l'auto-scroll era staccato.
 stickToBottom.current = true;
 setIsAtBottom(true);
 } else if (!stickToBottom.current) {
 return;
 }
 // Coalesce più richieste nello stesso frame. `smooth` "vince" perché è
 // un'azione esplicita dell'utente e deve completarsi.
 pendingSmooth.current = pendingSmooth.current || smooth;
 if (pinFrame.current !== null) return;
 pinFrame.current = requestAnimationFrame(() => {
 pinFrame.current = null;
 const el = messagesRef.current;
 if (!el) return;
 // L'utente può essersi staccato (rotella/touch/scroll) DOPO aver
 // schedulato questo frame: ricontrolla prima di forzare lo scroll,
 // altrimenti lo "strappo" verso il basso vince sullo scroll dell'utente.
 if (!force && !stickToBottom.current) return;
 const useSmooth = pendingSmooth.current;
 pendingSmooth.current = false;

 const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
 // La coda è fuori dalla vista? Solo in quel caso (e non per il mero
 // scorrimento del padding in fondo, né per un messaggio corto che sta
 // già a schermo) uno scroll dell'utente è un "risalito" che deve
 // staccare l'auto-scroll.
 const endHidden = isConversationEndHidden();
 const movedByUser =
 !force &&
 endHidden &&
 !atBottom &&
 Date.now() >= smoothScrollUntil.current &&
 el.scrollTop < pinnedScrollTop.current - 24;
 if (movedByUser) {
 unpin();
 return;
 }
 if (!force && !endHidden) {
 // La fine della conversazione si vede già: non c'è nulla da rivelare.
 // Scorre qui solo sposterebbe i messaggi senza mostrarne di nuovi (ed
 // è quello che faceva apparire il bottone su chat che stanno in view).
 // Aggancia il fondo corrente così lo scarto successivo è quello giusto.
 pinnedScrollTop.current = el.scrollTop;
 return;
 }
 if (useSmooth) smoothScrollUntil.current = Date.now() + 800;
 // `scrollTo` con `behavior:"smooth"` non si sovrappone bene: durante
 // lo streaming ogni token ne avvia uno nuovo e l'animazione si
 // interrompe a metà, producendo salti visibili. L'auto-scroll durante
 // la generazione è quindi sempre istantaneo; lo smooth resta solo per
 // le azioni esplicite dell'utente.
 el.scrollTo({ top: el.scrollHeight, behavior: useSmooth ? "smooth" : "auto" });
 // Rileggiamo il fondo DOPO lo scroll: durante il rendering il
 // contenuto può essere cresciuto, e un valore letto prima diverrebbe
 // stale, facendo scattare l'unpin al token successivo.
 pinnedScrollTop.current = el.scrollHeight - el.clientHeight;
 });
 },
 [unpin, isConversationEndHidden],
 );

 const handleMessagesScroll = () => {
 const el = messagesRef.current;
 if (!el) return;
 // Durante l'animazione di avvio gli eventi intermedi non sono dell'utente.
 if (Date.now() < smoothScrollUntil.current) return;
 const atScrollBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
 // Conversazione corta tutta in view, oppure si è già in fondo: il bottone
 // non serve. Compare solo se il thread è lungo e la coda è coperta.
 const endVisible = atScrollBottom || !isConversationEndHidden();
 setIsAtBottom(endVisible);
 if (!endVisible) {
 // Coda fuori dalla view e posizione più in alto del fondo che abbiamo
 // impostato NOI: è l'utente che è risalito a leggere, non il contenuto
 // che è cresciuto. Solo allora l'auto-scroll si stacca.
 if (el.scrollTop < pinnedScrollTop.current - 24) unpin();
 } else if (atScrollBottom) {
 // L'utente è tornato in fondo: da qui in poi si segue di nuovo lo stream.
 stickToBottom.current = true;
 }
 };

 // Cambio di conversazione: il fondo memorizzato è quello della conversazione
 // precedente e non va usato per decidere se l'utente si è spostato. Anche lo
 // stacco preso nella chat vecchia non deve portarsi dietro il bottone in
 // quella nuova, che si apre agganciata al fondo.
 useEffect(() => {
 pinnedScrollTop.current = 0;
 stickToBottom.current = true;
 setIsAtBottom(true);
 }, [activeId]);

 // Scroll quando i messaggi cambiano (incluso durante streaming)
 useEffect(() => {
 pinToBottom();
 }, [messages, pinToBottom]);

 // Con l'inizio dello streaming si parte dal fondo della conversazione.
 useEffect(() => {
 if (isTyping) pinToBottom(true);
 }, [isTyping, pinToBottom]);

 // Tastiera mobile (iOS): quando la tastiera si apre la root prende
 // l'altezza visibile reale; il fondo della conversazione va ancorato di
 // nuovo così l'input resta visibile sopra la tastiera.
 const { keyboardOpen, visualViewportHeight } = useKeyboardViewport();
 useEffect(() => {
 if (keyboardOpen) pinToBottom(true, true);
 }, [keyboardOpen, pinToBottom]);

 // Il contenuto cresce anche senza un nuovo messaggio (blocchi markdown che si
 // assestano, immagini/allegati che caricano, tool call che si espandono):
 // osserviamo l'altezza reale del contenuto e restiamo incollati al fondo
 // finché l'utente non risale. pinToBottom già coalesce per frame.
 useEffect(() => {
 const el = messagesNode;
 const content = contentRef.current;
 if (!el || !content || typeof ResizeObserver === "undefined") return;
 // Il contenuto può crescere o restringersi anche senza uno scroll: in quel
 // caso nessun evento di scroll arriva ed è qui che il bottone va aggiornato
 // (es. l'utente è fermo sopra la chat e la risposta che cresce nasconde la
 // coda). Con l'auto-scroll agganciato non si tocca nulla, così in streaming
 // il bottone non lampeggia.
 const syncEndVisibility = () => {
 const node = messagesRef.current;
 if (!node) return;
 const visible =
 node.scrollHeight - node.scrollTop - node.clientHeight < 100 ||
 !isConversationEndHidden();
 if (visible) setIsAtBottom(true);
 else if (!stickToBottom.current) setIsAtBottom(false);
 };
 const onContentChange = () => {
 pinToBottom();
 syncEndVisibility();
 };
 const observer = new ResizeObserver(onContentChange);
 observer.observe(content);
 const mutations = new MutationObserver(onContentChange);
 mutations.observe(content, { childList: true, subtree: true, characterData: true });
 return () => {
 observer.disconnect();
 mutations.disconnect();
 };
 }, [messagesNode, pinToBottom, isConversationEndHidden]);

 // Smette un frame di scroll pendente se il componente si smonta.
 useEffect(() => {
 return () => {
 if (pinFrame.current !== null) {
 cancelAnimationFrame(pinFrame.current);
 pinFrame.current = null;
 }
 };
 }, []);

 // Lo scroll manuale dell'utente (rotella verso l'alto, dito verso il basso)
 // stacca l'auto-scroll; tornare in fondo lo riattiva. Questi listener coprono
 // il caso in cui il contenitore non si muove (nessun overflow residuo) e il
 // caso della rotella: il rilevamento posizionale in handleMessagesScroll da
 // solo non basterebbe durante lo streaming.
 useEffect(() => {
 const el = messagesNode;
 if (!el) return;
 // C'è qualcosa da scorrere davvero? Se la conversazione sta tutta nella
 // view (messaggio corto, o overflow dovuto solo al padding in fondo) il
 // gesto (rotella su, dito giù) non è un "risalito": non deve staccare
 // l'auto-scroll né far comparire il bottone "Vai in fondo". `gap - scrollTop`
 // è la coda che si avrebbe tornando in cima allo scroll: è costante perché
 // il contenuto transla tutto di una quantità uguale.
 const endCanHide = () =>
 !conversationFitsInView() && contentEndGap() - el.scrollTop < -GO_BOTTOM_OVERFLOW_PX;
 const onWheel = (e: WheelEvent) => {
 if (e.deltaY < 0 && endCanHide()) stickToBottom.current = false;
 };
 const onTouchMove = (e: TouchEvent) => {
 const y = e.touches[0]?.clientY ?? null;
 if (y === null) return;
 const prev = lastTouchY.current;
 lastTouchY.current = y;
 if (prev !== null && y > prev + 4 && endCanHide()) stickToBottom.current = false;
 };
 const onTouchEnd = () => {
 lastTouchY.current = null;
 };
 el.addEventListener("wheel", onWheel, { passive: true });
 el.addEventListener("touchmove", onTouchMove, { passive: true });
 el.addEventListener("touchend", onTouchEnd, { passive: true });
 return () => {
 el.removeEventListener("wheel", onWheel);
 el.removeEventListener("touchmove", onTouchMove);
 el.removeEventListener("touchend", onTouchEnd);
 };
 }, [messagesNode, contentEndGap, conversationFitsInView]);

 // Sidebar account — usa lo stesso pattern affidabile di SidebarAccount:
 // salva l'intero Session object, ha mounted guard, e usa onAuthStateChange
 // come fonte primaria + getSession() come fallback dopo 1s.
 useEffect(() => {
 let mounted = true;
 const supabase = createClient();

 // onAuthStateChange è la fonte primaria — viene chiamato subito con la sessione corrente
 const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
 if (!mounted) return;
 setSidebarSession(nextSession);

 });

 // Fallback: se onAuthStateChange non si attiva entro 1s, prova getSession
 const fallback = setTimeout(() => {
 if (!mounted) return;
 supabase.auth.getSession().then(({ data }) => {
 if (!mounted) return;
 setSidebarSession(data.session);
 
 }).catch(() => {});
 }, 1000);

 return () => {
 mounted = false;
 clearTimeout(fallback);
 subscription.subscription.unsubscribe();
 };
 }, []);

 // Proprietà dei dati locali: prima di idratare la cronologia si stabilisce
 // CHI la sta usando. Se l'id utente è diverso dall'owner salvato, tutto il
 // contenuto localStorage della chat (cronologia, bozze, progetti, repo
 // GitHub, conversazioni demo dell'hero) appartiene all'account precedente e
 // viene CANCELLATO, non ereditato: il nuovo utente parte dalla chat vuota.
 // Se non c'è owner (primo utilizzo dopo questa correzione) si eredita: sono
 // i dati dello stesso utente scritti prima che l'owner venisse tracciato.
 const chatAccount = sidebarSession?.user?.id ?? null;
 useEffect(() => {
 if (!chatAccount) return;
 if (chatOwnerPreparedRef.current === chatAccount) return;
 chatOwnerPreparedRef.current = chatAccount;
 const owner = readChatAccountOwner();
 if (owner && owner !== chatAccount) {
 clearChatAccountData([CHAT_HISTORY_KEY, SUBAGENTS_STORAGE_KEY]);
 clearAllSubagents();
 // Stato in memoria: non deve sopravvivere nemmeno un giro prima del
 // re-render — la hydrate parte da storage pulito.
 setConversations([]);
 setActiveId(null);
 draftsRef.current = {};
 draftsRestoredRef.current = new Set();
 }
 writeChatAccountOwner(chatAccount);
 setChatAccountReady(true);
 }, [chatAccount]);

 // Check onboarding state. Il popup notifiche si decide DOPO: così non
 // compare mai sotto il tour (il render lo tiene nascosto finché è aperto).
 useEffect(() => {
 fetch("/api/user/onboarding")
 .then((r) => r.json())
 .then((data: { chat?: boolean }) => {
 if (data.chat === false) setShowOnboarding(true);
 return isAuthenticated ? notifPromptSeen() : true;
 })
 .then((seen) => {
 if (!seen) setNotifPrompt(true);
 })
 .catch(() => {});
 }, [isAuthenticated]);

 // Cronologia persistente: admin e utenti normali gestiti allo stesso modo.
 // Gate: parte solo quando l'account è risolto e il cambio account (se c'è
 // stato) ha già cancellato i dati dell'utente precedente — la cronologia
 // letta qui è per forza del chiamante.
 useEffect(() => {
 if (!chatAccountReady) return;
 try {
 const raw = localStorage.getItem(CHAT_HISTORY_KEY);
 if (raw) {
 const parsed = JSON.parse(raw) as LocalConversation[];
 if (Array.isArray(parsed) && parsed.length > 0) {
 // Difesa in profondità: una conversazione marcata `ephemeral` non
 // deve mai essere riletta dalla cronologia, nemmeno se un bug (o un
 // altro tab) l'avesse scritta. Qui viene scartata.
 const persistable = persistableConversations(parsed);
 // Dopo un reload nessuno step può essere ancora "in corso": i
 // running diventano completed così il feed resta coerente.
 const normalized = persistable.map((c) => ({
 ...c,
 messages: (c.messages ?? []).map((m) =>
 m.activity?.some((s) => s.status === "running")
 ? {
 ...m,
 activity: m.activity.map((s) =>
 s.status === "running" ? { ...s, status: "completed" as const } : s,
 ),
 }
 : m,
 ),
 }));
 setConversations((prev) => (prev.length === 0 ? normalized : prev));
 // Riapri la conversazione su cui l'utente era rimasto (se esiste
 // ancora), altrimenti la prima: così la bozza salvata compare subito.
 const remembered = readActiveConversation();
 const target =
 persistable.find((c) => c.id === remembered) ??
 (persistable[0] as LocalConversation | undefined);
 if (target?.id) {
 setActiveId((prev) => prev ?? target.id);
 // La conversazione riaperta porta con sé i suoi agenti: senza questo
 // la selezione (vuota dopo un reload) li rimuoverebbe al primo
 // invio, perché è la selezione corrente a essere salvata nel turno.
 const slugs = target.agentSlugs ?? [];
 if (slugs.length > 0) {
 setSelectedAgentSlugs((prev) => (prev.length > 0 ? prev : slugs));
 setActiveAgentId((prev) => prev || slugs[0] || "");
 }
 }
 }
 }
 } catch {
 // ignora
 }
 }, [chatAccountReady]);

 // Bozze dell'input persistite in localStorage: il testo scritto sopravvive a
 // un reload. Si idratano al mount (prima che `activeId` venga risolto) e si
 // riscrive solo il testo — gli allegati restano in memoria.
 const draftsHydratedRef = useRef(false);
 const draftsRestoredRef = useRef<Set<string>>(new Set());

 const persistDrafts = useCallback(() => {
 const out: Record<string, string> = {};
 const ephemeral = ephemeralConversationIds(conversationsRef.current);
 for (const [id, draft] of Object.entries(draftsRef.current)) {
 // Le bozze delle chat fantasma NON vengono scritte: la chat ghost non
 // deve lasciare traccia nemmeno del testo non inviato.
 if (ephemeral.has(id)) continue;
 if (draft.input) out[id] = draft.input;
 }
 saveChatDrafts(out);
 }, []);

 useEffect(() => {
 // Gate: l'idratazione parte solo dopo il check di proprietà, altrimenti
 // le bozze dell'account precedente verrebbero lette prima della pulizia.
 if (!chatAccountReady) return;
 const saved = readChatDrafts();
 for (const [id, text] of Object.entries(saved)) {
 draftsRef.current[id] = {
 input: text,
 attachments: draftsRef.current[id]?.attachments ?? [],
 };
 }
 draftsHydratedRef.current = true;
 }, [chatAccountReady]);

 // Ripristina la bozza della conversazione che diventa attiva, una sola volta:
 // da lì in poi il testo live è la fonte di verità. Non sovrascrive ciò che
 // l'utente sta già scrivendo (es. l'`initialQuery` che sta per essere inviato).
 useEffect(() => {
 if (!activeId || draftsRestoredRef.current.has(activeId)) return;
 draftsRestoredRef.current.add(activeId);
 const draft = draftsRef.current[activeId];
 if (draft?.input) setInput((prev) => (prev ? prev : draft.input));
 }, [activeId]);

 // Backstop per le modifiche che non passano da `handleInputChange` (voce,
 // suggerimenti, citazioni): la bozza persistita resta allineata. Non cancella
 // mai su input vuoto — la rimozione è esplicita — così il mount, quando
 // l'input è ancora "", non sovrascrive la bozza appena idratata.
 useEffect(() => {
 if (!activeId || !draftsHydratedRef.current || !input) return;
 draftsRef.current[activeId] = {
 input,
 attachments: draftsRef.current[activeId]?.attachments ?? [],
 };
 persistDrafts();
 }, [input, activeId, persistDrafts]);

 // Ricorda l'ultima conversazione aperta per riaprirla (con la sua bozza) al
 // reload invece della sola prima in cronologia. Una chat fantasma non viene
 // mai ricordata: al reload si riapre l'ultima chat normale.
 useEffect(() => {
 if (!activeId) return;
 if (isEphemeralConv(activeId)) return;
 saveActiveConversation(activeId);
 }, [activeId]);

 // Preferenze rapide salvate: si leggono al mount (solo client, localStorage)
 // per non far divergere l'HTML server-rendered da quello idratato. Il default
 // viene VALIDATO sul pool offerto: un agente rimosso o disattivato non deve
 // mai diventare una conversazione rotta — si azzera e si avvisa con calma.
 useEffect(() => {
 const preset = readDefaultAgent();
 if (preset && !availableAgents.some((a) => a.slug === preset)) {
 setDefaultAgentSlug("");
 setDefaultAgentFallback(preset);
 } else {
 setDefaultAgentSlug(preset);
 }
 setChatTextSize(readChatTextSize());
 setSidebarOpen(readSidebarOpen());
 }, []);

 // La scrittura di queste preferenze (agente predefinito, dimensione testo)
 // vive in AssistantSettingsPanel: qui si leggono soltanto.
 // I vecchi handler handleDefaultAgentChange/handleChatTextSizeChange erano
 // passati a un AppHeader che il prop quickSettings non consumava più.

 // Il peek flottante si chiude se la sidebar normale viene aperta o se si
 // entra in modalità Ghost (dove la sidebar è nascosta per definizione).
 useEffect(() => {
 if (sidebarOpen || isGhostMode) setSidebarPeek(false);
 }, [sidebarOpen, isGhostMode]);

 // Popup di ricerca chat: chiusura con Escape.
 useEffect(() => {
 if (!chatSearchOpen) return;
 function onKey(e: KeyboardEvent) {
 if (e.key === "Escape") setChatSearchOpen(false);
 }
 window.addEventListener("keydown", onKey);
 return () => window.removeEventListener("keydown", onKey);
 }, [chatSearchOpen]);

 // Sidebar: un unico setter per restringere e allargare, con persistenza.
 // Sparso in più posti lasciava la preferenza senza persistenza e senza un
 // modo per riaprire: qui passa tutto da qui.
 function setSidebar(open: boolean) {
 setSidebarOpen(open);
 saveSidebarOpen(open);
 // Sidebar ristretta: il menu account di fianco non ha più senso, si chiude.
 if (!open) setAccountMenuOpen(false);
 // Se si chiude (o si apre) la sidebar normale, il peek flottante si resetta.
 setSidebarPeek(false);
 }

 // Ctrl/Cmd+B alterna la sidebar. Scorciatoia da solo: si lascia passare
 // quando il focus è in un campo di testo (l'utente potrebbe voler digitare
 // quel tasto) o quando un tasto modificatore è premuto.
 // In modalità Ghost la sidebar resta nascosta: la scorciatoia non fa nulla.
 useEffect(() => {
 function onKeyDown(e: KeyboardEvent) {
 if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.altKey) return;
 if (isGhostMode) return;
 const el = document.activeElement;
 const tag = el?.tagName?.toLowerCase();
 if (tag === "input" || tag === "textarea" || (el as HTMLElement | null)?.isContentEditable) {
 return;
 }
 e.preventDefault();
 setSidebar(!sidebarOpen);
 }
 window.addEventListener("keydown", onKeyDown);
 return () => window.removeEventListener("keydown", onKeyDown);
 }, [sidebarOpen, isGhostMode]);

 // Salvataggio della cronologia. In streaming le conversazioni cambiano a
 // ogni token: serializzare l'intero storico (immagini incluse, come data URL)
 // a ogni chunk blocca il main thread. Si scrive quindi con un piccolo debounce
 // e si forza la scrittura se la pagina viene nascosta/chiusa.
 //
 // Modalità Ghost: `persistableHistory` esclude le conversazioni fantasma,
 // quindi nella cronologia salvata non compare mai una chat ghost.
 useEffect(() => {
 if (conversations.length === 0) return;
 const write = () => {
 try {
 // Le conversazioni fantasma sono escluse: la cronologia salvata non
 // contiene mai una chat ghost.
 localStorage.setItem(
 CHAT_HISTORY_KEY,
 JSON.stringify(persistableConversations(conversations)),
 );
 } catch {
 // Storage pieno o non disponibile — la cronologia resta in memoria.
 }
 };
 const timer = setTimeout(write, 400);
 const flush = () => {
 clearTimeout(timer);
 write();
 };
 window.addEventListener("pagehide", flush);
 return () => {
 clearTimeout(timer);
 window.removeEventListener("pagehide", flush);
 };
 }, [conversations]);

 // Persistenza lato DB dei file generati: la chat continua a funzionare anche
 // senza (i file vivono nel messaggio), ma così versioni e anteprime restano
 // disponibili su un altro dispositivo e nell'export dati.
 //
 // Modalità Ghost: i file prodotti in una chat fantasma NON vengono scritti
 // su DB (l'utente ha chiesto che nulla venga conservato).
 useEffect(() => {
 if (conversationFiles.length === 0) return;
 if (isEphemeralConv(activeId)) return;
 const payload = conversationFiles
 .slice()
 .reverse()
 .map(({ record, messageId, agentSlug }) => ({
 slug: record.slug,
 name: record.name,
 type: record.type,
 language: record.language,
 title: record.title,
 messageId,
 agentSlug,
 content: record.versions[record.versions.length - 1]?.content ?? "",
 }));
 // Firma del contenuto: evita di ripostare gli stessi file a ogni render.
 const signature = JSON.stringify(payload.map((f) => [f.slug, f.content.length, f.content.slice(-40)]));
 if (signature === syncedFilesRef.current) return;
 const timer = setTimeout(() => {
 syncedFilesRef.current = signature;
 void fetch("/api/chat/files", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ files: payload }),
 }).catch(() => {
 // Rete assente o API non migrata: la chat resta comunque completa.
 syncedFilesRef.current = "";
 });
 }, 1200);
 return () => clearTimeout(timer);
 }, [conversationFiles, activeId]);

 useEffect(() => {
 // Gate come la hydrate: con l'identità ancora da risolvere la conversazione
 // deep-link potrebbe anticipare la cronologia e impedirne il caricamento
 // (il check `prev.length > 0` non la caricerebbe più).
 if (!initialQuery || initializedRef.current) return;
 // App desktop: si è tornati qui con Indietro/Avanti, la domanda
 // nell'indirizzo è già stata inviata (vedi useDesktopChatHistory).
 const alreadySent = Boolean(window.history.state?.chatPlace);
 if (alreadySent && (chatAccountReady || isAuthenticated)) {
 // La cronologia salvata riapre la chat: qui si svuota solo l'input.
 setInput((prev) => (prev === initialQuery ? "" : prev));
 return;
 }
 if (!chatAccountReady) {
 if (!landingStart || isAuthenticated) return;
 // Ospite dalla landing: la domanda parte subito e riceve una risposta
 // vera dalla demo (messaggi gratuiti del giorno, contati dal server).
 // L'invito ad accedere arriva solo a messaggi finiti.
 initializedRef.current = true;
 const conv: LocalConversation = {
 id: generateId(),
 title: dict.chat.newChat,
 messages: [],
 created_at: new Date().toISOString(),
 };
 conversationsRef.current = [conv];
 setConversations([conv]);
 setActiveId(conv.id);
 setInput("");
 // L'ospite non ha cronologia salvata: riparte da una chat vuota.
 if (alreadySent) return;
 setInputCentered(false);
 setTimeout(() => handleSendWithText(initialQuery, conv.id), 100);
 return;
 }
 initializedRef.current = true;
 const conv: LocalConversation = {
 id: generateId(),
 title: dict.chat.newChat,
 messages: [],
 created_at: new Date().toISOString(),
 };
 setConversations([conv]);
 setActiveId(conv.id);
 // La query del deep-link è già stata inviata: lasciarla nell'input (e
 // quindi salvarla come bozza) la farebbe ricomparire al reload.
 setInput("");
 setTimeout(() => handleSendWithText(initialQuery, conv.id), 100);
 }, [initialQuery, chatAccountReady, landingStart, isAuthenticated, dict.chat.newChat]);

 // Importa come conversazioni ciò che la chat demo dell'hero ha salvato in
 // localStorage: la bozza live (chat hero in corso) più ogni conversazione che
 // il bottone reset dell'hero ha archiviato. Entrambe le chiavi vengono
 // consumate all'import.
 //
 // Gate: al cambio di account le chiavi hero vengono già cancellate dalla
 // pulizia di proprietà — senza gate l'import leggerebbe i messaggi demo
 // dell'account PRECEDENTE. Dopo il gate, quello che sopravvive è la chat
 // anonima fatta SOLO dall'utente appena entrato.
 useEffect(() => {
 if (!chatAccountReady) return;
 try { type StoredMsg = {
 id?: string;
 role: "user" | "assistant";
 content: string;
 created_at?: string;
 error?: boolean;
 // Allegati (immagini/file) salvati dall'hero: senza di qui l'immagine
 // inviata nella demo sparisce alla migrazione in /chat.
 attachments?: Pick<ChatAttachment, "id" | "name" | "kind" | "previewUrl">[];
 };

 const toConversation = (stored: StoredMsg[]): LocalConversation => ({
 id: generateId(),
 title: getConvTitle(stored as LocalMessage[], dict.chat.newChat),
 messages: stored.map((m) => ({
 id: m.id || generateId(),
 role: m.role,
 content: m.content,
 created_at: m.created_at || new Date().toISOString(),
 error: m.error,
 attachments: Array.isArray(m.attachments)
 ? m.attachments.filter((a) => {
 if (!a || typeof a.id !== "string" || typeof a.name !== "string") return false;
 // Le immagini senza anteprima non hanno nulla da mostrare
 if (a.kind === "image" && typeof a.previewUrl !== "string") return false;
 return true;
 })
 : undefined,
 })),
 created_at: new Date().toISOString(),
 });

 const imported: LocalConversation[] = [];

 const draftRaw = localStorage.getItem(HERO_CONVERSATION_STORAGE_KEY);
 if (draftRaw) {
 const stored = JSON.parse(draftRaw) as StoredMsg[];
 if (Array.isArray(stored) && stored.length > 0) {
 imported.push(toConversation(stored));
 }
 }

 const historyRaw = localStorage.getItem(HERO_CONVERSATION_HISTORY_KEY);
 if (historyRaw) {
 const list = JSON.parse(historyRaw) as StoredMsg[][];
 if (Array.isArray(list)) {
 // Prima la conversazione salvata più recente: sta in cima e si apre.
 for (let i = list.length - 1; i >= 0; i--) {
 const entry = list[i];
 if (Array.isArray(entry) && entry.length > 0) {
 imported.push(toConversation(entry));
 }
 }
 }
 }

 localStorage.removeItem(HERO_CONVERSATION_STORAGE_KEY);
 localStorage.removeItem(HERO_CONVERSATION_HISTORY_KEY);

 if (imported.length > 0) {
 setConversations((prev) => [...imported, ...prev]);
 if (!initialQuery) setActiveId(imported[0].id);
 return;
 }

 // Nessuna conversazione salvata da aprire: si parte da una vuota così
 // l'input è subito usabile (es. arrivando dalla CTA "Compra" del
 // marketplace su /chat?agent=...) invece di restare disabilitato.
 if (!initializedRef.current) {
 initializedRef.current = true;
 // Agenti della prima chat: quelli con cui l'utente è arrivato
 // (?agent=...) oppure l'agente predefinito scelto nel pannello rapido.
 const presetSlug = readDefaultAgent();
 const initialSlugs = selectedAgentSlugs.length > 0
 ? [...selectedAgentSlugs]
 : presetSlug
 ? [presetSlug]
 : [];
 const conv: LocalConversation = {
 id: generateId(),
 title: dict.chat.newChat,
 messages: [],
 created_at: new Date().toISOString(),
 agentSlugs: initialSlugs,
 };
 // La cronologia già caricata ha la precedenza: sovrascrivendola con
 // questa conversazione vuota l'intera cronologia dell'utente spariva a
 // ogni ricarica della pagina.
 setConversations((prev) => (prev.length > 0 ? prev : [conv]));
 setActiveId((prev) => prev ?? conv.id);
 }
 } catch {
 // Storage malformato — si riparte da zero.
 }
 }, [chatAccountReady]);

 // Salva la bozza della chat che sta per essere lasciata (testo + allegati):
 // `attach.take()` svuota gli allegati live restituendoli come snapshot.
 function saveActiveDraft() {
 if (!activeId) return;
 draftsRef.current[activeId] = { input, attachments: attach.take() };
 }

 // Ripristina la bozza della chat di destinazione (vuota se non ce n'è una).
 // Il testo live resta anche nel ref (aggiornato a ogni tasto) così la bozza
 // persistita non si perde: il ref è la fonte per il salvataggio in localStorage.
 function restoreDraft(id: string) {
 const draft = draftsRef.current[id];
 setInput(draft?.input ?? "");
 attach.restore(draft?.attachments ?? []);
 }

 function switchConversation(id: string) {
 if (id !== activeId) {
 saveActiveDraft();
 restoreDraft(id);
 }
 setActiveId(id);
 // Il pallino verde ha fatto il suo lavoro: la chat è stata vista.
 setConversations((prev) => prev.map((c) => (c.finished && (c.id === id || c.id === activeId) ? { ...c, finished: undefined } : c)));
 setSidebarView("chat");
 setMobileSidebarOpen(false);
 setSidebarPeek(false);
 setConversationMenuId(null);
 const conv = conversations.find((c) => c.id === id);
 if (conv?.agentSlugs) {
 setSelectedAgentSlugs(conv.agentSlugs);
 setActiveAgentId(conv.agentSlugs[0] ?? "");
 } else {
 // fallback to current global selection
 }
 }

 useDesktopChatHistory(activeId && !isGhostMode ? { id: activeId, view: sidebarView } : null, (place) => {
 if (!conversations.some((c) => c.id === place.id && !c.deleted_at)) return false;
 switchConversation(place.id);
 setSidebarView(place.view);
 return true;
 });

 /**
 * Crea una conversazione NUOVA (normale) e la rende attiva.
 * Usata da "Nuova chat" e dall'uscita dalla modalità Ghost.
 */
 function createNewConversation(): LocalConversation {
 // Dentro un progetto si ereditano i suoi agenti, altrimenti l'agente
 // predefinito del pannello rapido (vuoto = chat generica).
 const activeProject = selectedProjectId
 ? projectsRef.current.find((p) => p.id === selectedProjectId)
 : undefined;
 const agentSlugs = activeProject
 ? [...activeProject.agentSlugs]
 : defaultAgentSlug
 ? [defaultAgentSlug]
 : [];
 const conv: LocalConversation = {
 id: generateId(),
 title: dict.chat.newChat,
 messages: [],
 created_at: new Date().toISOString(),
 agentSlugs,
 projectId: selectedProjectId ?? undefined,
 };
 setConversations((prev) => [conv, ...prev]);
 setActiveId(conv.id);
 setSelectedAgentSlugs(agentSlugs);
 setActiveAgentId(agentSlugs[0] ?? "");
 restoreDraft(conv.id);
 return conv;
 }

 // ── Modalità Ghost (chat incognito) ────────────────────────────────────────

 /**
 * Pulizia della memoria della chat fantasma: chiude lo stream in corso e
 * libera la coda dei messaggi in attesa.
 *
 * Vive in un effect (e non dentro l'handler) per due motivi: l'evento è
 * comunque asincrono rispetto al click, e l'handler è una prop di un
 * componente custom — il React Compiler assume che una prop di questo tipo
 * possa essere chiamata durante il render e segnalerebbe come errore
 * l'accesso ai ref.
 */
 useEffect(() => {
 if (!ghostCleanupId) return;
 // Streaming in corso: si chiude il fetch, così nessuna risposta parziale
 // resta appesa e nulla viene scritto.
 stopStreaming(ghostCleanupId);
 streamingRef.current.delete(ghostCleanupId);
 setGhostCleanupId(null);
 }, [ghostCleanupId]);

 /**
 * Avvia (o riprende) la chat fantasma.
 *
 * - Se la conversazione aperta è vuota viene Riusata: diventa la chat
 * fantasma (marca `ephemeral`) e i suoi messaggi restano in memoria.
 * - Se ha già messaggi non viene toccata: si crea una NUOVA conversazione
 * fantasma, vuota. La chat precedente resta in cronologia, intatta.
 */
 function startGhostSession() {
 const current = conversationsRef.current.find((c) => c.id === activeId);
 if (current && current.messages.length === 0) {
 // Conversazione vuota: la stessa diventa la chat fantasma.
 setConversations((prev) =>
 prev.map((c) =>
 c.id === current.id
 ? {
 ...c,
 ephemeral: true,
 // Nessun titolo automatico in modalità Ghost: il titolo è
 // quello fisso della modalità, così non si "indovina" nulla
 // dal contenuto della chat.
 title: dict.chat.ghost.title,
 projectId: undefined,
 }
 : c,
 ),
 );
 ghost.enterGhostMode(current.id);
 } else {
 // Chat con messaggi (o nessuna chat aperta): nuova conversazione
 // fantasma vuota. Quella precedente non viene modificata né cancellata.
 const agentSlugs = selectedAgentSlugs.length
 ? [...selectedAgentSlugs]
 : defaultAgentSlug
 ? [defaultAgentSlug]
 : [];
 const conv: LocalConversation = {
 id: generateId(),
 title: dict.chat.ghost.title,
 messages: [],
 created_at: new Date().toISOString(),
 agentSlugs,
 ephemeral: true,
 };
 setConversations((prev) => [conv, ...prev]);
 setActiveId(conv.id);
 setSelectedAgentSlugs(agentSlugs);
 setActiveAgentId(agentSlugs[0] ?? "");
 ghost.enterGhostMode(conv.id);
 }
 // Input e allegati: la chat fantasma parte pulita.
 setInput("");
 attach.clear();
 setMobileSidebarOpen(false);
 setSidebarView("chat");
 setConversationMenuId(null);
 setShareConvId(null);
 }

 /**
 * Distrugge la sessione Ghost: rimuove la conversazione dallo stato, libera
 * bozze e coda ed esce dalla modalità. Nulla resta in memoria: è la fine
 * della chat fantasma.
 *
 * Lo stream in corso viene chiuso dall'effect di pulizia (vedi sopra).
 */
 const destroyGhostSession = () => {
 const gid = ghost.ghostConversationId;
 if (gid) {
 setGhostCleanupId(gid);
 setStreamingConvs((prev) => prev.filter((id) => id !== gid));
 setPartialConvs((prev) => prev.filter((id) => id !== gid));
 delete draftsRef.current[gid];
 delete queueRef.current[gid];
 // La chat fantasma non lascia nulla: nemmeno i suoi subagenti.
 removeConversationSubagents(gid);
 setConversations((prev) => prev.filter((c) => c.id !== gid));
 setActiveId((prev) => (prev === gid ? null : prev));
 }
 ghost.exitGhostMode();
 };

 /** Click sull'icona fantasma: entra o esce dalla modalità. */
 function handleGhostToggle() {
 setGhostDialog(null);
 if (isGhostMode) {
 // Uscita: se la chat fantasma ha messaggi, chiedi conferma (vengono
 // eliminati definitivamente). Se è vuota, si esce e basta.
 const gid = ghost.ghostConversationId;
 const conv = gid
 ? conversationsRef.current.find((c) => c.id === gid)
 : undefined;
 if (conv && conv.messages.length > 0) {
 setGhostDialog("exit");
 return;
 }
 destroyGhostSession();
 createNewConversation();
 return;
 }
 // Ingresso: se la chat aperta ha già messaggi, chiedi conferma e poi
 // parte una NUOVA chat fantasma (quella attiva resta in cronologia).
 const current = conversationsRef.current.find((c) => c.id === activeId);
 if (current && current.messages.length > 0) {
 setGhostDialog("enter");
 return;
 }
 startGhostSession();
 }

 /** Conferma del dialog "enter": nuova chat fantasma, la precedente resta. */
 function confirmGhostEnter() {
 setGhostDialog(null);
 startGhostSession();
 }

 /** Conferma del dialog "exit": la chat fantasma viene eliminata per sempre. */
 function confirmGhostExit() {
 setGhostDialog(null);
 destroyGhostSession();
 createNewConversation();
 }

 /**
 * "Nuova chat".
 *
 * Sta DOPO le funzioni Ghost a propósito: `destroyGhostSession` è chiamata
 * qui e deve essere dichiarata prima. Il React Compiler segnala come errore
 * l'uso di una funzione prima della sua dichiarazione.
 */
 function handleNewChat() {
 // Conserva la bozza della chat corrente prima di partire da una vuota.
 saveActiveDraft();
 setSidebarView("chat");
 // "Nuova chat" in modalità Ghost: la sessione fantasma viene distrutta
 // (niente resta in memoria) e si torna a una chat normale.
 if (isGhostMode) destroyGhostSession();
 createNewConversation();
 setMobileSidebarOpen(false);
 }

 /** Apre una nuova chat con il prompt del tipo artefatto scelto. */
 function startArtifactChat(prompt: string) {
 handleNewChat();
 setInput(prompt);
 setTimeout(() => inputRef.current?.focus(), 0);
 }

 // ── Progetti ─────────────────────────────────────────────────────────────
 function updateProjects(next: Project[]) {
 setProjects(next);
 saveProjects(next);
 }

 function openProjectCreate() {
 const activeProject = selectedProjectId
 ? projectsRef.current.find((p) => p.id === selectedProjectId)
 : undefined;
 setProjectFormName("");
 setProjectFormInstructions("");
 // Nuovo progetto dal filtro attivo: propone gli stessi agenti.
 setProjectFormAgents(activeProject ? [...activeProject.agentSlugs] : [...selectedAgentSlugs]);
 setProjectDeleteArmed(false);
 setProjectModal({ mode: "create" });
 }

 function openProjectEdit(id: string) {
 const p = projectsRef.current.find((x) => x.id === id);
 if (!p) return;
 setProjectFormName(p.name);
 setProjectFormInstructions(p.instructions ?? "");
 setProjectFormAgents([...p.agentSlugs]);
 setProjectDeleteArmed(false);
 setProjectModal({ mode: "edit", id });
 }

 function saveProjectModal() {
 if (!projectModal) return;
 if (projectModal.mode === "create") {
 const created = createProject(projectFormName, projectFormInstructions, projectFormAgents);
 if (!created) return;
 updateProjects([created, ...projectsRef.current]);
 setSelectedProjectId(created.id);
 } else {
 const name = projectFormName.trim().slice(0, 80);
 if (!name) return;
 const now = new Date().toISOString();
 updateProjects(
 projectsRef.current.map((p) =>
 p.id === projectModal.id
 ? {
 ...p,
 name,
 instructions: projectFormInstructions.trim()
 ? projectFormInstructions.trim().slice(0, 4000)
 : undefined,
 agentSlugs: [...projectFormAgents],
 updated_at: now,
 }
 : p,
 ),
 );
 }
 setProjectModal(null);
 }

 function deleteProject(id: string) {
 updateProjects(projectsRef.current.filter((p) => p.id !== id));
 // Le conversazioni restano, tornano senza progetto.
 setConversations((prev) => prev.map((c) => (c.projectId === id ? { ...c, projectId: undefined } : c)));
 if (selectedProjectId === id) setSelectedProjectId(null);
 setProjectModal(null);
 }

 function moveConversationToProject(convId: string, projectId: string | undefined) {
 setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, projectId } : c)));
 setConversationMenuId(null);
 }

 // Azioni conversazione: chiamate dal menù "⋯" (il menù chiude se stesso).
 function handleDelete(id: string) {
 // Cancellare la conversazione revoca anche l'eventuale link condiviso: lo
 // snapshot non deve sopravvivere alla conversazione che lo ha generato.
 const conv = conversationsRef.current.find((c) => c.id === id);
 if (conv?.shareToken) {
 void fetch(`/api/chat/share?token=${encodeURIComponent(conv.shareToken)}`, {
 method: "DELETE",
 }).catch(() => {});
 }
 delete draftsRef.current[id];
 delete queueRef.current[id];
 persistDrafts();
 // La sandbox della chat (e il suo snapshot) se ne va con la chat.
 if (isAuthenticated) void sandboxClient.remove(id).catch(() => {});
 clearSandboxCommands(id);
 removeConversationSubagents(id);
 setConversations((prev) => prev.filter((c) => c.id !== id));
 if (id === activeId) {
 // La bozza live apparteneva alla conversazione eliminata: si ripulisce,
 // così non resta testo orfano che verrebbe scartato al primo switch.
 setActiveId(null);
 setInput("");
 attach.clear();
 }
 setConversationMenuId(null);
 }

 function handleArchive(id: string) {
 setConversations((prev) =>
 prev.map((c) => (c.id === id ? { ...c, archived_at: c.archived_at ? undefined : new Date().toISOString() } : c))
 );
 setConversationMenuId(null);
 }

 // ── Condivisione in sola lettura: stato e chiamate in useShareLinks ──────
 const {
 shareConvId,
 setShareConvId,
 shareBusy,
 shareError,
 shareNotice,
 shareCopied,
 openShare: openShareDialog,
 shareUrlFor,
 createShareLink,
 copyShareLink,
 revokeShareLink,
 } = useShareLinks({ dict, locale, conversationsRef, setConversations });

 function openShare(id: string) {
 setConversationMenuId(null);
 openShareDialog(id);
 }

 function startRename(id: string, currentTitle: string) {
 setConversationMenuId(null);
 setRenamingId(id);
 setRenameValue(currentTitle);
 }

 function confirmRename(id: string) {
 if (!renameValue.trim()) return;
 setConversations((prev) =>
 prev.map((c) => (c.id === id ? { ...c, title: renameValue.trim() } : c))
 );
 setRenamingId(null);
 setRenameValue("");
 }

 /** Copia il testo della risposta: il feedback "Copiato" dura un attimo e si
 spegne da solo (stesso pattern dei pulsanti copia del resto della UI). */
 async function copyMessageContent(msg: LocalMessage) {
 try {
 await navigator.clipboard.writeText(msg.content);
 setCopiedMsgId(msg.id);
 window.setTimeout(() => {
 setCopiedMsgId((cur) => (cur === msg.id ? null : cur));
 }, 1600);
 } catch {
 // Clipboard negata dal browser: nessun feedback falso, il testo resta
 // selezionabile a mano.
 }
 }

 function toggleMessagePin(id: string) {
 setConversations((prev) =>
 prev.map((c) =>
 c.id === activeId
 ? { ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, pinned: m.pinned ? undefined : true } : m)) }
 : c,
 ),
 );
 }

 function openPinnedMessage(id: string) {
 // Si va a leggere più su: la risposta in corso non deve riportare in fondo.
 unpin();
 document.getElementById(`msg-${id}`)?.scrollIntoView({ block: "center" });
 }

 /** Apre una chat nuova con la storia fino a questo messaggio; l'originale resta com'è. */
 function forkMessage(msg: LocalMessage) {
 const conv = conversationsRef.current.find((c) => c.id === activeId);
 if (!conv || conv.ephemeral) return;
 const fork = forkConversation(conv, msg.id, dict.chat.newChat, conversationsRef.current.map((c) => c.title));
 if (!fork) return;
 // Il segnaposto di un messaggio con soli allegati non è testo dell'utente.
 const placeholder = msg.content === dict.common.imageAttached || msg.content === dict.common.fileAttached;
 draftsRef.current[fork.id] = { input: msg.role === "user" && !placeholder ? msg.content : "", attachments: [] };
 setConversations((prev) => [fork, ...prev]);
 switchConversation(fork.id);
 }

 /** Pollice su/giù: una sola preferenza per messaggio, riclicco per togliere.
 Vive in localStorage perché non esiste ancora un endpoint di feedback. */
 function toggleMessageFeedback(id: string, value: "up" | "down") {
 setMsgFeedback((prev) => {
 const next = { ...prev };
 if (next[id] === value) delete next[id];
 else next[id] = value;
 try {
 localStorage.setItem("agentcloud-msg-feedback", JSON.stringify(next));
 } catch {
 // Quota o storage negato: la preferenza resta solo in memoria.
 }
 return next;
 });
 }

 /** Rigenera l'ULTIMA risposta: la bolla viene tolta e la richiesta utente
 che l'ha generata viene rinviata, così non nasce un doppione. Solo
 l'ultimo messaggio è rigenerabile: su uno vecchio servirebbe scartare
 tutto quello che è venuto dopo. */
 function regenerateMessage(msg: LocalMessage) {
 if (!activeId || isTyping) return;
 const conv = conversationsRef.current.find((c) => c.id === activeId);
 if (!conv) return;
 const index = conv.messages.findIndex((m) => m.id === msg.id);
 if (index < 0) return;
 if (conv.messages.slice(index + 1).some((m) => m.role !== "system")) return;
 const previousUser = [...conv.messages.slice(0, index)]
 .reverse()
 .find((m) => m.role === "user");
 if (!previousUser) return;
 const nextMessages = conv.messages.filter((m) => m.id !== msg.id);
 // Il ref va aggiornato subito: sendMessage costruisce la cronologia da lì
 // e l'effect che lo sincronizza girerebbe dopo, con la bolla ancora dentro.
 conversationsRef.current = conversationsRef.current.map((c) =>
 c.id === conv.id ? { ...c, messages: nextMessages } : c,
 );
 setConversations((prev) =>
 prev.map((c) => (c.id === conv.id ? { ...c, messages: nextMessages } : c)),
 );
 void sendMessage(previousUser.content, conv.id, [], previousUser.id);
 }

 // L'ospite che finisce i messaggi della demo ritrova la conversazione dopo
 // l'accesso: la si scrive nella chiave che la chat importa al primo
 // caricamento con l'account (la stessa della demo nell'hero).
 function saveGuestConversationForSignup(convId: string) {
 const conv = conversationsRef.current.find((c) => c.id === convId);
 const messages = (conv?.messages ?? []).filter((m) => m.content?.trim() && !m.error);
 if (messages.length === 0) return;
 try {
 localStorage.setItem(
 HERO_CONVERSATION_STORAGE_KEY,
 JSON.stringify(
 messages.map((m) => ({ id: m.id, role: m.role, content: m.content, created_at: m.created_at })),
 ),
 );
 } catch {
 // Storage pieno o non disponibile: l'invito ad accedere resta comunque.
 }
 }

 async function handleSendWithText(text: string, convId: string) {
 if (!text.trim() || !convId) return;
 await sendMessage(text, convId, []);
 }

 /** Risposte dalla card delle domande dell'AI: restano sulla card e partono come messaggio. */
 function answerQuestions(msg: LocalMessage, answers: string[][]) {
 const convId = activeId;
 if (!convId || !msg.questions || isStreamingActive) return;
 const text = formatAskUserAnswers(msg.questions, answers);
 if (!text) return;
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? { ...c, messages: c.messages.map((m) => (m.id === msg.id ? { ...m, questionAnswers: answers } : m)) }
 : c,
 ),
 );
 void handleSendWithText(text, convId);
 }

 // Mostra subito la bolla del messaggio utente (con il titolo aggiornato).
 // Usata sia dall'invio immediato sia dalla coda, così un messaggio premuto
 // durante la generazione è visibile da subito e non sembra mai perduto.
 function appendUserMessage(text: string, convId: string, pending: ChatAttachment[], origin?: MessageOrigin): LocalMessage {
 // Nel fumetto utente non mostrare mai il filename: usa testo digitato o placeholder generico
 const displayText = text.trim() || (pending.length > 0 ? (pending.some((a) => a.kind === "image") ? dict.common.imageAttached : dict.common.fileAttached) : "");
 const userMsg: LocalMessage = {
 id: generateId(),
 role: "user",
 content: displayText,
 created_at: new Date().toISOString(),
 attachments: pending.map((a) => ({
 id: a.id,
 name: a.name,
 kind: a.kind,
 previewUrl: a.previewUrl,
 })),
 ...origin,
 };
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? {
 ...c,
 finished: undefined,
 messages: [...c.messages, userMsg],
 // Provvisorio: il titolo vero arriva dall'effect di /api/chat/title. Un nome
 // scelto a mano non si tocca, e una chat Ghost non deve rivelare di cosa parla.
 title: c.ephemeral
 ? dict.chat.ghost.title
 : hasAutoTitle(c, dict.chat.newChat)
 ? getConvTitle([...c.messages, userMsg], dict.chat.newChat)
 : c.title,
 }
 : c,
 ),
 );
 if (convId === activeId && inputCentered) setInputCentered(false);
 // La bolla entra con l'animazione di invio; l'id si azzera da solo dopo.
 setJustSentId(userMsg.id);
 window.setTimeout(() => {
 setJustSentId((cur) => (cur === userMsg.id ? null : cur));
 }, 600);
 return userMsg;
 }

 async function sendMessage(
 text: string,
 convId: string,
 pending: ChatAttachment[] = [],
 preAddedMsgId?: string,
 origin?: MessageOrigin,
 ) {
 const from = origin?.fromSession ?? conversationsRef.current.find((c) => c.id === convId)?.messages.find((m) => m.id === preAddedMsgId)?.fromSession;
 const baseText = withSessionOrigin(composeUserContent(text, pending), from);
 const visionBlocks = toVisionBlocks(pending);
 const hasImages = visionBlocks.length > 0;
 // Evita invio vuoto: serve testo o almeno un'immagine
 if ((!baseText || !baseText.trim()) && visionBlocks.length === 0) return;
 if (!convId) return;
 // Istruzioni del progetto (solo API, mai salvate nei messaggi): il modello
 // lavora sempre dentro il contesto del progetto della conversazione.
 const convForSend = conversationsRef.current.find((c) => c.id === convId);
 // Modalità Ghost: la richiesta viaggia con `ephemeral: true` e il server
 // non salva messaggi, titolo, file, embedding o notifiche della run.
 const sendIsEphemeral = isEphemeralConversation(convForSend);
 const projForSend = convForSend?.projectId
 ? projectsRef.current.find((p) => p.id === convForSend.projectId)
 : undefined;
 const projBlock = projectContextBlock(projForSend);
 // Brain del progetto se c'è, altrimenti quello dell'attività attiva.
 const brainBlock = brainContextBlock(
 (projForSend ? getBrain(projForSend.id) : null) ?? getBrain(readActiveBusinessLocal()),
 );
 const combined = [projBlock, brainBlock].filter(Boolean).join("\n\n");
 const apiText = combined ? `${combined}\n\n${baseText}` : baseText;
 const visionText = buildVisionText(apiText, hasImages);
 const apiContent: unknown = hasImages
 ? ([{ type: "text" as const, text: visionText }, ...visionBlocks] as unknown)
 : apiText;
 // Stessa conversazione già in generazione: rifiuta. La coda (Invio premuto
 // durante lo stream) è gestita in handleSend e riparte da qui a fine stream;
 // il ref evita lo stato React stale nelle chiamate in coda.
 if (streamingRef.current.has(convId)) return;
 if (convId === activeId) {
 setIsAtBottom(true);
 stickToBottom.current = true;
 }

 // Ids dei messaggi che crescono durante QUESTO invio: alla fine dello
 // stream vengono tolti da `streamingMsgIds` per riportare l'avatar.
 const convStreamingIds: string[] = [];

 // Messaggio già mostrato (caso coda): recupera la bolla esistente per non
 // duplicarla. Senza id la bolla viene creata qui (invio normale).
 let userMsg: LocalMessage | null = preAddedMsgId
 ? conversationsRef.current.find((c) => c.id === convId)?.messages.find((m) => m.id === preAddedMsgId) ?? null
 : null;
 if (!userMsg) userMsg = appendUserMessage(text, convId, pending, origin);

 let turnStartedAt = 0;
 let turnFailed = false;
 let turnAsked = false;
 let filesRung = 0;
 function startTurn() {
 turnStartedAt = Date.now();
 streamingRef.current.add(convId);
 setTurnStarts((prev) => ({ ...prev, [convId]: Date.now() }));
 setStreamingConvs((prev) => (prev.includes(convId) ? prev : [...prev, convId]));
 }
 startTurn();
 setPartialConvs((prev) => prev.filter((id) => id !== convId));

 // Aggiorna un singolo messaggio dell'assistente man mano che lo stream
 // arriva. Restituisce l'id stabile così i chunk successivi aggiornano la
 // stessa bolla. Quando `error` è impostato la bolla nasce come messaggio
 // di errore (nessuna risposta AI), con un link di contatto sotto.
 const patchAssistant = (
 assistantId: string,
 content: string,
 error = false,
 agent?: { slug: string; name: string },
 ) => {
 const queuedIds = queuedIdsOf(convId);
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? {
 ...c,
 messages: c.messages.some((m) => m.id === assistantId)
 ? c.messages.map((m) =>
 m.id === assistantId
 ? {
 ...m,
 content,
 agentSlug: m.agentSlug ?? agent?.slug,
 agentName: m.agentName ?? agent?.name,
 }
 : m,
 )
 : insertBeforeQueued(
 c.messages,
 {
 id: assistantId,
 role: "assistant",
 content,
 created_at: new Date().toISOString(),
 error: error || undefined,
 agentSlug: agent?.slug,
 agentName: agent?.name,
 },
 queuedIds,
 ),
 }
 : c,
 ),
 );
 };

 // Usa sempre il backend AI reale — nessuna risposta preimpostata. In caso
 // di errore si mostra una chiara bolla di errore con link di contatto.
 let responseText = "";
 // True se almeno un agente ha prodotto attività operativa (anche senza
 // testo): evita falsi "Empty response" nei turni fatti di soli tool.
 let convActivityProduced = false;
 // Messaggio di errore lato server (localizzato) catturato dallo stream SSE.
 let streamErrorMessage: string | null = null;
 let streamErrorCode: string | null = null;
 // Giri "agente → cartella del computer → agente" di questo messaggio.
 let clientToolRounds = 0;
 try {
 // Invia l'intera cronologia della conversazione così l'AI resta coerente
 // nei messaggi successivi (e risponde sempre sui dati piattaforma più
 // recenti).
 // Compattazione automatica: oltre l'80% della finestra del modello i
 // messaggi vecchi diventano un riepilogo prima dell'invio.
 const convBefore = conversationsRef.current.find((c) => c.id === convId);
 const beforeMessages = convBefore?.messages.filter((m) => m.id !== userMsg.id && !queuedIdsOf(convId).has(m.id)) ?? [];
 let compactedMessages: LocalMessage[] | null = null;
 if (convBefore && shouldAutoCompact(contextUsage(beforeMessages, convBefore.context, apiText), convBefore.context)) {
 // Stop ferma anche il riepilogo; oltre 45 secondi si invia la chat intera.
 const compactAbort = new AbortController();
 abortControllers.current.set(convId, compactAbort);
 const timer = setTimeout(() => compactAbort.abort(), 45_000);
 try {
 compactedMessages = await compactConversation(convId, {
 manual: false,
 excludeId: userMsg.id,
 signal: compactAbort.signal,
 });
 } finally {
 clearTimeout(timer);
 }
 if (stopRequested.current.has(convId)) throw new Error("stopped during compaction");
 }
 // Le API ricevono il riepilogo (campo contextSummary) e i messaggi dopo
 // l'ultimo divisore di compattazione.
 const compactView = apiView(
 compactedMessages ?? conversationsRef.current.find((c) => c.id === convId)?.messages ?? [],
 );
 const history = (
 compactView.history
 // La bolla appena creata è aggiunta sotto come apiContent: toglierla
 // dalla cronologia evita di inviare due volte lo stesso messaggio.
 // I divisori di sistema (cambio agente) restano solo visivi: mai alle API.
 // I messaggi ancora in coda partiranno dopo: qui non ci sono.
 ).filter((m) => m.id !== userMsg.id && m.role !== "system" && !queuedIdsOf(convId).has(m.id));
 const apiMessages: { role: "user" | "assistant"; content: unknown }[] = [
 // Le domande della card (`ask_user`) vanno al modello come testo.
 ...history.map((m) => ({ role: m.role as "user" | "assistant", content: withSessionOrigin(withAskedQuestions(m.content, m.questions), m.fromSession) })),
 { role: "user" as const, content: apiContent },
 ];
 const filesMap = toFilesMap(pending.filter((a) => a.kind !== "image"));

 // Contenuti correnti dei file/artifact della conversazione: servono ai
 // tool update_artifact/rewrite_artifact (e a read_file per nome). Oltre
 // i 100k caratteri si tronca con avviso (vedi artifact-edits).
 const targetFiles =
 convId === activeId
 ? conversationFiles.map((f) => f.record)
 : (convForSend?.messages ?? []).toReversed().flatMap((m) => (m.role === "assistant" ? filesOfMessage(m, false) : []));
 for (const record of targetFiles) {
 const last = record.versions[record.versions.length - 1];
 // Un video o un'immagine non è testo da riscrivere: si corregge con i suoi strumenti.
 if (!last || isMediaFile(record.type) || filesMap[record.slug] !== undefined) continue;
 const text =
 last.content.length > 100_000
 ? last.content.slice(0, 100_000) + "\n\n[...contenuto troncato a 100.000 caratteri per il contesto: chiedi all'utente la sezione da modificare o usa rewrite_artifact.]"
 : last.content;
 filesMap[record.slug] = text;
 if (record.name && filesMap[record.name] === undefined) filesMap[record.name] = text;
 }

 // L'utente può inserire quanti agenti vuole nella conversazione (selectedAgentSlugs).
 // Se nessun agente è selezionato → chat generica. Se uno o più → loop su /api/agent/run.
 // Un messaggio che parte in una chat non aperta usa gli agenti di quella chat.
 const targetSlugs = [...(convId === activeId ? selectedAgentSlugs : convForSend?.agentSlugs ?? [])];
 // Persisti la selezione nella conversazione per cronologia
 if (targetSlugs.length > 0 && convId === activeId) {
 setConversations((prev) =>
 prev.map((c) => (c.id === convId ? { ...c, agentSlugs: [...targetSlugs] } : c)),
 );
 }

 // Nome localizzato dell'agente che sta rispondendo: finisce nella pill
 // dell'header, nel prefisso della bolla (così il modello nei turni
 // multi-agente sa chi ha detto cosa) e nell'avatar del messaggio.
 const agentMeta = (slug: string) => ({
 slug,
 name:
 effectiveAvailableAgents.find((a) => a.slug === slug)?.name ??
 AGENTS.find((a) => a.slug === slug)?.name ??
 slug,
 });

 // I subagenti avviati per questo messaggio: il limite per messaggio e
 // l'attesa dei report guardano questo id.
 const subagentTurnId = crypto.randomUUID();

 // Altre chat dell'utente: chi risponde a un'altra chat può solo leggerle.
 const sessionsMode = isAuthenticated && !sendIsEphemeral ? (from ? "read" : "full") : undefined;

 // Messaggi scritti da qui in poi: il server li unisce a questa risposta se
 // riguardano la richiesta. Con più agenti ne riceverebbe uno solo: coda.
 const runId = isAuthenticated && !sendIsEphemeral && targetSlugs.length <= 1 ? crypto.randomUUID() : undefined;
 if (runId) runsRef.current[convId] = { runId, task: text };
 // Il piano mostrato in questo turno: torna al server quando la run riprende
 // dopo una pausa, perché lì la richiesta riparte da capo.
 let turnPlan: PlanItem[] = [];
 // Tempo e token della risposta, sommati fra le pause: li mostra l'ultima
 // bolla del turno (con più agenti, una somma per agente).
 let turnStats: MessageStats = { ms: 0, input: 0, output: 0 };
 let turnFirstBubble = 0;

 /** L'agente ha preso in carico questi messaggi: fanno parte della richiesta. */
 const mergeQueued = (ids: string[]) => {
 const merged = (queueRef.current[convId] ?? []).filter((q) => ids.includes(q.msgId));
 if (merged.length === 0) return;
 const mergedIds = merged.map((q) => q.msgId);
 unqueue(convId, mergedIds);
 const added = merged.map((q) => q.text).join("\n\n");
 if (runsRef.current[convId]) runsRef.current[convId].task += `\n\n${added}`;
 // Anche nella richiesta: se la run riprende dopo una pausa, il server
 // riceve di nuovo questi messaggi e non deve perdere l'aggiunta.
 const last = apiMessages[apiMessages.length - 1];
 last.content = Array.isArray(last.content)
 ? [...last.content, { type: "text", text: added }]
 : `${last.content}\n\n${added}`;
 setConversations((prev) =>
 prev.map((c) => (c.id === convId ? { ...c, messages: mergeIntoMessage(c.messages, userMsg.id, mergedIds) } : c)),
 );
 };

 async function streamOne(
 url: string,
 body: Record<string, unknown>,
 agent?: { slug: string; name: string },
 ) {
 // Abort dedicato a questo stream: il pulsante Stop chiude fetch +
 // reader senza toccare le altre conversazioni e senza bolla di errore.
 const controller = new AbortController();
 abortControllers.current.set(convId, controller);
 const segmentStartedAt = Date.now();
 let segmentUsage = { input: 0, output: 0 };
 if (!body.approval) {
 turnStats = { ms: 0, input: 0, output: 0 };
 turnFirstBubble = convStreamingIds.length;
 }
 // Richiesta di operazioni sulla cartella del computer (evento `client_tool`).
 let clientToolRequest: ClientToolRequest | null = null;
 let clientToolMessageId = "";
 const markSteps = (from: AgentStatus, to: AgentStatus) => {
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? {
 ...c,
 messages: c.messages.map((m) =>
 m.activity?.some((s) => s.status === from)
 ? {
 ...m,
 activity: m.activity.map((s) =>
 s.status === from ? { ...s, status: to, endedAt: Date.now() } : s,
 ),
 }
 : m,
 ),
 }
 : c,
 ),
 );
 };
 const patchSteps = (assistantId: string, updater: (steps: AgentStep[]) => AgentStep[]) => {
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? {
 ...c,
 messages: c.messages.map((m) =>
 m.id === assistantId ? { ...m, activity: updater(m.activity ?? []) } : m,
 ),
 }
 : c,
 ),
 );
 };
 try {
 const res = await fetch(url, {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(body),
 signal: controller.signal,
 });
 if (!res.ok) {
 let serverMessage: string | null = null;
 let code: string | null = null;
 try {
 const data = (await res.json()) as { error?: string; code?: string };
 if (data && typeof data.error === "string" && data.error.trim()) {
 serverMessage = data.error;
 }
 if (data && typeof data.code === "string") code = data.code;
 } catch {}
 if (serverMessage) streamErrorMessage = serverMessage;
 if (code) streamErrorCode = code;
 // propagate paywall immediately
 if (
 code === "FREE_LIMIT_REACHED" ||
 code === "TRIAL_ENDED" ||
 code === "TRIAL_CREDITS_USED"
 ) {
 if (!isAuthenticated && code === "FREE_LIMIT_REACHED") {
 // Ospite senza più messaggi: la conversazione va dove la chat
 // la importa dopo l'accesso, poi l'invito a registrarsi.
 saveGuestConversationForSignup(convId);
 setShowLandingAuthPrompt(true);
 } else {
 setPaywallSlug(agent?.slug ?? targetSlugs[0] ?? "");
 }
 // Il limite è davvero finito: ricarica i numeri del budget
 // giornaliero. Senza questo tick il banner resterebbe con i
 // valori del caricamento pagina e, una volta chiuso il modale,
 // non ci sarebbe più nulla che segnali il limite (e l'invito).
 setLimitTick((n) => n + 1);
 }
 // Budget di token esaurito: la risposta è "il tuo piano è finito,
 // puoi aggiornarlo" → stessa CTA del piano gratuito (l'utente non
 // ha un errore da capire, ha una quota da ricaricare).
 else if (code === "LIMIT_EXCEEDED" || code === "OVERAGE_CAP_REACHED") {
 setPaywallSlug(agent?.slug || targetSlugs[0] || null);
 }
 throw new Error("AI backend error");
 }
 if (!res.body) throw new Error("AI backend unavailable");
 const reader = res.body.getReader();
 const decoder = new TextDecoder();
 let buffer = "";
 let assistantId = "";
 let localText = "";
 // Batching a frame: patchAssistant riscrive l'intera cronologia a ogni
 // token e blocca il main thread. Si accumula il testo e si riversa al
 // massimo una volta per frame — la chat non si blocca più in generazione.
 let rafId = 0;
 let pendingText: string | null = null;
 const flushText = () => {
 rafId = 0;
 if (assistantId && pendingText !== null) {
 patchAssistant(assistantId, prefix + pendingText, false, agent);
 pendingText = null;
 }
 };
 const scheduleText = () => {
 pendingText = localText;
 if (!rafId) rafId = requestAnimationFrame(flushText);
 };
 const ensureAssistant = () => {
 if (!assistantId) {
 assistantId = generateId();
 // Finché l'id è in `streamingMsgIds` la riga mostra i puntini al
 // posto dell'avatar: l'avatar torna a fine messaggio.
 markStreamingMsg(assistantId);
 convStreamingIds.push(assistantId);
 setPartialConvs((prev) => (prev.includes(convId) ? prev : [...prev, convId]));
 }
 };
 const prefix = agent ? `**${agent.name}:**\n\n` : "";
 try {
 let streamDone = false;
 while (!streamDone) {
 const { done, value } = await reader.read();
 if (done) break;
 buffer += decoder.decode(value, { stream: true });
 const lines = buffer.split("\n");
 buffer = lines.pop() || "";
 for (const line of lines) {
 if (!line.startsWith("data: ")) continue;
 let json: { type?: string; content?: string; message?: string };
 try {
 json = JSON.parse(line.slice(6));
 } catch {
 continue;
 }
 if (json.type === "text" && typeof json.content === "string") {
 localText += json.content;
 responseText += json.content;
 ensureAssistant();
 scheduleText();
 }
 // File/artifact creato da un tool (write_file, quiz, artifact...):
 // diventa un blocco nel messaggio così card e anteprima vivono
 // anche dopo il reload. Il contenuto è escapato se contiene il
 // tag di chiusura (il parser lo ripristina).
 if (json.type === "file" && typeof (json as { content?: unknown }).content === "string") {
 const f = json as unknown as {
 filename?: unknown;
 content: string;
 artifact?: { id?: unknown; fileType?: unknown; title?: unknown; language?: unknown };
 };
 const filename = typeof f.filename === "string" && f.filename ? f.filename : "file.txt";
 const art = f.artifact && typeof f.artifact === "object" ? f.artifact : null;
 const slug = String(art?.id ?? filename)
 .toLowerCase()
 .replace(/[^a-z0-9]+/g, "-")
 .replace(/^-+|-+$/g, "")
 .slice(0, 64) || "file";
 const ftype = typeof art?.fileType === "string" && art.fileType ? art.fileType : "";
 const ftitle = typeof art?.title === "string" && art.title ? ` title="${art.title.slice(0, 200).replace(/"/g, "")}"` : "";
 const flang = typeof art?.language === "string" && art.language ? ` language="${art.language.slice(0, 40).replace(/"/g, "")}"` : "";
 const safeContent = f.content.replace(/<\/agentcloud_file>/gi, "&lt;/agentcloud_file&gt;");
 const block = `\n\n<agentcloud_file id="${slug}" name="${filename}"${ftype ? ` type="${ftype}"` : ""}${ftitle}${flang}>${safeContent}</agentcloud_file>`;
 localText += block;
 responseText += block;
 ensureAssistant();
 scheduleText();
 convActivityProduced = true;
 }
 if (json.type === "tool_start") {
 const evt = json as unknown as { toolName?: string; toolInput?: unknown; appName?: string };
 if (typeof evt.toolName === "string") {
 ensureAssistant();
 // La bolla deve esistere prima del passo (il testo è a frame):
 // altrimenti il primo strumento di una risposta va perso.
 patchAssistant(assistantId, prefix + localText, false, agent);
 const step = createToolStep(evt.toolName, evt.toolInput, locale, evt.appName);
 convActivityProduced = true;
 patchSteps(assistantId, (steps) => [...steps, step]);
 }
 }
 // Skill caricata per questa risposta: una riga sola, anche se torna. Non
 // conta come attività: senza testo né strumenti la risposta resta vuota.
 if (json.type === "skill") {
 const step = createSkillStep(json, locale);
 if (step) {
 ensureAssistant();
 patchAssistant(assistantId, prefix + localText, false, agent);
 patchSteps(assistantId, (steps) => (steps.some((s) => s.tool === step.tool) ? steps : [...steps, step]));
 }
 }
 // Sandbox della chat: comandi dell'AI e output in diretta per il
 // pannello Terminale. Al primo comando, se il pannello è chiuso, si apre.
 if (isSandboxEvent(json)) {
 pushSandboxEvent(convId, json);
 if (json.type === "sandbox_command") {
 if (json.status === "running" && !workspaceOpenRef.current) {
 workspaceOpenRef.current = true;
 openWorkspace("terminal");
 }
 if (json.status !== "running") notifySandboxActivity();
 }
 }
 if (json.type === "tool_done") {
 const evt = json as unknown as { toolName?: string };
 patchSteps(assistantId, (steps) => {
 for (let i = steps.length - 1; i >= 0; i--) {
 if (steps[i].tool === evt.toolName && steps[i].status === "running") {
 const next = [...steps];
 next[i] = completeStep(steps[i]);
 return next;
 }
 }
 return steps;
 });
 }
 // Operazioni sulla cartella del computer: la run si è fermata e
 // aspetta i risultati. Le eseguiamo a stream chiuso, poi riprendiamo.
 if (json.type === "client_tool") {
 const request = parseClientToolEvent(json);
 if (request) {
 clientToolRequest = request;
 convActivityProduced = true;
 ensureAssistant();
 // Il messaggio deve esistere prima dei passi (il testo è a frame).
 patchAssistant(assistantId, prefix + localText, false, agent);
 clientToolMessageId = assistantId;
 }
 }
 // L'agente ha cambiato branch, o ha aperto o letto una pull request.
 if (json.type === "github") {
 const work = applyGithubEvent(undefined, json, Date.now());
 if (work) {
 patchGithub(convId, (current) => applyGithubEvent(current, json, Date.now()) ?? work);
 const repo = body.githubRepo as { owner: string; repo: string } | undefined;
 // Se la run riprende dopo una pausa resta sullo stesso branch.
 if (work.branch && repo?.owner === work.owner && repo.repo === work.repo) body.githubRepo = { ...repo, branch: work.branch };
 }
 }
 // Token di questa richiesta (nella chat generica arrivano con `done`).
 const usage = json.type === "usage" ? json : json.type === "done" ? (json as { usage?: unknown }).usage : null;
 if (usage) {
 const { input, output } = usage as { input?: unknown; output?: unknown };
 segmentUsage = { input: Number(input) || 0, output: Number(output) || 0 };
 }
 if (json.type === "steer_merged") {
 const ids = (json as { ids?: unknown }).ids;
 if (Array.isArray(ids)) mergeQueued(ids.map(String));
 }
 // Piano dell'agente: uno per turno, nell'ultimo messaggio.
 if (json.type === "plan") {
 const plan = parsePlan(json);
 if (plan) {
 turnPlan = plan;
 convActivityProduced = true;
 ensureAssistant();
 patchAssistant(assistantId, prefix + localText, false, agent);
 const planMsgId = assistantId;
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? {
 ...c,
 messages: c.messages.map((m) =>
 m.id === planMsgId ? { ...m, plan } : m.plan && convStreamingIds.includes(m.id) ? { ...m, plan: undefined } : m,
 ),
 }
 : c,
 ),
 );
 }
 }
 // Domande dell'AI all'utente: la card vive nel messaggio, il turno è
 // finito e le risposte partono come nuovo messaggio.
 if (json.type === "ask_user") {
 const questions = readAskUserQuestions(json);
 if (questions) {
 convActivityProduced = true;
 turnAsked = true;
 ensureAssistant();
 patchAssistant(assistantId, prefix + localText, false, agent);
 const questionsMsgId = assistantId;
 setConversations((prev) =>
 prev.map((c) =>
 c.id === convId
 ? { ...c, messages: c.messages.map((m) => (m.id === questionsMsgId ? { ...m, questions } : m)) }
 : c,
 ),
 );
 }
 }
 if (json.type === "tool_confirm") {
 const evt = json as unknown as { toolName?: string; token?: string; toolInput?: unknown; detail?: string; preview?: string };
 const { token } = evt;
 if (typeof token === "string") {
 // Il server ha messo in pausa la run: salviamo come riprenderla
 // e mostriamo la conferma. Non è un errore, quindi lo stream
 // può chiudersi senza bolla rossa.
 convActivityProduced = true;
 const resumeBody = { ...body, ...(body.plan ? { plan: turnPlan } : {}), approval: { token } };
 resumesRef.current.set(convId, async (token: string) => {
 turnFailed = false;
 startTurn();
 try {
 await streamOne(url, { ...resumeBody, approval: { token } }, agent);
 } catch (e) {
 turnFailed = true;
 throw e;
 } finally {
 void endTurn();
 }
 });
 setPendingApprovals((prev) => ({
 ...prev,
 [convId]: {
 toolName: String(evt.toolName ?? "tool"),
 token,
 agentName: agent?.name,
 toolInput:
 evt.toolInput && typeof evt.toolInput === "object"
 ? (evt.toolInput as Record<string, unknown>)
 : undefined,
 detail: evt.detail,
 preview: evt.preview,
 },
 }));
 }
 }
 if ((json as unknown as { type?: string; provider?: string }).type === "connection" && typeof (json as unknown as { provider?: string }).provider === "string") {
 const prov = (json as unknown as { provider: string }).provider;
 const marker = `[[CONNECT:${prov}]]`;
 // evita duplicati
 if (!localText.includes(marker)) {
 localText += (localText ? "\n\n" : "") + marker;
 responseText += marker;
 ensureAssistant();
 scheduleText();
 convActivityProduced = true;
 patchSteps(assistantId, (steps) => [...steps, createConnectionStep(prov)]);
 }
 }
 if ((json as unknown as { type?: string; agent_slug?: string }).type === "cart_updated" && typeof (json as unknown as { agent_slug?: string }).agent_slug === "string") {
 const slug = (json as unknown as { agent_slug: string }).agent_slug;
 const marker = `[[CART:${slug}]]`;
 if (!localText.includes(marker)) {
 localText += (localText ? "\n\n" : "") + marker;
 responseText += marker;
 ensureAssistant();
 scheduleText();
 convActivityProduced = true;
 }
 // Aggiorna badge/contatore carrello ovunque (navbar, provider).
 try {
 window.dispatchEvent(new CustomEvent("cart:updated"));
 } catch {
 // non-fatal (SSR/test)
 }
 }
 if ((json as unknown as { type?: string; provider?: string }).type === "integration_disconnected" && typeof (json as unknown as { provider?: string }).provider === "string") {
 const prov = (json as unknown as { provider: string }).provider;
 const marker = `[[DISCONNECTED:${prov}]]`;
 if (!localText.includes(marker)) {
 localText += (localText ? "\n\n" : "") + marker;
 responseText += marker;
 ensureAssistant();
 scheduleText();
 convActivityProduced = true;
 }
 }
 if (json.type === "error") {
 streamErrorMessage =
 typeof json.message === "string" && json.message.trim() ? json.message : null;
 markSteps("running", "failed");
 throw new Error("AI backend error");
 }
 // `done` chiude anche il while: prima usciva solo dal for e il
 // reader restava appeso fino alla chiusura del server.
 if (json.type === "done") {
 // Contesto fisso del turno (finestra, prompt, strumenti): serve alla
 // stima del contesto e alla compattazione automatica.
 const context = (json as { context?: ContextSnapshot }).context;
 if (context && typeof context.window === "number") {
 setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, context } : c)));
 }
 streamDone = true;
 break;
 }
 }
 }
 } catch (e) {
 // Stop dell'utente: i passi restano "in pausa", il testo parziale
 // resta dov'è, nessuna bolla di errore.
 if (controller.signal.aborted) {
 markSteps("running", "paused");
 } else {
 throw e;
 }
 } finally {
 if (rafId) {
 cancelAnimationFrame(rafId);
 rafId = 0;
 }
 if (pendingText !== null && assistantId) {
 patchAssistant(assistantId, prefix + pendingText, false, agent);
 pendingText = null;
 }
 // Rilascia sempre il lock: prima un errore a metà stream lasciava
 // il reader aperto e il fetch appeso in background.
 try {
 await reader.cancel().catch(() => {});
 } catch {
 // già chiuso
 }
 try {
 reader.releaseLock();
 } catch {}
 }
 markSteps("running", "completed");
 // Un turno fatto di soli tool (senza testo) è comunque una risposta
 // valida: l'ActivityFeed mostra cosa ha fatto l'agente.
 if (!localText.trim() && !convActivityProduced) throw new Error("Empty response");
 } finally {
 abortControllers.current.delete(convId);
 turnStats = {
 ms: turnStats.ms + Date.now() - segmentStartedAt,
 input: turnStats.input + segmentUsage.input,
 output: turnStats.output + segmentUsage.output,
 };
 const stats = turnStats;
 const bubbles = convStreamingIds.slice(turnFirstBubble);
 if (bubbles.length > 0) {
 setConversations((prev) =>
 prev.map((c) => (c.id === convId ? { ...c, messages: withTurnStats(c.messages, bubbles, stats) } : c)),
 );
 }
 }

 // La run aspetta le operazioni sulla cartella del computer: il desktop
 // le esegue (le scritture chiedono il permesso con una finestra di
 // sistema) e la run riprende con i risultati, nello stesso messaggio
 // dell'utente. Lo Stop o il tetto dei giri chiudono qui.
 const pendingClientTools = clientToolRequest as ClientToolRequest | null;
 if (
 pendingClientTools &&
 !controller.signal.aborted &&
 !stopRequested.current.has(convId) &&
 clientToolRounds < MAX_CLIENT_TOOL_ROUNDS
 ) {
 clientToolRounds++;
 // I passi restano "in corso" finché il computer non ha risposto
 // (una scrittura aspetta il clic dell'utente).
 const steps = pendingClientTools.uses.map((use) => createToolStep(use.name, use.input, locale));
 if (clientToolMessageId) patchSteps(clientToolMessageId, (prev) => [...prev, ...steps]);
 // Il pannello si apre da solo sulla scheda dello strumento usato.
 const firstTool = pendingClientTools.uses[0]?.name ?? "";
 if (firstTool.startsWith("browser_")) openWorkspace("browser");
 else if (firstTool.startsWith("terminal_")) openWorkspace("terminal");
 // Subagenti: su schermi stretti il pannello coprirebbe la chat, lì
 // basta la riga sopra il campo del messaggio.
 else if (firstTool === "spawn_subagent") {
 if (window.matchMedia("(min-width: 640px)").matches) openWorkspace("background");
 }
 else if (firstTool === "local_folder_write_file" || firstTool === "local_folder_apply_diff") openWorkspace("files");
 const tools = {
 folders: desktopFolders(),
 folder: activeLocalFolder,
 browser: desktopBrowser(),
 terminal: desktopTerminal(),
 mcp: desktopMcp(),
 };
 const mainStopped = () => stopRequested.current.has(convId);
 // I subagenti sono copie dello stesso agente: stessa route, stesso
 // agente, stessi flag, cartella, file e ponti della chat principale.
 // Non ereditano la cronologia né il suo riepilogo: vedono solo il compito.
 const baseBody: Record<string, unknown> = { ...body };
 for (const key of ["messages", "approval", "clientToolResults", "contextSummary", "sandbox"]) delete baseBody[key];
 const toolsStartedAt = Date.now();
 const results = await runClientTools(pendingClientTools.uses, {
 ...tools,
 subagents: subagentExecutor({
 url,
 baseBody,
 tools,
 mainStopped,
 conversationId: convId,
 turnId: subagentTurnId,
 agentName: agent?.name ?? null,
 ephemeral: sendIsEphemeral,
 }),
 sessions: sessionsMode
 ? (name, input) =>
 runSessionTool(name, input, {
 fromId: convId,
 conversations: () => conversationsRef.current,
 isRunning: (id) => streamingRef.current.has(id),
 awaitsApproval: (id) => resumesRef.current.has(id),
 isQueued: (id, msgId) => queuedIdsOf(id).has(msgId),
 submit: (id, message, origin) => submitRef.current(message, id, [], origin),
 agentName: (slug) => AGENTS.find((a) => a.slug === slug)?.name ?? "AgentCloud",
 stopped: mainStopped,
 })
 : null,
 agent: "main",
 shouldStop: mainStopped,
 });
 markSteps("running", "completed");
 turnStats = { ...turnStats, ms: turnStats.ms + Date.now() - toolsStartedAt };
 if (stopRequested.current.has(convId)) return;
 await streamOne(
 url,
 {
 ...body,
 ...(body.plan ? { plan: turnPlan } : {}),
 approval: { token: pendingClientTools.token },
 clientToolResults: results,
 },
 agent,
 );
 }
 }

 // Repository GitHub collegato: senza questo dato il modello non sa che
 // può leggere e scrivere nel codice, e i tool `github_repo_*` restano
 // disattivati lato server.
 // La chat resta sul branch su cui stava lavorando; un messaggio partito da
 // solo o in un'altra chat usa il repository di quella chat.
 const work = convForSend?.github;
 const ownRepo = work && (origin?.autofix || convId !== activeId);
 const repoLink = ownRepo ? work : activeGithubRepo;
 const sameRepo = work && repoLink && work.owner === repoLink.owner && work.repo === repoLink.repo;
 const keepBranch = sameRepo && (ownRepo || !activeGithubRepo || work.at > Date.parse(activeGithubRepo.added_at));
 const githubRepoPayload = repoLink
 ? {
 owner: repoLink.owner,
 repo: repoLink.repo,
 branch: (keepBranch && work.branch) || repoLink.branch,
 }
 : undefined;
 // Auto-correzione accesa: i commit sul branch della pull request non chiedono conferma.
 const autofixBranch = sameRepo && work.autofix && !work.pull?.fork ? work.pull?.branch : undefined;

 trackOnce(EVENTS.firstAgentMessage);
 if (targetSlugs.length === 0) {
 // Strumenti dei server MCP locali e istruzioni del progetto (AGENTS.md…):
 // li legge l'app desktop, il server li valida.
 const localMcpTools = await desktopMcp()?.tools().catch(() => undefined);
 const projectInstructions = activeLocalFolder
 ? await desktopFolders()?.instructions?.(activeLocalFolder.id).catch(() => undefined)
 : undefined;
 await streamOne(
 "/api/chat",
 withEphemeralFlag(
 {
 messages: apiMessages,
 contextSummary: compactView.summary ?? undefined,
 clientCompaction: true,
 githubRepo: githubRepoPayload,
 localFolder: localFolderPayload(activeLocalFolder),
 browser: desktopBrowser() !== null,
 terminal: desktopTerminal() !== null,
 subagents: isAuthenticated,
 // Sandbox della conversazione: sul desktop il server la usa solo per i video.
 sandbox: isAuthenticated ? { conversationId: convId } : undefined,
 vps: isAuthenticated,
 localMcpTools: localMcpTools?.length ? localMcpTools : undefined,
 projectInstructions: projectInstructions || undefined,
 webSearch: webSearchEnabled,
 reasoningEffort,
 askUser: true,
 plan: [],
 timezone: browserTimezone(),
 runId,
 sessions: sessionsMode,
 autofixBranch,
 },
 sendIsEphemeral,
 ),
 );
 } else if (targetSlugs.length === 1) {
 await streamOne(
 "/api/agent/run",
 withEphemeralFlag(
 {
 agentId: targetSlugs[0],
 messages: apiMessages,
 contextSummary: compactView.summary ?? undefined,
 clientCompaction: true,
 files: Object.keys(filesMap).length > 0 ? filesMap : undefined,
 githubRepo: githubRepoPayload,
 localFolder: localFolderPayload(activeLocalFolder),
 browser: desktopBrowser() !== null,
 webSearch: webSearchEnabled,
 reasoningEffort,
 // Dove gli agenti di marketing montano i video.
 sandbox: isAuthenticated ? { conversationId: convId } : undefined,
 // Un solo agente: può fare domande con la card (con più agenti no)
 // e delegare a subagenti, copie di sé.
 askUser: true,
 subagents: isAuthenticated,
 plan: [],
 timezone: browserTimezone(),
 runId,
 sessions: sessionsMode,
 autofixBranch,
 },
 sendIsEphemeral,
 ),
 agentMeta(targetSlugs[0]),
 );
 } else {
 for (const slug of targetSlugs) {
 try {
 await streamOne(
 "/api/agent/run",
 withEphemeralFlag(
 {
 agentId: slug,
 messages: apiMessages,
 contextSummary: compactView.summary ?? undefined,
 clientCompaction: true,
 files: Object.keys(filesMap).length > 0 ? filesMap : undefined,
 githubRepo: githubRepoPayload,
 localFolder: localFolderPayload(activeLocalFolder),
 browser: desktopBrowser() !== null,
 webSearch: webSearchEnabled,
 reasoningEffort,
 sandbox: isAuthenticated ? { conversationId: convId } : undefined,
 },
 sendIsEphemeral,
 ),
 agentMeta(slug),
 );
 } catch (e) {
 // Stop dell'utente: non passare agli altri agenti.
 if (stopRequested.current.has(convId)) break;
 // Continua con gli altri agenti anche se uno fallisce
 console.error(`Agent ${slug} failed`, e);
 }
 }
 if (!responseText.trim() && !convActivityProduced) throw new Error("Empty response");
 }
 } catch {
 turnFailed = true;
 // Stop dell'utente (anche prima del reader): nessuna bolla di errore,
 // il testo parziale resta dov'è.
 if (stopRequested.current.has(convId)) {
 stopRequested.current.delete(convId);
 } else {
 // Niente risposte preimpostate: mostra l'errore reale con un link di contatto.

 const message =
 // eslint-disable-next-line @typescript-eslint/ban-ts-comment
 // @ts-ignore — streamErrorMessage è string | null ma TS lo inferisce never per control flow
 (streamErrorMessage as unknown as string | null)?.trim()
 ? (streamErrorMessage as unknown as string)
 : dict.common.aiUnavailable;
 const assistantId = generateId();
 setPartialConvs((prev) => (prev.includes(convId) ? prev : [...prev, convId]));
 patchAssistant(assistantId, message, true);
 }
 }

 // I file prodotti dal modello diventano parte del messaggio: senza questo
 // le versioni precedenti si perderebbero al reload (nel `content` resta
 // solo l'ultima versione del blocco).
 const finishedFiles = parseChatFiles(responseText).files;
 const lastAssistantId = convStreamingIds[convStreamingIds.length - 1];
 if (finishedFiles.length > 0 && lastAssistantId) {
 const createdAt = conversationsRef.current.find((c) => c.id === convId)?.created_at;
 setConversations((prev) =>
 prev.map((c) => {
 if (c.id !== convId) return c;
 const target = c.messages.find((m) => m.id === lastAssistantId);
 if (!target) return c;
 return {
 ...c,
 messages: c.messages.map((m) =>
 m.id === lastAssistantId ? { ...m, files: mergeFileRecords(m.files, finishedFiles, createdAt) } : m,
 ),
 };
 }),
 );
 }

 await endTurn();

 /** Fine di una risposta, anche ripresa dopo una conferma. */
 async function endTurn() {
 // I messaggi non crescono più: i puntini lasciano il posto all'avatar.
 for (const id of convStreamingIds) clearStreamingMsg(id);
 delete runsRef.current[convId];
 const interrupted = turnFailed || stopRequested.current.has(convId);
 streamingRef.current.delete(convId);
 stopRequested.current.delete(convId);
 const waiting = resumesRef.current.has(convId) || turnAsked;
 if (!queueRef.current[convId]?.length) {
 if (!interrupted && !waiting) {
 setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, finished: true } : c)));
 }
 const files = parseChatFiles(responseText).files.length;
 if (waiting) playSound("notification");
 else if (!interrupted && !from) {
 // Il suono è per i lavori, non per ogni frase di una conversazione.
 if (files > filesRung) playSound("artifact");
 else if (document.hidden || (convActivityProduced && Date.now() - turnStartedAt > 10_000)) playSound("done");
 }
 filesRung = files;
 }
 setStreamingConvs((prev) => prev.filter((id) => id !== convId));
 // Notifica alla campanella che potrebbero esserci nuove notifiche agente
 try {
 window.dispatchEvent(new CustomEvent("agentcloud:notifications-refresh"));
 } catch {}

 // Coda: l'utente ha premuto Invio mentre la chat generava. La bolla è già
 // visibile; ora che la risposta è completa il messaggio parte davvero.
 const next = queueRef.current[convId]?.[0];
 if (next) {
 unqueue(convId, [next.msgId]);
 // Un tick di attesa: la cronologia (ref) deve includere la risposta
 // appena generata prima di inviare il messaggio in coda.
 await new Promise((r) => setTimeout(r, 0));
 await sendMessage(next.text, convId, next.pending, next.msgId);
 }
 // Risposta completata: ricarica il budget giornaliero mostrato sopra l'input.
 setLimitTick((n) => n + 1);
 }
 }

 // Aggiorna l'input. Svuotare il campo cancella la bozza (così il testo
 // eliminato non ricompare al reload); per il testo non vuoto la persistenza
 // la fa l'effetto backstop, che copre anche le modifiche programmatiche.
 function handleInputChange(value: string) {
 setInput(value);
 if (value || !activeId) return;
 delete draftsRef.current[activeId];
 persistDrafts();
 }

 async function handleSend() {
 const text = input.trim();
 if ((!text && attach.attachments.length === 0) || !activeId || attach.uploading) return;
 // Il messaggio viene SEMPRE consumato dall'input: se la chat sta già
 // generando va in coda (bolla subito visibile, invio appena la risposta in
 // corso finisce) invece di sparire silenziosamente. Il bottone invio è
 // disabilitato durante lo stream, ma Enter non lo è.
 const convId = activeId;
 const pending = attach.take();
 setInput("");
 // Il messaggio è stato inviato: la bozza non deve più ricomparire.
 delete draftsRef.current[convId];
 persistDrafts();
 inputRef.current?.focus();
 submitMessage(text, convId, pending);
 }

 /** Invia subito, o mette in coda se la chat sta già rispondendo. */
 function submitMessage(text: string, convId: string, pending: ChatAttachment[], origin?: MessageOrigin) {
 if (!streamingRef.current.has(convId)) {
 void sendMessage(text, convId, pending, undefined, origin);
 return;
 }
 const userMsg = appendUserMessage(text, convId, pending, origin);
 (queueRef.current[convId] ||= []).push({ text, pending, msgId: userMsg.id });
 setQueuedMsgs((prev) => ({ ...prev, [userMsg.id]: "waiting" }));
 // Gli allegati aspettano sempre il loro turno, e così i messaggi delle altre chat.
 if (pending.length === 0 && !origin) void offerToRun(convId, userMsg.id, text);
 }

 /** Aggiorna repository, branch e pull request di una chat. */
 function patchGithub(convId: string, update: (work: GithubWork | undefined) => GithubWork) {
 setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, github: update(c.github) } : c)));
 }

 // La chat a cui si scrive può non essere quella aperta e la richiesta dura
 // minuti: serve sempre l'invio dell'ultimo render.
 const submitRef = useRef(submitMessage);
 useEffect(() => {
 submitRef.current = submitMessage;
 });

 /** Stato della chat per il pallino accanto al titolo. */
 const statusOf = (conv: LocalConversation) =>
 sessionStatus(conv, streamingConvs.includes(conv.id), pendingApprovals[conv.id] !== undefined);

 usePullMonitor({
 enabled: isAuthenticated,
 conversations,
 activeId,
 running: streamingConvs.length,
 isBusy: (id) => streamingRef.current.has(id) || resumesRef.current.has(id) || queuedIdsOf(id).size > 0,
 onPull: (id, update) => patchGithub(id, (work) => update(work as GithubWork)),
 onFix: (id, reasons, pull) =>
 submitMessage(
 `/autofix-pr ${pull.number}: ${reasons.map((r) => (r === "checks" ? workCopy.fixChecks : workCopy.fixComments)).join(", ")}`,
 id,
 [],
 { autofix: true },
 ),
 onLimit: (id) => {
 if (id === activeId) setSlashNotice(t(workCopy.autofixLimit, { n: MAX_AUTOFIX_RUNS }));
 },
 });

 function handleKeyDown(e: React.KeyboardEvent) {
 // Menu dei comandi aperto: frecce, Invio, Tab ed Esc sono suoi.
 if (slash.onKeyDown(e)) return;
 if (e.key === "Enter" && !e.shiftKey) {
 e.preventDefault();
 handleSend();
 }
 }

 function handleReplyToPhrase(phrase: string) {
 const quoted = `> ${phrase.trim()}\n\n`;
 setInput((prev) => (prev ? prev + "\n" + quoted : quoted));
 // Porta il focus sull'input
 setTimeout(() => inputRef.current?.focus(), 0);
 }

 /**
 * Suggerimento su una riga di un blocco di codice (icona nel gutter).
 * Come "Rispondi": non invia da solo, attacca al composer la nota con la
 * riga citata — il contesto (codice + posizione) viaggia insieme alla
 * richiesta, e l'utente può ancora rivederla prima dell'invio.
 */
 function handleCodeComment({ line, code, note }: CodeCommentPayload) {
 const quoted = `> \`${code}\` (riga ${line}) — ${note.trim()}\n`;
 setInput((prev) => (prev ? prev + "\n" + quoted : quoted));
 setTimeout(() => inputRef.current?.focus(), 0);
 }

 // Selettore agente: in cima a destra, dentro la riga delle opzioni.
 // `align` ancora il menu a destra così non esce dal contenitore.
 /** Barra input unica: casella a pillola con le opzioni sopra ("+", voce,
 selettore agente), il testo al centro e l'invio in basso a destra,
 disclaimer sotto la casella. Stesso blocco in chat vuota, progetto e thread. */
 const contextRing =
  activeContextUsage && activeId && messages.length > 0 ? (
  <ContextRing
  usage={activeContextUsage}
  copy={toolsCopy.context}
  locale={locale}
  compacting={compactingConvs.includes(activeId)}
  onCompact={() => {
  if (!streamingRef.current.has(activeId)) void compactConversation(activeId, { manual: true });
  }}
  />
  ) : null;
 const renderChatInput = () => {
 const canSend =
 (input.trim().length > 0 || attach.attachments.length > 0) && !attach.uploading && !isTyping && !!activeId;
 return (
 <ChatComposer
  automationLabels={toolsCopy.automation}
  onAutomate={(choice) => openAutomation(choice)}
  workspaceLabel={toolsCopy.workspace.open}
  onOpenWorkspace={workspaceAvailable ? () => openWorkspace("launcher") : undefined}
  canAutomateChat={messages.some((m) => m.role === "user")}
  compact={messages.length > 0}
  contextRing={contextRing}
  aboveInput={
  <>
  <SlashCommandMenu
  menu={slash}
  copy={toolsCopy.slash}
  skillsLabel={plusLabels.skills}
  pluginsLabel={plusLabels.plugins}
  />
  {slashNotice && !slash.open && (
  <p role="status" className="absolute inset-x-0 bottom-full mb-2 text-center text-xs text-[var(--ink-muted)]">
  <span className="inline-block rounded-full border border-line surface-raised px-3 py-1">{slashNotice}</span>
  </p>
  )}
  </>
  }
  activeGithubRepo={activeGithubRepo}
  activeId={activeId}
  addAgentToChat={addAgentToChat}
  addToProject={addToProject}
  attach={attach}
  videoCopy={toolsCopy.video}
  attachLabels={attachLabels}
  attachPopupLbl={attachPopupLbl}
  attachRecentFiles={attachRecentFiles}
  availableAgents={availableAgents}
  canSend={canSend}
  chatAgentCatalog={chatAgentCatalog}
  dict={dict}
  githubConnected={githubConnected}
  githubRepos={githubRepos}
  handleInputChange={handleInputChange}
  handleKeyDown={handleKeyDown}
  handleSend={handleSend}
  input={input}
  inputRef={inputRef}
  isAuthenticated={isAuthenticated}
  isTyping={isTyping}
  landingStart={landingStart}
  latestAssistantFileChanges={latestAssistantFileChanges}
  linkGithubRepo={linkGithubRepo}
  localFolders={
  desktopFoldersAvailable
  ? {
  folders: localFolders,
  active: activeLocalFolder,
  onPick: () => void pickLocalFolder(),
  onSelect: selectLocalFolder,
  onUnlink: (folder) => void unlinkLocalFolder(folder),
  }
  : null
  }
  ownedAgentSlugs={ownedAgentSlugs}
  plusLabels={plusLabels}
  projects={projects}
  reasoningEffort={reasoningEffort}
  selectGithubRepo={selectGithubRepo}
  selectedAgentSlugs={selectedAgentSlugs}
  setInput={setInput}
  setReasoningEffort={setReasoningEffort}
  setWebSearchEnabled={setWebSearchEnabled}
  stopStreaming={stopStreaming}
  toggleAgent={toggleAgent}
  tokenBudgetLine={tokenBudgetLine}
  trialAgentSlugs={trialAgentSlugs}
  unlinkGithubRepo={unlinkGithubRepo}
  webSearchEnabled={webSearchEnabled}
 />
 );
 };

 /** Chip sotto il titolo di ogni conversazione in sidebar: il progetto (se la
 * chat ne appartiene a uno) e un solo chip con l'ultimo agente usato. Prima
 * veniva mappato `conv.agentSlugs` per intero e una chat che aveva usato
 * più agenti si riempiva di pill tutte insieme. */
 return (
 // data-streaming: stato di generazione della chat attiva, usato dagli E2E
 // per attendere la fine dello stream senza dipendere dal testo localizzato.
 // data-ghost: la modalità Ghost è attiva (usato dagli E2E e dal tema).
 <div
 className={`flex h-dvh ${
 isGhostMode
 ? "bg-[#0b0913] shadow-[inset_0_0_140px_rgba(139,92,246,0.12)]"
 : "surface-base"
 }`}
 // Tastiera mobile: l'alzata visibile reale (iOS) sostituisce 100dvh;
 // il composer assoluto in fondo resta così sopra la tastiera.
 style={
 keyboardOpen && visualViewportHeight
 ? { height: `${visualViewportHeight}px` }
 : undefined
 }
 data-streaming={isTyping ? "true" : "false"}
 data-ghost={isGhostMode ? "true" : "false"}
 >
 <DemoLimitModal
 open={showLandingAuthPrompt}
 onClose={() => setShowLandingAuthPrompt(false)}
 description={dict.demoLimitModal.demoLimitDesc}
 showGuestOption={false}
 showRedirectNote={false}
 // Solo /chat: la conversazione è già salvata e viene importata;
 // riaprire l'URL della landing rimanderebbe la stessa domanda.
 authNextPath="/chat"
 // Chiudibile: l'ospite può rileggere le risposte; ogni nuovo invio
 // oltre il limite riapre l'invito.
 dismissible
 />
 {/* Chat onboarding tour */}
 {showOnboarding && (
 <ChatOnboarding onComplete={() => setShowOnboarding(false)} />
 )}
 {notifPrompt && !showOnboarding && (
 <NotificationPrefsDialog onClose={() => setNotifPrompt(false)} />
 )}

 {/* Overlay sidebar mobile */}
 {mobileSidebarVisible && (
 <div
 className="fixed inset-0 overlay-soft z-sticky lg:hidden"
 onClick={() => setMobileSidebarOpen(false)}
 />
 )}

 {/* Sidebar — glassmorphism style matching header */}
 <ChatSidebar
  SIDEBAR_CONV_LIMIT={SIDEBAR_CONV_LIMIT}
  accountAvatarUrl={accountAvatarUrl}
  accountEmail={accountEmail}
  accountLabelBase={accountLabelBase}
  accountMenuOpen={accountMenuOpen}
  accountTooltip={accountTooltip}
  activeId={activeId}
  confirmRename={confirmRename}
  agentsBySlug={agentsBySlug}
  conversationFiles={conversationFiles}
  conversationMenuId={conversationMenuId}
  conversations={conversations}
  dict={dict}
  handleArchive={handleArchive}
  handleDelete={handleDelete}
  handleNewChat={handleNewChat}
  mobileSidebarVisible={mobileSidebarVisible}
  moveConversationToProject={moveConversationToProject}
  openShare={openShare}
  previewSlug={previewSlug}
  projects={projects}
  renameValue={renameValue}
  renamingId={renamingId}
  selectedProjectId={selectedProjectId}
  setAccountMenuOpen={setAccountMenuOpen}
  setChatSearchOpen={setChatSearchOpen}
  setChatSearchQuery={setChatSearchQuery}
  setConversationMenuId={setConversationMenuId}
  setMobileSidebarOpen={setMobileSidebarOpen}
  setPreviewSlug={setPreviewSlug}
  setRenameValue={setRenameValue}
  setRenamingId={setRenamingId}
  setSelectedProjectId={setSelectedProjectId}
  setSettingsOpen={setSettingsOpen}
  setShowArchived={setShowArchived}
  setSidebar={setSidebar}
  setSidebarPeek={setSidebarPeek}
  setSidebarView={setSidebarView}
  showArchived={showArchived}
  sidebarFloating={sidebarFloating}
  sidebarPeek={sidebarPeek}
  sidebarPeekable={sidebarPeekable}
  sidebarResize={sidebarResize}
  sidebarView={sidebarView}
  sidebarVisible={sidebarVisible}
  startRename={startRename}
  statusOf={statusOf}
  switchConversation={switchConversation}
  toggleConversationPin={toggleConversationPin}
  visibleConversations={visibleConversations}
  usageLimits={usageLimits}
  refreshUsageLimits={() => setLimitTick((n) => n + 1)}
 />

 <div className="relative flex flex-1 flex-col min-w-0 overflow-hidden">
 {/* Header trasparente sopra i messaggi: titolo + agente a sinistra;
 a destra le azioni della chat (ghost, impostazioni, condivisione,
 dashboard). Il menu account sta solo nella sidebar.
 Un solo header in chat: AppHeader (pill carrello/notifiche/avatar)
 qui era sovrapposta a questa riga — copriva il pill Dashboard e
 duplicava il carrello — quindi non viene renderizzata più.
 In modalità Ghost il gradiente di sfondo diventa viola e il
 titolo è accompagnato dall'etichetta "non verrà salvata". */}
 <div
 className={`absolute inset-x-0 top-0 z-content flex items-center justify-between gap-1 ${
 isGhostMode
 ? "bg-gradient-to-b from-[#12101c] via-[#12101c]/70 to-transparent"
 : "chat-fade-top"
 } px-3 pb-5 pt-2 sm:px-6`}
 >
 <div className={`flex min-w-0 items-center gap-1 sm:gap-2 ${!sidebarVisible ? "lg:pl-44 lg:[html[data-desktop-app]_&]:pl-60" : ""}`}>
 {/* Trigger drawer cronologia (solo mobile/tablet senza sidebar): */}
 {!isGhostMode && (
 <button
 onClick={() => setMobileSidebarOpen(true)}
 data-onboard="mobile-menu"
 aria-label={dict.chat.openSidebar}
 title={dict.chat.openSidebar}
 className="lg:hidden touch-target flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Menu size={18} />
 </button>
 )}
 {!isGhostMode && (
 <div className="lg:hidden">
 <DesktopNavButtons />
 </div>
 )}
 <p className="truncate text-sm font-bold text-[var(--ink)]">
 {activeConv?.title ?? dict.chat.newChat}
 </p>
 {/* Un agente attivo sull'account: nome con lo stato dell'ultima
 esecuzione automatica e "Esegui ora". Altrimenti la sola etichetta. */}
 {isAuthenticated &&
 !isGhostMode &&
 selectedAgentSlugs.length === 1 &&
 ownedAgentSlugs.includes(selectedAgentSlugs[0]) ? (
 <AgentStatusPill
 key={selectedAgentSlugs[0]}
 agentSlug={selectedAgentSlugs[0]}
 agentName={activeAgentDisplayName}
 locale={locale}
 onCreateSchedule={() =>
 setAutomationRequest({
 preset: "daily",
 weekday: 1,
 name: "",
 instructions: "",
 fromChat: false,
 agentSlug: selectedAgentSlugs[0],
 })
 }
 />
 ) : selectedAgents.length > 0 ? (
 // Sul telefono finiva sopra le icone: l'agente si legge già nel selettore.
 <span className="hidden shrink-0 items-center gap-1 rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-bold text-brand-300 sm:inline-flex">
 <Bot size={10} />
 {activeAgentDisplayName}
 </span>
 ) : null}
 {/* Etichetta discreta di modalità Ghost: dice chiaramente che la
 conversazione non verrà salvata. */}
 {isGhostMode && (
 <span
 role="status"
 className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-2 py-0.5 text-[11px] font-bold text-purple-200"
 >
 <Ghost size={11} aria-hidden="true" />
 <span className="truncate">{dict.chat.ghost.banner}</span>
 </span>
 )}
 </div>
 <div className="relative flex shrink-0 items-center gap-1">
 <ChatUpdates />
 <GhostModeButton
 active={isGhostMode}
 label={isGhostMode ? dict.chat.ghost.exit : dict.chat.ghost.enter}
 onToggle={handleGhostToggle}
 />
 {workspaceAvailable && (
 <button
 type="button"
 onClick={() => (workspaceOpen ? closeWorkspace() : openWorkspace("launcher"))}
 aria-label={toolsCopy.workspace.open}
 aria-pressed={workspaceOpen}
 title={toolsCopy.workspace.open}
 className={`touch-target hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] sm:flex ${
 workspaceOpen ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)]"
 }`}
 >
 <PanelRight size={15} />
 </button>
 )}
 {/* Condividere una chat vuota non ha senso: il bottone compare
 solo quando la conversazione è iniziata. Sul telefono sta nel menu
 della conversazione: qui toglieva tutto lo spazio al titolo. */}
 {messages.length > 0 && (
 <button
 type="button"
 onClick={() => activeId && openShare(activeId)}
 disabled={!activeId || activeIsEphemeral}
 aria-label={dict.chat.shareConversation}
 title={
 activeIsEphemeral
 ? dict.chat.ghost.shareDisabled
 : dict.chat.shareConversation
 }
 className="touch-target hidden h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] disabled:opacity-40 sm:flex"
 >
 <Share2 size={15} />
 </button>
 )}
 {/* Torna alla dashboard: pillola bianca come "Nuova chat". Sotto
 sm resta solo l'icona (aria-label + title la descrivono):
 l'etichetta testuale non starebbe in riga a 360px. */}
 <Link
 href="/dashboard"
 aria-label="Dashboard"
 title="Dashboard"
 className="touch-target flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-neutral-900 transition-colors hover:surface-hover-wash"
 >
 <LayoutDashboard size={13} strokeWidth={2.25} />
 <span className="hidden sm:inline">{dict.navbar.dashboardLabel}</span>
 </Link>
 </div>
 </div>
 <div className="flex flex-1 min-h-0 overflow-hidden relative">
 {/* Il trigger del drawer mobile è nell'header trasparente in alto
 (bottone menu): un FAB flottante in basso a sinistra si
 sovrapponeva all'input che su mobile occupa tutta la base dello
 schermo, intercettando i click sul bottone "+". */}
 {/* Riapertura sidebar su desktop: senza questo, una volta ristretta la
 sidebar restava chiusa fino al reload (era il difetto: esisteva
 solo `setSidebarOpen(false)`).(hidden sotto lg: il mobile usa il
 drawer e il FAB sopra)
 In modalità Ghost il bottone di riapertura non c'è: la sidebar
 resta nascosta finché la modalità è attiva. */}
 {!sidebarVisible && (
 <div className="hidden lg:flex absolute start-3 top-3 z-content items-center gap-2">
 <Link
 href="/"
 className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80"
 aria-label="AgentCloud"
 >
 <Image
 src="/agentcloud.png"
 alt="AgentCloud"
 width={28}
 height={28}
 className="h-7 w-7"
 />
 <span className="text-sm font-bold tracking-tight text-[var(--ink)]">AgentCloud</span>
 </Link>
 {!isGhostMode && (
 <button
 onClick={() => setSidebar(true)}
 aria-label={dict.chat.openSidebar}
 title={`${dict.chat.openSidebar} (Ctrl+B)`}
 className="flex w-9 h-9 items-center justify-center rounded-full text-[var(--ink-faint)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <PanelLeftOpen size={16} />
 </button>
 )}
 {!isGhostMode && <DesktopNavButtons />}
 </div>
 )}

 {/* Area chat principale */}
 <main
 style={chatTextSize === "md" ? undefined : { zoom: chatTextZoom(chatTextSize) }}
 className={`flex-1 flex flex-col min-h-0 relative ${
 isGhostMode ? "bg-[#12101c]" : "surface-raised"
 }`}
 onDragEnter={attach.onDragEnter}
 onDragOver={attach.onDragOver}
 onDragLeave={attach.onDragLeave}
 onDrop={attach.makeDrop(attachLabels)}
 >
 {/* ── Projects view ────────────────────────────────────── */}
 {sidebarView === "projects" && (
<ProjectsView
  agentsBySlug={agentsBySlug}
  conversations={conversations}
  dict={dict}
  openProjectCreate={openProjectCreate}
  openProjectEdit={openProjectEdit}
  projects={projects}
  selectedProjectId={selectedProjectId}
  setSelectedProjectId={setSelectedProjectId}
  setSidebarView={setSidebarView}
 />
)}

 {/* ── Artifacts view ────────────────────────────────────── */}
 {sidebarView === "artifacts" && (
<ArtifactsView
  allFiles={allFiles}
  artifactCreate={artifactCreate}
  dict={dict}
  openArtifact={openArtifact}
  startArtifactChat={startArtifactChat}
 />
)}

 {/* ── Azioni pianificate e loro sessioni ─────────────────── */}
 {sidebarView === "scheduled" && (
 <ScheduledView
 agentName={(slug) => agentsBySlug.get(slug)?.name ?? slug}
 onNew={() =>
 setAutomationRequest({
 preset: "daily",
 weekday: 1,
 name: "",
 instructions: "",
 fromChat: false,
 agentSlug: selectedAgentSlugs.find((s) => ownedAgentSlugs.includes(s)),
 })
 }
 reloadKey={schedulesReload}
 />
 )}

 {/* ── Tutte le chat: ricerca, filtro, selezione ─────────── */}
 {sidebarView === "chats" && (
<AllChatsView
  allChatsList={allChatsList}
  chatsFilter={chatsFilter}
  chatsFilterOpen={chatsFilterOpen}
  chatsQuery={chatsQuery}
  chatsSelectMode={chatsSelectMode}
  chatsSelected={chatsSelected}
  dict={dict}
  handleArchive={handleArchive}
  handleDelete={handleDelete}
  handleNewChat={handleNewChat}
  locale={locale}
  setChatsFilter={setChatsFilter}
  setChatsFilterOpen={setChatsFilterOpen}
  setChatsQuery={setChatsQuery}
  setChatsSelectMode={setChatsSelectMode}
  setChatsSelected={setChatsSelected}
  switchConversation={switchConversation}
 />
)}

 {/* ── Personalization view ────────────────────────────────────── */}
 {sidebarView === "personalization" && (
<PersonalizationView
  dict={dict}
  memoryCopy={isAuthenticated ? toolsCopy.memory : null}
 />
)}

 {/* ── Chat panel ────────────────────────────────────── */}
 {sidebarView === "chat" && (
 <AnimatePresence mode="wait" initial={false}>
 {/* ── Project home: progetto selezionato e chat attiva vuota.
 Come i Progetti di Claude: titolo del progetto, lo stesso input
 della chat (un solo sorgente), le chat recenti del progetto e a
 destra le card Istruzioni + Contesto (file del progetto). */}
 {sidebarView === "chat" && selectedProjectId && messages.length === 0 && !isTyping ? (
 (() => {
 const project = projects.find((p) => p.id === selectedProjectId);
 const projectChats = conversations.filter(
 (c) => c.projectId === selectedProjectId && !c.deleted_at && c.messages.length > 0,
 );
 return (
 <motion.div
 key="project-home"
 initial={{ opacity: 0, scale: 0.98 }}
 animate={{ opacity: 1, scale: 1 }}
 exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
 transition={{ duration: 0.25, ease: "easeOut" }}
 className="relative flex flex-1 min-h-0 gap-6 px-4 pt-16 pb-4 sm:px-6"
 >
 {/* Colonna principale: titolo, input, recenti */}
 <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
 <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)] mb-6 truncate">
 {project?.name ?? dict.chat.projects}
 </h2>
 <div className="w-full max-w-3xl">
 {renderChatInput()}
 </div>
 <div className="mt-8 w-full max-w-4xl">
 <p className="mb-2 text-[10px] font-bold text-neutral-600">
 {dict.chat.projectRecent}
 </p>
 <div className="space-y-0.5">
 {projectChats.map((conv) => (
 <button
 key={conv.id}
 onClick={() => switchConversation(conv.id)}
 className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[13px] text-[var(--ink-muted)] transition-colors hover:surface-tint-quiet-hover hover:text-[var(--ink)]"
 >
 <MessageSquare size={12} className="shrink-0 text-[var(--ink-faint)]" />
 <span className="min-w-0 flex-1 truncate font-medium">{conv.title}</span>
 <span className="shrink-0 text-[11px] text-neutral-600">{formatTime(conv.created_at)}</span>
 </button>
 ))}
 </div>
 </div>
 </div>

 {/* Colonna destra (desktop): istruzioni e contesto */}
 <aside className="hidden w-80 shrink-0 flex-col gap-4 overflow-y-auto lg:flex">
 {/* Istruzioni del progetto */}
 <section className="rounded-2xl border border-line surface-glass-60 backdrop-blur-2xl p-4 shadow-xl shadow-black/25">
 <div className="flex items-center justify-between gap-2">
 <p className="text-sm font-bold text-[var(--ink)]">{dict.chat.projectInstructions}</p>
 <button
 type="button"
 onClick={() => openProjectEdit(selectedProjectId)}
 aria-label={dict.chat.projectEdit}
 title={dict.chat.projectEdit}
 className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Plus size={14} />
 </button>
 </div>
 <p className="mt-2 text-xs leading-4 text-[var(--ink-faint)]">
 {project?.instructions ? project.instructions : dict.chat.projectInstructionsEmpty}
 </p>
 </section>
 {/* Contesto: i file generati nelle chat del progetto */}
 <section className="min-h-0 rounded-2xl border border-line surface-glass-60 backdrop-blur-2xl p-4 shadow-xl shadow-black/25">
 <div className="flex items-center gap-2">
 <p className="text-sm font-bold text-[var(--ink)]">{dict.chat.projectContext}</p>
 {projectFiles.length > 0 && (
 <span className="text-sm text-[var(--ink-faint)]">· {projectFiles.length}</span>
 )}
 </div>
 {projectFiles.length === 0 ? (
 <p className="mt-2 text-xs leading-4 text-[var(--ink-faint)]">{dict.chat.projectContextEmpty}</p>
 ) : (
 <div className="mt-3 grid grid-cols-2 gap-2">
 {projectFiles.map(({ convId, record }) => (
 <FileCard
 key={record.slug}
 record={record}
 onOpen={(slug) => openArtifact(convId, slug)}
 onRetry={retryFile}
 disabled={isTyping}
 />
 ))}
 </div>
 )}
 </section>
 </aside>
 </motion.div>
 );
 })()
 ) : messages.length === 0 && !isTyping ? (
 <motion.div
 key="centered"
 initial={{ opacity: 0, scale: 0.98 }}
 animate={{ opacity: 1, scale: 1 }}
 exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
 transition={{ duration: 0.25, ease: "easeOut" }}
 className="relative flex-1 flex flex-col px-4"
 >
 {/* Abbonamento all'agente della chat: in alto al centro, solo
 se c'è un agente e il piano è ancora freemium. `pt-16` serve
 a stare sotto l'header assoluto della chat (in-cima, z-10:
 occupa i primi ~64px senza prendere spazio, come la lista
 messaggi). */}
 {activeAgent && limitSlug && dailyLimit && !dailyLimit.unlimited && (
 <div className="flex justify-center pt-16">
 <AgentSubscribeCard
 agent={activeAgent}
 slug={limitSlug}
 remaining={dailyLimit.remaining}
 limit={dailyLimit.limit}
 resetAt={dailyLimit.resetAt}
 trial={dailyLimit.trial}
 onFreePlan={dailyLimit.onFreePlan}
 />
 </div>
 )}
 <div className="flex flex-1 flex-col items-center justify-center py-16">
 {/* Welcome message */}
 <div className="mb-6 flex items-center justify-center gap-3 text-center">
 {activeAgent ? <AgentAvatar agent={activeAgent} size="lg" /> : <Cloudy size={64} />}
 <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
 {dict.chat.emptyTitle}
 </h2>
 </div>

 {/* Input: direttamente la chat (identico, un solo sorgente). */}
 <div className="w-full max-w-3xl px-4">
 {renderChatInput()}
 </div>

 </div>
 </motion.div>
 ) : (
 <motion.div
 key="messages"
 initial={{ opacity: 0, scale: 0.98 }}
 animate={{ opacity: 1, scale: 1 }}
 transition={{ duration: 0.25, ease: "easeOut" }}
 className="relative flex-1 flex flex-col min-h-0"
 >
 <PinnedMessages key={activeId} messages={messages} copy={toolsCopy.messageActions} onOpen={openPinnedMessage} onUnpin={toggleMessagePin} />
 <div
 ref={attachMessages}
 onScroll={handleMessagesScroll}
 className="flex-1 overflow-y-auto px-3 sm:px-6 pt-14 pb-64 sm:pb-60"
 >
 <div ref={contentRef} className="space-y-6 mx-auto max-w-3xl">
 {(
<MessageList
  onOpenSession={switchConversation}
  canInstallApps={canInstallApps}
  activeId={activeId}
  agentForMessage={agentForMessage}
  copiedMsgId={copiedMsgId}
  copyMessageContent={copyMessageContent}
  dict={dict}
  filesOfMessage={filesOfMessage}
  handleCodeComment={handleCodeComment}
  handleReplyToPhrase={handleReplyToPhrase}
  handleAskAside={(source, quote) => setSideChat({ source, quote })}
  selectionLabels={{ reply: toolsCopy.sideChat.reply, askAside: toolsCopy.sideChat.askAside }}
  isStreamingActive={isStreamingActive}
  isTyping={isTyping}
  justSentId={justSentId}
  locale={locale}
  messages={messages}
  msgFeedback={msgFeedback}
  regenerateMessage={regenerateMessage}
  retryFile={retryFile}
  setPreviewSlug={setPreviewSlug}
  streamingMsgIds={streamingMsgIds}
  toggleMessageFeedback={toggleMessageFeedback}
 askUserCopy={toolsCopy.askUser}
 planCopy={toolsCopy.plan}
 queueCopy={toolsCopy.queue}
 queuedMsgs={queuedMsgs}
 statsCopy={toolsCopy.stats}
 actionsCopy={toolsCopy.messageActions}
 forkMessage={activeIsEphemeral ? undefined : forkMessage}
 toggleMessagePin={toggleMessagePin}
 readingMsgId={readingMsgId}
 readMessageAloud={(msg) => toggleReadAloud(msg.id, speakableText(msg.content))}
 liveSince={(activeId && turnStarts[activeId]) || null}
 answerQuestions={answerQuestions}
 />
)}

 {/* Indicatori di generazione.
 I tre puntini SOSTITUISCONO l'avatar dell'agente (stesso ingombro,
 così le righe non saltano) e l'avatar torna a comparire quando il
 messaggio è completo: vedi `streamingMsgId` nel render dei
 messaggi. Prima del primo output mostra una descrizione contestuale,
 poi gli eventi reali degli strumenti appaiono nell'attività del messaggio. */}
 {isTyping && !hasPartialReply && (
 <div className="flex items-start gap-3">
 {selectedAgentSlugs.length > 0 ? <TypingDots size="sm" /> : <Cloudy busy />}
 <div className="max-w-[85%] pt-1">
 <AgentThinkingIndicator phrases={activeThinkingPhrases} />
 {activeId && turnStarts[activeId] && (
 <p className="mt-1 text-[10px] text-[var(--ink-faint)]">
 <LiveSeconds since={turnStarts[activeId]} />
 </p>
 )}
 </div>
 </div>
 )}

 </div>
 </div>

 {/* Input in basso: fondo pieno con bordo superiore, niente trasparenza */}
 <div
 data-onboard="chat-input"
 ref={composerRef}
 className="chat-fade-bottom absolute inset-x-0 bottom-0 z-content px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6"
 onDragEnter={attach.onDragEnter}
 onDragOver={attach.onDragOver}
 onDragLeave={attach.onDragLeave}
 onDrop={attach.makeDrop(attachLabels)}
 >
 <div ref={composerDockRef} className="relative mx-auto max-w-3xl">
 {/* Piano gratuito sopra l'input: crediti e scadenza della prova,
 crediti del giorno (piano Free) o messaggi (ospiti) con l'ora del reset. */}
 {dailyLimit && !dailyLimit.unlimited && limitSlug && dailyLimit.trial && !dailyLimit.onFreePlan && (
 <p className="mb-2 text-center text-[11px] font-semibold text-[var(--ink-faint)]">
 {t(dict.chat.trialCounter, {
 remaining: dailyLimit.remaining,
 limit: dailyLimit.limit,
 date: new Date(dailyLimit.trial.endsAt).toLocaleDateString(undefined, {
 day: "numeric",
 month: "short",
 }),
 })}
 </p>
 )}
 {dailyLimit && !dailyLimit.unlimited && (dailyLimit.onFreePlan ? !freeAgentLocked : limitSlug && !dailyLimit.trial) && (
 <p className="mb-2 text-center text-[11px] font-semibold text-[var(--ink-faint)]">
 {t(
 dailyLimit.onFreePlan
 ? `${creditsCopy.today}: ${creditsCopy.amount} · ${creditsCopy.refillsAt}`
 : dict.chat.dailyLimit,
 {
 remaining: dailyLimit.remaining,
 left: dailyLimit.remaining,
 limit: dailyLimit.limit,
 time: dailyResetTime,
 date: dailyResetTime,
 },
 )}
 </p>
 )}
 {/* Banner paywall: visibile quando il limite è finito, NON quando
 il modale è aperto. Prima dipendeva da `paywallSlug` (stato del
 modale): il modale si apriva coprendolo e chiuderlo lo azzerava,
 rendendo "Copy link" irraggiungibile per un utente reale
 (verificato: il click veniva catturato dall'overlay). */}
 {dailyLimit && !dailyLimit.unlimited && (dailyLimit.remaining === 0 || freeAgentLocked) && (
 <div className="mb-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2">
 <div className="flex items-center justify-between gap-3">
 <p className="text-xs font-semibold text-amber-300">
 {freeAgentLocked
 ? dict.chat.agentNotInFree
 : `${dict.paywallModal.limitReached} — ${dailyLimit.remaining}/${dailyLimit.limit}`}
 </p>
 <button
 onClick={() => setPaywallSlug(selectedAgentSlugs[0] ?? "")}
 className="shrink-0 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[var(--ink)] hover:bg-amber-400"
 >
 {dailyLimit.trial ? dict.paywallModal.choosePlan : dict.paywallModal.subscribe}
 </button>
 </div>
 {freeAgentLocked && (
 <button
 type="button"
 onClick={() => toggleAgent("")}
 className="mt-1 text-xs font-semibold text-[var(--ink)] underline underline-offset-2"
 >
 {dict.chat.useAssistant}
 </button>
 )}
 {/* Invita amici: solo per chi ha un account (il bonus si
 accumula sul profilo) e un codice invito. */}
 {dailyLimit &&
 !dailyLimit.unlimited &&
 !dailyLimit.onFreePlan &&
 dailyLimit.inviteCode &&
 accountEmail && (
 <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/20 pt-2">
 <p className="min-w-0 flex-1 break-words text-[11px] leading-snug text-amber-200/90">
 {t(dict.chat.referral.banner, {
 count: dailyLimit.bonusPerReferral,
 })}
 {dailyLimit.bonusEarned > 0
 ? ` · ${t(dict.chat.referral.earned, {
 count: dailyLimit.bonusEarned,
 })}`
 : ""}
 </p>
 <button
 type="button"
 onClick={copyInviteLink}
 className="shrink-0 rounded-full surface-tint-soft px-3 py-1 text-[11px] font-bold text-amber-100 transition-colors hover:surface-tint-bold-hover"
 >
 {inviteCopied
 ? dict.chat.referral.copied
 : dict.chat.referral.copy}
 </button>
 </div>
 )}
 </div>
 )}
 {/* Azioni in attesa: la conferma di questa chat e quelle delle
 automazioni in un solo riepilogo, con Approva / Rifiuta diretti. */}
 {isAuthenticated || pendingApproval ? (
 <PendingApprovals
 variant="chat"
 locale={locale}
 inline={
 pendingApproval
 ? {
 toolName: pendingApproval.toolName,
 agentName: pendingApproval.agentName,
 detail: pendingApproval.detail ?? summarizeToolInput(pendingApproval.toolInput),
 preview:
 pendingApproval.preview ?? (typeof pendingApproval.toolInput?.message === "string"
 ? pendingApproval.toolInput.message
 : typeof pendingApproval.toolInput?.body === "string"
 ? pendingApproval.toolInput.body
 : undefined),
 command:
 pendingApproval.toolName === "vps_exec" ? String(pendingApproval.toolInput?.command ?? "") : undefined,
 onApprove: () => void approvePending(),
 onReject: denyPending,
 }
 : null
 }
 />
 ) : null}
 {desktopBridge?.approvals && <ApprovalCard bridge={desktopBridge.approvals} copy={toolsCopy.env} />}
 <SubagentsBar
 conversationId={activeId}
 locale={locale}
 panelOpen={workspaceOpen && workspaceTab === "background"}
 onOpen={() => openWorkspace("background")}
 />
 {activeConv?.github && (
 <PullRequestBar
 work={activeConv.github}
 copy={workCopy}
 onAutofix={(on) =>
 patchGithub(activeConv.id, (work) => ({ ...(work as GithubWork), autofix: on ? autofixFrom(work?.pull, Date.now()) : undefined }))
 }
 />
 )}
 {renderChatInput()}
 {/* Torna in fondo: visibile solo se il thread è più alto della
 view e la coda è coperta. Un messaggio corto tutto a schermo
 non lo fa comparire. Riaggancia l'auto-scroll. Vive DENTRO il
 wrapper del composer ("bottom-full") così sale e scende con
 l'input. */}
 <AnimatePresence>
 {!isAtBottom && waitingQuestion && (
 <motion.button
 key="waiting-question"
 type="button"
 onClick={() => pinToBottom(true, true)}
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: 8 }}
 className="absolute inset-x-0 bottom-full z-sticky mx-auto mb-2 flex w-fit max-w-full items-center gap-2.5 rounded-2xl border border-line surface-sunken-95 px-4 py-2 text-start text-[var(--ink)] shadow-xl shadow-black/40 backdrop-blur transition-colors hover:surface-hover-chip focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
 >
 <MessageCircleQuestion size={18} aria-hidden className="shrink-0 text-brand-500" />
 <span role="status" className="min-w-0">
 <span className="block text-xs font-semibold">{toolsCopy.askUser.waiting}</span>
 <span className="block truncate text-xs text-[var(--ink-muted)]">{waitingQuestion}</span>
 </span>
 <ArrowDown size={14} aria-hidden className="shrink-0 text-[var(--ink-muted)]" />
 </motion.button>
 )}
 {!isAtBottom && !waitingQuestion && (
 <motion.button
 key="go-bottom"
 type="button"
 onClick={() => pinToBottom(true, true)}
 aria-label={dict.chat.goBottom}
 title={dict.chat.goBottom}
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: 8 }}
 className="absolute bottom-full start-1/2 z-sticky mb-2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-line surface-sunken-95 text-[var(--ink-quiet)] shadow-xl shadow-black/40 backdrop-blur transition-colors hover:surface-hover-chip hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
 >
 <ArrowDown size={16} />
 </motion.button>
 )}
 </AnimatePresence>
 </div>
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 )}
 </main>
 {workspaceOpen && workspaceAvailable && (
 <WorkspacePanel
 tab={workspaceTab}
 onTab={openWorkspace}
 browser={browserBridge}
 terminal={terminalBridge}
 desktop={desktopBridge}
 folder={activeLocalFolder}
 folderLabel={dict.chat.plusMenu.linkLocalFolder}
 onPickFolder={() => void pickLocalFolder()}
 isAuthenticated={isAuthenticated}
 conversationId={sandboxConversationId}
 chatId={activeId}
 locale={locale}
 sandbox={workspaceSandbox}
 chatChanges={latestAssistantFileChanges}
 onOpenSideChat={openSideChatFromLauncher}
 onAsk={(text) => {
 setInput(text);
 setTimeout(() => inputRef.current?.focus(), 0);
 }}
 onPick={(pick) => {
 void attach.addFiles(pickToFiles(pick), attachLabels);
 setTimeout(() => inputRef.current?.focus(), 0);
 }}
 copy={toolsCopy}
 agentRunning={isTyping}
 onClose={closeWorkspace}
 onStopAgent={() => activeId && stopStreaming(activeId)}
 />
 )}
 {/* Lascia il posto al pannello di destra, quando se ne apre uno. */}
 {summaryVisible && !workspaceOpen && !activePreviewFile && (
 <SummarySidebar
 copy={toolsCopy}
 conversationId={sandboxConversationId}
 chatId={activeId}
 isAuthenticated={isAuthenticated}
 sandboxStatus={sandboxStatus}
 totals={changeTotals(workspaceSandbox.changes, latestAssistantFileChanges)}
 folder={activeLocalFolder}
 onOpenPanel={openWorkspace}
 />
 )}
 <AnimatePresence>
 {activePreviewFile && (
 <PreviewPanel
 key={activePreviewFile.slug}
 record={activePreviewFile}
 streaming={isPreviewStreaming}
 epoch={panelEpoch}
 onClose={() => setPreviewSlug(null)}
 onRetry={retryFile}
 onSaveToIntegration={saveFileToIntegration}
 onRestore={handleRestoreFile}
 onEdit={handleEditFile}
 videoFolder={videoFolder}
 />
 )}
 </AnimatePresence>
 </div>
 </div>
 {/* Dialog di conferma della modalità Ghost:
 - "enter": la chat aperta ha messaggi → parte una NUOVA chat fantasma
 e quella corrente resta intatta in cronologia;
 - "exit": la chat fantasma ha messaggi → vengono eliminati per sempre. */}
 {ghostDialog === "enter" && (
 <GhostConfirmDialog
 title={dict.chat.ghost.confirmEnterTitle}
 body={dict.chat.ghost.confirmEnterBody}
 confirmLabel={dict.chat.ghost.confirmEnterCta}
 cancelLabel={dict.chat.ghost.cancel}
 onConfirm={confirmGhostEnter}
 onCancel={() => setGhostDialog(null)}
 />
 )}
 {ghostDialog === "exit" && (
 <GhostConfirmDialog
 title={dict.chat.ghost.confirmExitTitle}
 body={dict.chat.ghost.confirmExitBody}
 confirmLabel={dict.chat.ghost.confirmExitCta}
 cancelLabel={dict.chat.ghost.cancel}
 tone="danger"
 onConfirm={confirmGhostExit}
 onCancel={() => setGhostDialog(null)}
 />
 )}
 {/* Modale condivisione in sola lettura: crea/copia/revoca il link. */}
 {shareConvId && (
<ShareConversationModal
  conversations={conversations}
  copyShareLink={copyShareLink}
  createShareLink={createShareLink}
  dict={dict}
  revokeShareLink={revokeShareLink}
  setShareConvId={setShareConvId}
  shareBusy={shareBusy}
  shareConvId={shareConvId}
  shareCopied={shareCopied}
  shareError={shareError}
  shareNotice={shareNotice}
  shareUrlFor={shareUrlFor}
 />
)}
 {sideChat && (
 <SideChatPanel
 key={sideChat.quote}
 target={sideChat}
 copy={toolsCopy.sideChat}
 onClose={closeSideChat}
 onInsert={(answer) => {
 const quoted = `> ${sideChat.quote.trim().replace(/\n/g, "\n> ")}\n\n${answer.trim()}\n`;
 setInput((prev) => (prev ? prev + "\n" + quoted : quoted));
 setSideChat(null);
 setTimeout(() => inputRef.current?.focus(), 0);
 }}
 />
 )}
 {automationRequest && (
 <AutomationDialog
 request={automationRequest}
 agents={automationAgents}
 isAuthenticated={isAuthenticated}
 locale={locale}
 copy={toolsCopy.automation}
 onClose={() => {
 setAutomationRequest(null);
 setSchedulesReload((n) => n + 1);
 }}
 />
 )}
 {/* Modale crea/modifica progetto */}
 {projectModal && (
<ProjectFormModal
  agentsBySlug={agentsBySlug}
  deleteProject={deleteProject}
  dict={dict}
  projectDeleteArmed={projectDeleteArmed}
  projectFormAgents={projectFormAgents}
  projectFormInstructions={projectFormInstructions}
  projectFormName={projectFormName}
  projectModal={projectModal}
  saveProjectModal={saveProjectModal}
  selectableAgents={selectableAgents}
  setProjectDeleteArmed={setProjectDeleteArmed}
  setProjectFormAgents={setProjectFormAgents}
  setProjectFormInstructions={setProjectFormInstructions}
  setProjectFormName={setProjectFormName}
  setProjectModal={setProjectModal}
 />
)}
 {paywallSlug !== null && (
 <SubscribePaywallModal
 open
 onClose={() => setPaywallSlug(null)}
 agentName={
 agentsBySlug.get(paywallSlug)?.name ??
 paywallSlug
 }
 agentSlug={paywallSlug}
 remaining={dailyLimit && !dailyLimit.unlimited ? dailyLimit.remaining : undefined}
 limit={dailyLimit && !dailyLimit.unlimited ? dailyLimit.limit : undefined}
 trial={dailyLimit && !dailyLimit.unlimited ? dailyLimit.trial : null}
 />
 )}
 {chatSearchOpen && (
 <div
 className="fixed inset-0 z-modal flex items-start justify-center px-4 pt-[10vh]"
 role="dialog"
 aria-modal="true"
 >
 <button
 className="fixed inset-0 overlay-soft backdrop-blur-sm"
 onClick={() => setChatSearchOpen(false)}
 aria-label={dict.chat.close}
 />
 <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl">
 <div className="flex items-center gap-3 border-b border-line px-4">
 <Search size={16} className="text-[var(--ink-faint)]" />
 <input
 autoFocus
 value={chatSearchQuery}
 onChange={(e) => setChatSearchQuery(e.target.value)}
 placeholder={dict.chat.searchChatsPlaceholder}
 className="h-14 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
 />
 <button
 onClick={() => setChatSearchOpen(false)}
 aria-label={dict.chat.close}
 className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={16} />
 </button>
 </div>
 <div className="max-h-[60vh] overflow-y-auto p-2">
 {(() => {
 const q = chatSearchQuery.trim().toLowerCase();
 const list = conversations.filter((c) => !c.deleted_at);
 const filtered = q
 ? list.filter((c) => c.title.toLowerCase().includes(q))
 : list;
 if (filtered.length === 0) {
 return (
 <p className="px-3 py-6 text-center text-xs text-[var(--ink-faint)]">
 {dict.chat.noSearchResults}
 </p>
 );
 }
 return filtered.map((conv) => (
 <button
 key={conv.id}
 onClick={() => {
 switchConversation(conv.id);
 setChatSearchOpen(false);
 setChatSearchQuery("");
 }}
 className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-start text-sm transition-colors ${
 conv.id === activeId
 ? "surface-tint-muted text-white"
 : "text-[var(--ink-quiet)] hover:surface-tint-quiet-hover hover:text-white"
 }`}
 >
 <MessageSquare
 size={13}
 className={
 conv.id === activeId ? "text-brand-400" : "text-neutral-500"
 }
 />
 <span className="min-w-0 flex-1 truncate font-medium">
 {conv.title}
 </span>
 {conv.pinned && (
 <Pin size={10} className="text-brand-400" fill="currentColor" />
 )}
 </button>
 ));
 })()}
 </div>
 </div>
 </div>
 )}
 {settingsOpen && (
 <SettingsDialog email={accountEmail} onClose={() => setSettingsOpen(false)} />
 )}
 </div>
 );
}

