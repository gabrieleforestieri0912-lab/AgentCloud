"use client";

import type { useChatAttachments } from "@/components/ChatAttachments";
import {
AttachmentChips,
DropHint
} from "@/components/ChatAttachments";
import { type RecentAttachFile } from "@/components/ChatAttachPopup";
import ChatModelPicker from "@/components/ChatModelPicker";
import ChatPlusMenu, { type AutomateChoice, type LocalFolderMenu } from "@/components/ChatPlusMenu";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import LinkAwareTextarea from "@/components/LinkAwareTextarea";
import { type Agent } from "@/lib/agents";
import {
type GithubRepoLink
} from "@/lib/github-repos";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
type Project
} from "@/lib/projects";
import {
ArrowUp,
Slash,
Square
} from "lucide-react";
import ChatFileChanges,{ type ChatFileChange } from "../ChatFileChanges";
import TokenBudgetLine from "../TokenBudgetLine";
import VoiceInput from "../VoiceInput";

export type ChatComposerProps = {
 automationLabels: ChatToolsCopy["automation"];
 onAutomate: (choice: AutomateChoice) => void;
 canAutomateChat: boolean;
 /** Chat già avviata: il testo parte da una riga sola. */
 compact: boolean;
 /** Contenuto sopra la casella (es. menu dei comandi "/"). */
 aboveInput?: React.ReactNode;
 /** Etichetta del bottone che apre i comandi "/". */
 commandsLabel: string;
 activeGithubRepo: GithubRepoLink | null;
 activeId: string | null;
 addAgentToChat: (slug: string) => void;
 addToProject: (projectId: string) => void;
 attach: ReturnType<typeof useChatAttachments>;
 attachLabels: import("@/components/ChatAttachments").Labels;
 attachPopupLbl: import("@/components/ChatAttachPopup").AttachPopupLabels;
 attachRecentFiles: RecentAttachFile[];
 availableAgents: { slug: string; name: string; }[];
 canSend: boolean;
 chatAgentCatalog: Agent[];
 dict: Dictionary;
 githubConnected: boolean;
 githubRepos: GithubRepoLink[];
 handleInputChange: (value: string) => void;
 handleKeyDown: (e: React.KeyboardEvent) => void;
 handleSend: () => Promise<void>;
 input: string;
 inputRef: React.RefObject<HTMLTextAreaElement | null>;
 isAuthenticated: boolean;
 isTyping: boolean;
 isVoiceMode: boolean;
 landingStart: boolean;
 latestAssistantFileChanges: ChatFileChange[];
 linkGithubRepo: (owner: string, repo: string, branch?: string) => void;
 /** Cartelle del computer: `null` fuori dall'app desktop. */
 localFolders: LocalFolderMenu | null;
 ownedAgentSlugs: string[];
 plusLabels: import("@/components/ChatPlusMenu").PlusMenuLabels;
 projects: Project[];
 reasoningEffort: "shallow" | "light" | "medium" | "high" | "max";
 selectGithubRepo: (repo: GithubRepoLink) => void;
 selectedAgentSlugs: string[];
 setInput: React.Dispatch<React.SetStateAction<string>>;
 setIsVoiceMode: React.Dispatch<React.SetStateAction<boolean>>;
 setReasoningEffort: React.Dispatch<React.SetStateAction<"shallow" | "light" | "medium" | "high" | "max">>;
 setWebSearchEnabled: React.Dispatch<React.SetStateAction<boolean>>;
 stopStreaming: (convId: string) => void;
 toggleAgent: (slug: string) => void;
 tokenBudgetLine: { ratio: number; level: "ok" | "warning" | "critical"; text: string; } | null;
 trialAgentSlugs: string[];
 unlinkGithubRepo: (repo: GithubRepoLink) => void;
 webSearchEnabled: boolean;
};

