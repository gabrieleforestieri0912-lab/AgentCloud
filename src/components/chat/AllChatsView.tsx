"use client";

import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
Check,
Filter,
MessageSquare,
Pin,
Search,
X
} from "lucide-react";
import {
formatRelativeTime,
type LocalConversation
} from "./chat-model";

export type AllChatsViewProps = {
 allChatsList: LocalConversation[];
 chatsFilter: "all" | "active" | "archived" | "pinned" | "shared";
 chatsFilterOpen: boolean;
 chatsQuery: string;
 chatsSelectMode: boolean;
 chatsSelected: string[];
 dict: Dictionary;
 handleArchive: (id: string) => void;
 handleDelete: (id: string) => void;
 handleNewChat: () => void;
 locale: "it" | "en" | "es" | "de" | "fr" | "zh" | "ja" | "ru" | "fi" | "ro" | "hu" | "ar" | "sk" | "pl" | "el";
 setChatsFilter: React.Dispatch<React.SetStateAction<"all" | "active" | "archived" | "pinned" | "shared">>;
 setChatsFilterOpen: React.Dispatch<React.SetStateAction<boolean>>;
 setChatsQuery: React.Dispatch<React.SetStateAction<string>>;
 setChatsSelectMode: React.Dispatch<React.SetStateAction<boolean>>;
 setChatsSelected: React.Dispatch<React.SetStateAction<string[]>>;
 switchConversation: (id: string) => void;
};

