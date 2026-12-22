"use client";

import AccountMenu from "@/components/AccountMenu";
import { useLanguage } from "@/components/LanguageProvider";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import {
type ChatFileRecord
} from "@/lib/chat-files";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
type Project
} from "@/lib/projects";
import { SIDEBAR_MAX_WIDTH,SIDEBAR_MIN_WIDTH } from "@/lib/useResizableSidebar";
import {
Archive,
CalendarClock,
Check,
FileText,
Folder,
List,
MessageSquare,
MoreVertical,
PanelLeftClose,
Pencil,
Pin,
Plus,
RotateCcw,
Search,
Share2,
Sparkles,
Trash2
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
type LocalConversation
} from "./chat-model";
import UsageMeter, { type UsageLimits } from "./UsageMeter";

export type ChatSidebarProps = {
 SIDEBAR_CONV_LIMIT: 8;
 accountAvatarUrl: string | null;
 accountEmail: string;
 accountLabelBase: string;
 accountMenuOpen: boolean;
 accountTooltip: string | null;
 activeId: string | null;
 confirmRename: (id: string) => void;
 conversationChips: (conv: LocalConversation) => React.JSX.Element | null;
 conversationFiles: { record: ChatFileRecord; messageId: string; agentSlug?: string; }[];
 conversationMenuId: string | null;
 conversations: LocalConversation[];
 dict: Dictionary;
 handleArchive: (id: string) => void;
 handleDelete: (id: string) => void;
 handleNewChat: () => void;
 mobileSidebarVisible: boolean;
 moveConversationToProject: (convId: string, projectId: string | undefined) => void;
 openShare: (id: string) => void;
 previewSlug: string | null;
 projects: Project[];
 renameValue: string;
 renamingId: string | null;
 selectedProjectId: string | null;
 setAccountMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
 setChatSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
 setChatSearchQuery: React.Dispatch<React.SetStateAction<string>>;
 setConversationMenuId: React.Dispatch<React.SetStateAction<string | null>>;
 setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
 setPreviewSlug: React.Dispatch<React.SetStateAction<string | null>>;
 setRenameValue: React.Dispatch<React.SetStateAction<string>>;
 setRenamingId: React.Dispatch<React.SetStateAction<string | null>>;
 setSelectedProjectId: React.Dispatch<React.SetStateAction<string | null>>;
 setSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
 setShowArchived: React.Dispatch<React.SetStateAction<boolean>>;
 setSidebar: (open: boolean) => void;
 setSidebarPeek: React.Dispatch<React.SetStateAction<boolean>>;
 setSidebarView: React.Dispatch<React.SetStateAction<"chat" | "projects" | "artifacts" | "scheduled" | "personalization" | "chats">>;
 showArchived: boolean;
 sidebarFloating: boolean;
 sidebarPeek: boolean;
 sidebarPeekable: boolean;
 sidebarResize: { width: number; dragging: boolean; isDesktop: boolean; startResize: (event: React.PointerEvent<HTMLElement>) => void; onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void; };
 sidebarView: "chat" | "projects" | "artifacts" | "scheduled" | "personalization" | "chats";
 sidebarVisible: boolean;
 startRename: (id: string, currentTitle: string) => void;
 switchConversation: (id: string) => void;
 toggleConversationPin: (convId: string) => void;
 usageLimits: UsageLimits | null;
 refreshUsageLimits: () => void;
 visibleConversations: LocalConversation[];
};

