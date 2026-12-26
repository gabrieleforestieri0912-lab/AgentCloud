"use client";

import { useEffect } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
Check,
Copy,
Link2,
Share2
} from "@/components/icons";
import {
type LocalConversation
} from "./chat-model";

export type ShareConversationModalProps = {
 conversations: LocalConversation[];
 copyShareLink: (token: string) => Promise<void>;
 createShareLink: (id: string) => Promise<void>;
 dict: Dictionary;
 revokeShareLink: (id: string, token: string) => Promise<void>;
 setShareConvId: React.Dispatch<React.SetStateAction<string | null>>;
 shareBusy: boolean;
 shareConvId: string;
 shareCopied: boolean;
 shareError: string | null;
 shareNotice: string | null;
 shareUrlFor: (token: string) => string;
};

export default function ShareConversationModal({
 conversations,
 copyShareLink,
 createShareLink,
 dict,
 revokeShareLink,
 setShareConvId,
 shareBusy,
 shareConvId,
 shareCopied,
 shareError,
 shareNotice,
 shareUrlFor,
}: ShareConversationModalProps) {
 const conv = conversations.find((c) => c.id === shareConvId);
 // Esc chiude la modale come il click sullo sfondo. In cattura e con
 // stopPropagation: altrimenti lo stesso Esc arriva anche alla chat sotto.
 useEffect(() => {
 const onKey = (e: KeyboardEvent) => {
 if (e.key !== "Escape") return;
 e.stopPropagation();
 setShareConvId(null);
 };
 window.addEventListener("keydown", onKey, true);
 return () => window.removeEventListener("keydown", onKey, true);
 }, [setShareConvId]);
 if (!conv) return null;
 return (
 <div className="fixed inset-0 z-modal flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={dict.chat.shareTitle}>
 <button
 type="button"
 aria-label={dict.chat.close}
 className="absolute inset-0 cursor-default overlay-soft"
 onClick={() => setShareConvId(null)}
 />
 <div className="relative w-full max-w-md rounded-2xl border border-line surface-raised p-5 shadow-2xl shadow-black/60">
 <div className="flex items-center gap-2.5">
 <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
 <Share2 size={16} />
 </span>
 <div className="min-w-0">
 <h2 className="truncate text-sm font-bold text-[var(--ink)]">{dict.chat.shareTitle}</h2>
 <p className="truncate text-xs text-[var(--ink-faint)]">{conv.title}</p>
 </div>
 </div>
 <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">{dict.chat.shareWarning}</p>
 {shareError && (
 <p role="alert" className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300">
 {shareError}
 </p>
 )}
 {shareNotice && (
 <p role="status" className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
 {shareNotice}
 </p>
 )}
 {conv.shareToken ? (
 <div className="mt-4 space-y-2">
 <div className="flex items-center gap-2 rounded-xl border border-line surface-tint px-3 py-2">
 <Link2 size={14} className="shrink-0 text-[var(--ink-faint)]" />
 <span className="min-w-0 flex-1 truncate text-xs text-[var(--ink-quiet)]">
 {shareUrlFor(conv.shareToken)}
 </span>
 </div>
 <div className="flex gap-2">
 <button
 type="button"
 onClick={() => copyShareLink(conv.shareToken!)}
 className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-neutral-900 hover:surface-hover-wash transition-colors"
 >
 {shareCopied ? <Check size={13} /> : <Copy size={13} />}
 {shareCopied ? dict.chat.shareCopied : dict.chat.shareCopyLink}
 </button>
 <button
 type="button"
 disabled={shareBusy}
 onClick={() => revokeShareLink(conv.id, conv.shareToken!)}
 className="flex-1 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 transition-colors disabled:opacity-50"
 >
 {dict.chat.shareRevoke}
 </button>
 </div>
 </div>
 ) : (
 <button
 type="button"
 disabled={shareBusy || conv.messages.length === 0}
 onClick={() => createShareLink(conv.id)}
 className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-500 px-3 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400 transition-colors disabled:opacity-50"
 >
 <Link2 size={14} />
 {dict.chat.shareCreateLink}
 </button>
 )}
 <button
 type="button"
 onClick={() => setShareConvId(null)}
 className="mt-3 w-full rounded-full px-3 py-2 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
 >
 {dict.chat.close}
 </button>
 </div>
 </div>
 );
}