export default function AllChatsView({
 allChatsList,
 chatsFilter,
 chatsFilterOpen,
 chatsQuery,
 chatsSelectMode,
 chatsSelected,
 dict,
 handleArchive,
 handleDelete,
 handleNewChat,
 locale,
 setChatsFilter,
 setChatsFilterOpen,
 setChatsQuery,
 setChatsSelectMode,
 setChatsSelected,
 switchConversation,
}: AllChatsViewProps) {
 return (
 <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-14 pb-6">
 <div className="mx-auto max-w-3xl space-y-4">
 {/* Intestazione: titolo + ricerca + filtro + selezione + nuova chat */}
 <div className="flex flex-wrap items-center justify-between gap-3">
 <h2 className="text-xl font-bold text-[var(--ink)]">{dict.chat.chatsPageTitle}</h2>
 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => setChatsFilterOpen((v) => !v)}
 aria-label={dict.chat.filterChats}
 title={dict.chat.filterChats}
 className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
 chatsFilter !== "all" || chatsFilterOpen
 ? "surface-tint-soft text-white"
 : "text-neutral-400 hover:surface-tint-soft-hover hover:text-white"
 }`}
 >
 <Filter size={15} />
 </button>
 <button
 type="button"
 onClick={() => {
 setChatsSelectMode((v) => !v);
 setChatsSelected([]);
 }}
 className={`h-8 rounded-full px-3 text-xs font-bold transition-colors ${
 chatsSelectMode
 ? "bg-white text-neutral-900 hover:surface-hover-wash"
 : "surface-tint-soft text-white hover:surface-tint-bold-hover"
 }`}
 >
 {dict.chat.selectChats}
 </button>
 <button
 type="button"
 onClick={() => handleNewChat()}
 className="h-8 rounded-full bg-white px-3 text-xs font-bold text-neutral-900 hover:surface-hover-wash transition-colors"
 >
 {dict.chat.newChat}
 </button>
 </div>
 </div>

 {/* Barra di ricerca: appare con la lente, filtra i titoli in tempo reale */}
 <div className="flex items-center gap-2 rounded-xl border border-line surface-glass-60 px-3">
 <Search size={15} className="shrink-0 text-[var(--ink-faint)]" />
 <input
 value={chatsQuery}
 onChange={(e) => setChatsQuery(e.target.value)}
 placeholder={dict.chat.searchChatsPlaceholder}
 className="h-10 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
 />
 {chatsQuery && (
 <button
 type="button"
 onClick={() => setChatsQuery("")}
 aria-label={dict.chat.close}
 className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ink-faint)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={13} />
 </button>
 )}
 </div>

 {/* Menù filtro: stato delle chat (tutte, attive, archiviate, fissate, condivise) */}
 {chatsFilterOpen && (
 <div className="relative">
 <button
 type="button"
 className="fixed inset-0 z-panel cursor-default"
 aria-label={dict.chat.close}
 onClick={() => setChatsFilterOpen(false)}
 />
 <div
 role="menu"
 className="menu-panel absolute end-0 top-1 z-header w-48 p-1"
 >
 {(
 [
 { id: "all", label: dict.chat.filterChatsAll },
 { id: "active", label: dict.chat.activeTab },
 { id: "archived", label: dict.chat.archived },
 { id: "pinned", label: dict.chat.filterChatsPinned },
 { id: "shared", label: dict.chat.filterChatsShared },
 ] as const
 ).map((opt) => (
 <button
 key={opt.id}
 type="button"
 role="menuitemradio"
 aria-checked={chatsFilter === opt.id}
 onClick={() => {
 setChatsFilter(opt.id);
 setChatsFilterOpen(false);
 }}
 className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs font-medium text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 {opt.label}
 {chatsFilter === opt.id && <Check size={12} className="text-brand-400" />}
 </button>
 ))}
 </div>
 </div>
 )}

 {/* Barra selezione multipla: archivia o elimina le chat scelte */}
 {chatsSelectMode && chatsSelected.length > 0 && (
 <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-500/40 bg-brand-500/10 px-4 py-2.5">
 <span className="text-xs font-bold text-brand-300">
 {chatsSelected.length}
 </span>
 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => {
 chatsSelected.forEach((id) => handleArchive(id));
 setChatsSelected([]);
 }}
 className="rounded-full surface-tint-soft px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors hover:surface-tint-bold-hover"
 >
 {dict.chat.archiveAction}
 </button>
 <button
 type="button"
 onClick={() => {
 chatsSelected.forEach((id) => handleDelete(id));
 setChatsSelected([]);
 }}
 className="rounded-full bg-red-500/20 px-3 py-1.5 text-xs font-bold text-red-300 transition-colors hover:bg-red-500/30"
 >
 {dict.chat.deleteConversation}
 </button>
 </div>
 </div>
 )}

 {/* Elenco chat */}
 {allChatsList.length === 0 ? (
 <p className="rounded-xl border border-line-hair surface-sunken-30 px-4 py-6 text-center text-sm text-[var(--ink-faint)]">
 {chatsQuery ? dict.chat.noSearchResults : dict.chat.noConversations}
 </p>
 ) : (
 <div className="space-y-0.5">
 {allChatsList.map((conv) => {
 const selected = chatsSelected.includes(conv.id);
 return (
 <button
 key={conv.id}
 type="button"
 onClick={() => {
 if (chatsSelectMode) {
 setChatsSelected((prev) =>
 prev.includes(conv.id)
 ? prev.filter((x) => x !== conv.id)
 : [...prev, conv.id]
 );
 } else {
 switchConversation(conv.id);
 }
 }}
 className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-start text-sm transition-colors ${
 selected
 ? "border border-brand-500/40 bg-brand-500/10 text-white"
 : "border border-transparent text-[var(--ink-quiet)] hover:surface-tint-hair-hover hover:text-white"
 }`}
 >
 {chatsSelectMode ? (
 <span
 aria-hidden
 className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
 selected ? "border-brand-400 bg-brand-500" : "border-neutral-600"
 }`}
 >
 {selected && <Check size={11} className="text-[var(--ink)]" />}
 </span>
 ) : (
 <MessageSquare size={14} className="shrink-0 text-[var(--ink-faint)]" />
 )}
 <span className="min-w-0 flex-1 truncate font-medium">{conv.title}</span>
 {conv.pinned && (
 <Pin size={11} className="shrink-0 text-brand-400" fill="currentColor" />
 )}
 {conv.shareToken && (
 <span className="shrink-0 rounded-full border border-line-soft px-2 py-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
 {dict.chat.sharedBadge}
 </span>
 )}
 <span className="shrink-0 text-xs text-[var(--ink-faint)]">
 {formatRelativeTime(conv.created_at, locale)}
 </span>
 </button>
 );
 })}
 </div>
 )}
 </div>
 </div>
 );
}