export default function ChatSidebar({
 SIDEBAR_CONV_LIMIT,
 accountAvatarUrl,
 accountEmail,
 accountLabelBase,
 accountMenuOpen,
 accountTooltip,
 activeId,
 confirmRename,
 conversationChips,
 conversationFiles,
 conversationMenuId,
 conversations,
 dict,
 handleArchive,
 handleDelete,
 handleNewChat,
 mobileSidebarVisible,
 moveConversationToProject,
 openShare,
 previewSlug,
 projects,
 renameValue,
 renamingId,
 selectedProjectId,
 setAccountMenuOpen,
 setChatSearchOpen,
 setChatSearchQuery,
 setConversationMenuId,
 setMobileSidebarOpen,
 setPreviewSlug,
 setRenameValue,
 setRenamingId,
 setSelectedProjectId,
 setSettingsOpen,
 setShowArchived,
 setSidebar,
 setSidebarPeek,
 setSidebarView,
 showArchived,
 sidebarFloating,
 sidebarPeek,
 sidebarPeekable,
 sidebarResize,
 sidebarView,
 sidebarVisible,
 startRename,
 switchConversation,
 toggleConversationPin,
 usageLimits,
 refreshUsageLimits,
 visibleConversations,
}: ChatSidebarProps) {
 const { locale } = useLanguage();
 return (
 <div className="relative shrink-0 lg:flex">
 {/* Zona hover sul bordo sinistro: quando la sidebar è chiusa, basta
 passarci col mouse per riaprirla in formato flottante. */}
 {sidebarPeekable && (
 <div
 aria-hidden
 className="hidden lg:block fixed inset-y-0 start-0 z-panel w-3"
 onMouseEnter={() => setSidebarPeek(true)}
 />
 )}
 <aside
 style={
 sidebarResize.isDesktop && (sidebarVisible || sidebarFloating)
 ? { width: sidebarResize.width }
 : undefined
 }
 className={`
 ${sidebarFloating ? "lg:absolute" : "lg:static"} fixed inset-y-0 left-0 z-30
 w-64 surface-veil-80 backdrop-blur-2xl border-r border-line-hair h-dvh
 flex flex-col shrink-0 overflow-y-auto
 ${sidebarResize.dragging ? "transition-none" : "transition-colors duration-300"}
 ${mobileSidebarVisible ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
 ${sidebarVisible
 ? "lg:w-64 lg:translate-x-0"
 : sidebarFloating
 ? "lg:z-40 lg:w-64 lg:translate-x-0 lg:opacity-100 lg:overflow-y-auto lg:border-r lg:border-white/[0.06]"
 : "lg:w-0 lg:overflow-hidden lg:border-0 lg:opacity-0"}
 `}
 onMouseLeave={() => {
 if (sidebarPeek) setSidebarPeek(false);
 }}
 >
 {/* Header: logo + nome piattaforma + chiudi. Logo e nome portano
 alla landing: sono il riferimento del brand, non un'etichetta. */}
 <div className="flex items-center justify-between p-4 border-b border-line-hair">
 <Link
 href="/"
 className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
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
 <button
 onClick={() => {
 // Su mobile il bottone chiude il drawer; su desktop restringe la
 // sidebar. Il nuovo toggle la riapre (vedi il bottone in testata
 // della chat, mostrato solo quando è ristretta).
 setMobileSidebarOpen(false);
 setSidebar(false);
 }}
 aria-label={dict.chat.closeSidebar}
 title={dict.chat.closeSidebar}
 className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-faint)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <PanelLeftClose size={16} />
 </button>
 </div>

 {/* Navigazione principale: solo nuova chat, progetti, artefatti e
 personalizzazione. Ognuno mostra il suo contenuto nello spazio chat. */}
 <nav data-onboard="nav" className="px-3 pt-3 pb-2 space-y-1">
 <button
 data-onboard="new-chat"
 onClick={() => {
 setSidebarView("chat");
 handleNewChat();
 }}
 className="flex h-9 w-full items-center gap-2 rounded-xl bg-white px-3 text-xs font-bold text-neutral-900 hover:surface-hover-wash transition-colors"
 >
 <Plus size={13} strokeWidth={2.5} className="shrink-0" />
 {dict.chat.newChat}
 </button>
 <button
 onClick={() => setSidebarView("projects")}
 className={`flex h-9 w-full items-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${
 sidebarView === "projects"
 ? "bg-white text-neutral-900"
 : "text-neutral-400 hover:text-white hover:surface-tint-hover"
 }`}
 >
 <Folder size={13} className="shrink-0" />
 {dict.chat.projects}
 </button>
 <button
 onClick={() => setSidebarView("artifacts")}
 className={`flex h-9 w-full items-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${
 sidebarView === "artifacts"
 ? "bg-white text-neutral-900"
 : "text-neutral-400 hover:text-white hover:surface-tint-hover"
 }`}
 >
 <FileText size={13} className="shrink-0" />
 {dict.chat.artifacts}
 </button>
 <button
 onClick={() => setSidebarView("scheduled")}
 className={`flex h-9 w-full items-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${
 sidebarView === "scheduled"
 ? "bg-white text-neutral-900"
 : "text-neutral-400 hover:text-white hover:surface-tint-hover"
 }`}
 >
 <CalendarClock size={13} className="shrink-0" />
 {chatToolsCopy(locale).scheduled.title}
 </button>
 <button
 onClick={() => setSidebarView("personalization")}
 className={`flex h-9 w-full items-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${
 sidebarView === "personalization"
 ? "bg-white text-neutral-900"
 : "text-neutral-400 hover:text-white hover:surface-tint-hover"
 }`}
 >
 <Sparkles size={13} className="shrink-0" />
 {dict.dashboardShell.navPersonalization}
 </button>
 </nav>

 {/* Progetti: sempre visibili nella sidebar (non richiedono di aprire la
 vista dedicata), così uno appena creato si vede subito. Click =
 filtro delle conversazioni su quel progetto; ricliccare il progetto
 attivo cancella il filtro. È solo un promemoria compatto: gestione
 completa nella vista "Progetti". */}
 {projects.length > 0 && (
 <div className="px-2.5 pb-1">
 <div className="max-h-40 overflow-y-auto space-y-0.5">
 {projects.map((p) => (
 <button
 key={p.id}
 onClick={() => {
 const turningOn = selectedProjectId !== p.id;
 setSelectedProjectId(turningOn ? p.id : null);
 if (turningOn) setSidebarView("chat");
 setMobileSidebarOpen(false);
 }}
 className={`flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors ${
 selectedProjectId === p.id
 ? "bg-brand-500/15 text-brand-300"
 : "text-neutral-400 hover:text-white hover:surface-tint-hover"
 }`}
 >
 <Folder size={12} className="shrink-0" />
 <span className="min-w-0 flex-1 truncate text-start">{p.name}</span>
 <span className="shrink-0 text-[10px] text-neutral-600">
 {conversations.filter((c) => c.projectId === p.id && !c.deleted_at).length}
 </span>
 </button>
 ))}
 </div>
 </div>
 )}

 {/* Conversations list */}
 <div data-onboard="conversations" className="flex-1 overflow-y-auto px-2.5 py-2 space-y-0.5">
 <div className="flex items-center justify-between px-3 py-2">
 <p className="text-[10px] font-bold text-neutral-600 ">
 {showArchived ? dict.chat.archived : dict.chat.conversations}
 </p>
 <div className="flex items-center gap-2">
 <button
 onClick={() => {
 setChatSearchQuery("");
 setChatSearchOpen(true);
 }}
 aria-label={dict.chat.searchChats}
 title={dict.chat.searchChats}
 className="text-[10px] font-bold text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors"
 >
 <Search size={12} />
 </button>
 <button
 onClick={() => setShowArchived((v) => !v)}
 className="text-[10px] font-bold text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors"
 >
 {showArchived ? dict.chat.activeTab : dict.chat.archived}
 </button>
 </div>
 </div>
 {visibleConversations.length === 0 ? (
 <p className="text-xs text-neutral-600 px-3 py-6 text-center">
 {showArchived ? dict.chat.noArchivedConversations : dict.chat.noConversations}
 </p>
 ) : (
 visibleConversations
 .slice(0, SIDEBAR_CONV_LIMIT)
 .map((conv) => (
 <div
 key={conv.id}
 role="button"
 tabIndex={0}
 onClick={() => switchConversation(conv.id)}
 onKeyDown={(e) => {
 if (e.key === "Enter" || e.key === " ") {
 e.preventDefault();
 switchConversation(conv.id);
 }
 }}
 className={`group flex w-full cursor-pointer flex-col gap-1 px-2.5 py-2 rounded-lg text-[13px] text-start transition-colors ${
 conv.id === activeId
 ? "surface-tint-muted text-white border border-line"
 : "text-neutral-400 hover:text-white hover:surface-tint-quiet-hover"
 }`}
 >
 <div className="flex w-full items-center gap-2.5">
 <div className={`flex h-5 w-5 items-center justify-center rounded-md shrink-0 ${
 conv.id === activeId ? "bg-brand-500/15" : "surface-tint"
 }`}>
 <MessageSquare
 size={12}
 className={`${conv.id === activeId ? "text-brand-400" : "text-[var(--ink-faint)]"}`}
 />
 </div>
 {renamingId === conv.id ? (
 <input
 autoFocus
 value={renameValue}
 onChange={(e) => setRenameValue(e.target.value)}
 onKeyDown={(e) => {
 if (e.key === "Enter") confirmRename(conv.id);
 if (e.key === "Escape") setRenamingId(null);
 }}
 onBlur={() => confirmRename(conv.id)}
 className="flex-1 min-w-0 bg-transparent border-b border-brand-500 text-[var(--ink)] text-base outline-none px-0 py-0"
 onClick={(e) => e.stopPropagation()}
 />
 ) : (
 <span className="truncate flex-1 font-medium">{conv.title}</span>
 )}
 {conv.pinned && (
 <Pin size={10} className="shrink-0 text-brand-400" fill="currentColor" aria-label={dict.chat.pinToTop} />
 )}
 <div className="relative shrink-0">
 <button
 onClick={(e) => {
 e.stopPropagation();
 setConversationMenuId((v) => (v === conv.id ? null : conv.id));
 }}
 aria-haspopup="menu"
 aria-expanded={conversationMenuId === conv.id}
 aria-label={dict.chat.conversationOptions}
 className={`p-1.5 min-h-11 min-w-11 lg:min-h-0 lg:min-w-0 flex items-center justify-center rounded-lg text-[var(--ink-faint)] hover:text-[var(--ink)] hover:surface-tint-soft-hover transition-colors ${
 conversationMenuId === conv.id
 ? "opacity-100 surface-tint-soft text-white"
 : conv.id === activeId
 ? "opacity-100"
 : "opacity-40 group-hover:opacity-100"
 }`}
 title={dict.chat.conversationOptions}
 >
 <MoreVertical size={14} />
 </button>
 {conversationMenuId === conv.id && (
 <>
 <button
 aria-label={dict.chat.close}
 className="fixed inset-0 z-header cursor-default"
 onClick={(e) => { e.stopPropagation(); setConversationMenuId(null); }}
 />
 <div
 role="menu"
 className="menu-panel absolute end-0 top-full z-modal mt-1 w-44 p-1"
 >
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); toggleConversationPin(conv.id); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <Pin size={12} className={conv.pinned ? "text-brand-400" : ""} fill={conv.pinned ? "currentColor" : "none"} />
 {conv.pinned ? dict.chat.unpinFromTop : dict.chat.pinToTop}
 </button>
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); startRename(conv.id, conv.title); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <Pencil size={12} />
 {dict.chat.rename}
 </button>
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); handleArchive(conv.id); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 {conv.archived_at ? <RotateCcw size={12} /> : <Archive size={12} />}
 {conv.archived_at ? dict.chat.restore : dict.chat.archiveAction}
 </button>
 {/* Come il bottone nell'intestazione: si può condividere
 solo una chat già iniziata. */}
 {conv.messages.length > 0 && (
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); openShare(conv.id); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <Share2 size={12} />
 {dict.chat.shareConversation}
 </button>
 )}
 {projects.length > 0 && (
 <>
 <div className="mx-2 my-1 border-t border-line-hair" />
 <p className="px-2.5 pb-1 text-[10px] font-bold text-neutral-600">
 {dict.chat.moveToProject}
 </p>
 <div className="max-h-36 overflow-y-auto">
 {projects.map((p) => (
 <button
 key={p.id}
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); moveConversationToProject(conv.id, conv.projectId === p.id ? undefined : p.id); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <Folder size={12} className={conv.projectId === p.id ? "text-brand-400" : ""} />
 <span className="min-w-0 flex-1 truncate text-start">{p.name}</span>
 {conv.projectId === p.id && <Check size={12} className="shrink-0 text-emerald-400" />}
 </button>
 ))}
 </div>
 {conv.projectId && (
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); moveConversationToProject(conv.id, undefined); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)] transition-colors"
 >
 <Folder size={12} />
 {dict.chat.removeFromProject}
 </button>
 )}
 </>
 )}
 <button
 role="menuitem"
 onClick={(e) => { e.stopPropagation(); handleDelete(conv.id); }}
 className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-colors"
 >
 <Trash2 size={12} />
 {dict.chat.deleteConversation}
 </button>
 </div>
 </>
 )}
 </div>
 </div>
 {conversationChips(conv)}
 </div>
 ))
 )}

 {/* Troppe chat in sidebar: in fondo il pulsante che apre la vista
  *  completa "Chat e attivita" con ricerca, filtro e selezione. */}
 {visibleConversations.length > SIDEBAR_CONV_LIMIT && (
 <button
 type="button"
 onClick={() => setSidebarView("chats")}
 className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line-hair px-3 py-2 text-xs font-bold text-[var(--ink-muted)] transition-colors hover:surface-tint-hair-hover hover:text-[var(--ink)]"
 >
 <List size={13} className="shrink-0" />
 {dict.chat.showAllChats}
 </button>
 )}

 {/* File della conversazione — click apre l'anteprima laterale. */}
 {conversationFiles.length > 0 && (
 <div className="px-2.5 pb-3 pt-1">
 <p className="px-3 py-2 text-[10px] font-bold text-neutral-600">
 {dict.chat.files.conversationFiles}
 </p>
 <div className="space-y-0.5">
 {conversationFiles.slice(0, 12).map(({ record }) => (
 <button
 key={record.slug}
 type="button"
 onClick={() => setPreviewSlug(record.slug)}
 className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
 previewSlug === record.slug
 ? "surface-tint-muted text-white"
 : "text-neutral-400 hover:surface-tint-quiet-hover hover:text-white"
 }`}
 >
 <FileText size={12} className="shrink-0 text-[var(--ink-faint)]" />
 <span className="min-w-0 flex-1 truncate">{record.title || record.name}</span>
 {record.currentVersion > 1 && (
 <span className="shrink-0 rounded-full bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-300">
 v{record.currentVersion}
 </span>
 )}
 </button>
 ))}
 </div>
 </div>
 )}
 </div>

 {/* Account: il click apre il menu account di fianco alla sidebar */}
 <div data-onboard="account" className="relative flex items-center gap-1 p-2 border-t border-line-hair">
 <div className="min-w-0 flex-1">
 <AccountMenu
 email={accountEmail}
 avatarUrl={accountAvatarUrl}
 labelBase={accountLabelBase}
 tooltip={accountTooltip}
 sidebarWidth={sidebarResize.width}
 isDesktop={sidebarResize.isDesktop}
 open={accountMenuOpen}
 onOpenChange={setAccountMenuOpen}
 onOpenSettings={() => setSettingsOpen(true)}
 />
 </div>
 <UsageMeter
 limits={usageLimits}
 onOpen={refreshUsageLimits}
 sidebarWidth={sidebarResize.isDesktop ? sidebarResize.width : undefined}
 />
 </div>
 </aside>
 {/* Maniglia di ridimensionamento: si trascina il bordo destro (solo
 desktop e solo con la sidebar aperta). */}
 <div
 role="separator"
 aria-orientation="vertical"
 aria-label={dict.chat.resizeSidebar}
 aria-valuenow={sidebarResize.width}
 aria-valuemin={SIDEBAR_MIN_WIDTH}
 aria-valuemax={SIDEBAR_MAX_WIDTH}
 tabIndex={0}
 onPointerDown={sidebarResize.startResize}
 onKeyDown={sidebarResize.onKeyDown}
 className={`absolute inset-y-0 end-0 z-header w-1.5 cursor-col-resize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70 ${
 sidebarVisible ? "hidden lg:block" : "hidden"
 } ${sidebarResize.dragging ? "bg-brand-500/40" : "hover:bg-brand-500/20"}`}
 />
 </div>
 );
}