export default function ChatComposer({
 activeGithubRepo,
 activeId,
 addAgentToChat,
 addToProject,
 attach,
 attachLabels,
 attachPopupLbl,
 attachRecentFiles,
 availableAgents,
 canSend,
 chatAgentCatalog,
 dict,
 githubConnected,
 githubRepos,
 handleInputChange,
 handleKeyDown,
 handleSend,
 input,
 inputRef,
 isAuthenticated,
 isTyping,
 isVoiceMode,
 landingStart,
 latestAssistantFileChanges,
 linkGithubRepo,
 localFolders,
 ownedAgentSlugs,
 plusLabels,
 projects,
 reasoningEffort,
 selectGithubRepo,
 selectedAgentSlugs,
 setInput,
 setIsVoiceMode,
 setReasoningEffort,
 setWebSearchEnabled,
 stopStreaming,
 toggleAgent,
 tokenBudgetLine,
 trialAgentSlugs,
 unlinkGithubRepo,
 webSearchEnabled,
 automationLabels,
 onAutomate,
 canAutomateChat,
 compact,
 aboveInput,
 commandsLabel,
}: ChatComposerProps) {
 return (
 <div>
 {tokenBudgetLine && (
 <TokenBudgetLine
 ratio={tokenBudgetLine.ratio}
 level={tokenBudgetLine.level}
 text={tokenBudgetLine.text}
 />
 )}
 <div
 onDragEnter={attach.onDragEnter}
 onDragOver={attach.onDragOver}
 onDragLeave={attach.onDragLeave}
 onDrop={attach.makeDrop(attachLabels)}
 >
 <div className="relative">
 <DropHint visible={attach.dragOver} text={attachLabels.dropHint} />
 {aboveInput}
 <ChatFileChanges
 files={latestAssistantFileChanges}
 title={dict.chat.fileChanges.title}
 addedLabel={dict.chat.fileChanges.added}
 removedLabel={dict.chat.fileChanges.removed}
 />
 {/* Casella a pillola grande, stessa forma della hero: tutte le
 altre opzioni in cima, il testo al centro, l'invio in basso a
 destra. Il disclaimer resta sotto la casella. */}
 <div
 aria-busy={isTyping}
 className="o3d-panel rounded-3xl border border-line px-4 pb-2.5 pt-2 transition-colors"
 >
 {/* Opzioni sopra l'input */}
 <div className="flex items-center gap-1 pb-1">
 <ChatPlusMenu
 labels={plusLabels}
 automationLabels={automationLabels}
 onAutomate={onAutomate}
 canAutomateChat={canAutomateChat}
 attachLabels={attachPopupLbl}
 recentFiles={attachRecentFiles}
 disabled={isTyping}
 onFiles={(files) => attach.addFiles(files, attachLabels)}
 onScreenshot={(file) => attach.addFiles([file], attachLabels)}
 projects={projects.map((p) => ({ id: p.id, name: p.name }))}
 onSelectProject={addToProject}
 repos={githubRepos}
 activeRepo={activeGithubRepo}
 onSelectRepo={selectGithubRepo}
 onUnlinkRepo={unlinkGithubRepo}
 onLinkRepo={linkGithubRepo}
 githubConnected={githubConnected}
 localFolders={localFolders}
 webSearch={webSearchEnabled}
 onToggleWebSearch={setWebSearchEnabled}
 />
 <button
 type="button"
 onClick={() => {
 // Apre il menu dei comandi: basta un "/" all'inizio dell'input.
 if (!input.startsWith("/")) handleInputChange("/");
 inputRef.current?.focus();
 }}
 aria-label={commandsLabel}
 title={commandsLabel}
 className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:surface-hover-chip hover:text-[var(--ink)]"
 >
 <Slash size={15} strokeWidth={2.25} />
 </button>
 <VoiceInput onTranscript={(text) => setInput((prev) => prev + (prev ? " " : "") + text)} onVoiceModeToggle={setIsVoiceMode} disabled={isTyping || !activeId} isVoiceMode={isVoiceMode} />
 <ChatModelPicker
  agents={chatAgentCatalog}
  availableAgentSlugs={availableAgents.map((agent) => agent.slug)}
  ownedAgentSlugs={ownedAgentSlugs}
  trialAgentSlugs={trialAgentSlugs}
  selectedAgentSlugs={selectedAgentSlugs}
  reasoningEffort={reasoningEffort}
  onReasoningEffortChange={setReasoningEffort}
  onSelectAgent={toggleAgent}
  onAddAgent={addAgentToChat}
    copy={{
     ...dict.chat.agentPicker,
     button: dict.chat.changeAgent,
    multiAgents: dict.chat.multiAgents,
     close: dict.chat.close,
     assistantName: dict.chat.assistantName,
   costNote: dict.chat.reasoning.costNote,
   levels: dict.chat.reasoning.levels,
  }}
  disabled={isTyping}
 />
 </div>
 <AttachmentChips
 items={attach.attachments}
 onRemove={attach.remove}
 removeLabel={(name) => dict.chat.removeAttachment.replace("{name}", name)}
 imageAlt={dict.common.imageAttached}
 />
 {attach.notice && <p className="pb-2 text-xs text-amber-400">{attach.notice}</p>}
 {/* Testo e invio sulla stessa riga: l'invio resta in basso a destra. */}
 <div className="flex items-end gap-2">
 <LinkAwareTextarea
 inputRef={inputRef}
 value={input}
 readOnly={landingStart && !isAuthenticated}
 onChange={handleInputChange}
 onKeyDown={handleKeyDown}
 onPaste={attach.makePaste(attachLabels)}
 placeholder={dict.chat.placeholder}
 rows={1}
 wrapperClassName="min-w-0 flex-1"
 className="py-1.5 leading-6 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
 style={{ fieldSizing: "content", minHeight: compact ? "36px" : "60px", maxHeight: "180px" } as React.CSSProperties}
 />
 {isTyping ? (
 <button
 type="button"
 onClick={() => activeId && stopStreaming(activeId)}
 aria-label={dict.chat.activity.stopGeneration}
 title={dict.chat.activity.stopGeneration}
 className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full chip text-[var(--ink)] transition-colors hover:surface-hover-dot"
 >
 <Square size={15} fill="currentColor" />
 </button>
 ) : (
 <button
 type="button"
 onClick={handleSend}
 disabled={!canSend}
 aria-label={dict.chat.sendMessage}
 title={dict.chat.sendMessage}
 className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 disabled:cursor-not-allowed ${
 canSend
 ? "bg-gradient-to-br from-[#2e9bf7] to-secondary-700 text-white active:scale-[0.98]"
 : "bg-neutral-700/70 text-neutral-400"
 }`}
 >
 <ArrowUp size={18} strokeWidth={2.5} />
 </button>
 )}
 </div>
 </div>
 <div className="mt-1.5 px-1">
 <p className="text-[12px] leading-[18px] text-[var(--ink-faint)]">{dict.chat.disclaimer}</p>
 </div>
 </div>
 </div>
 </div>
 );
}
