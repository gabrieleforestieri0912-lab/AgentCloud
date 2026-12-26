"use client";

/**
 * Condivisione in sola lettura di una conversazione (estratto da
 * ChatInterface): stato della modale e chiamate a /api/chat/share.
 *
 * Il link apre uno snapshot congelato (titolo + testo dei messaggi): chi lo
 * apre vede senza poter modificare nulla (nessun input/azione nella pagina
 * pubblica, nessuna API di scrittura). Allegati e file non entrano nello
 * snapshot; i marker di connessione vengono rimossi dal testo.
 */
import { useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import type { Locale } from "@/lib/i18n/constants";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { stripConnectMarkers } from "@/lib/integrations";
import { isEphemeralConversation } from "@/lib/ghost-mode";
import type { LocalConversation } from "./chat-model";

type Options = {
  dict: Dictionary;
  locale: Locale;
  /** Conversazioni sempre aggiornate (letto dentro le funzioni async). */
  conversationsRef: RefObject<LocalConversation[]>;
  setConversations: Dispatch<SetStateAction<LocalConversation[]>>;
};

export function useShareLinks({ dict, locale, conversationsRef, setConversations }: Options) {
  const [shareConvId, setShareConvId] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  /** Apre la modale per una conversazione, con lo stato azzerato. */
  function openShare(id: string) {
    setShareConvId(id);
    setShareError(null);
    setShareNotice(null);
    setShareCopied(false);
  }

  function shareUrlFor(token: string): string {
    return `${window.location.origin}/chat/shared/${token}`;
  }

  async function createShareLink(id: string) {
    const conv = conversationsRef.current.find((c) => c.id === id);
    if (!conv || conv.messages.length === 0) {
      setShareError(dict.chat.shareEmpty);
      return;
    }
    // Una chat fantasma non è condivisibile: non esiste da nessuna parte,
    // quindi non può neppure essere pubblicata.
    if (isEphemeralConversation(conv)) {
      setShareError(dict.chat.ghost.shareDisabled);
      return;
    }
    if (conv.shareToken) return;
    setShareBusy(true);
    setShareError(null);
    try {
      const res = await fetch("/api/chat/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: conv.title,
          agentSlugs: conv.agentSlugs ?? [],
          messages: conv.messages.map((m) => {
            // Il nome dato dall'utente è privato: nel link va quello del catalogo.
            const agent = m.agentSlug ? getAgentBySlug(m.agentSlug) : undefined;
            const publicName = agent ? localizeAgent(agent, locale).name : m.agentName;
            return {
              role: m.role,
              content: stripConnectMarkers(m.content).replace(`**${m.agentName}:**`, `**${publicName}:**`).trim(),
              agentSlug: m.agentSlug,
              agentName: publicName,
              created_at: m.created_at,
            };
          }),
        }),
      });
      const data = (await res.json().catch(() => null)) as { token?: string } | null;
      if (!res.ok || !data?.token) throw new Error("share_failed");
      const token = data.token;
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, shareToken: token } : c)));
    } catch {
      setShareError(dict.chat.shareError);
    } finally {
      setShareBusy(false);
    }
  }

  async function copyShareLink(token: string) {
    try {
      await navigator.clipboard.writeText(shareUrlFor(token));
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareError(dict.chat.shareError);
    }
  }

  async function revokeShareLink(id: string, token: string) {
    setShareBusy(true);
    setShareError(null);
    try {
      const res = await fetch(`/api/chat/share?token=${encodeURIComponent(token)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("revoke_failed");
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, shareToken: undefined } : c)));
      setShareNotice(dict.chat.shareRevoked);
    } catch {
      setShareError(dict.chat.shareError);
    } finally {
      setShareBusy(false);
    }
  }

  return {
    shareConvId,
    setShareConvId,
    shareBusy,
    shareError,
    shareNotice,
    shareCopied,
    openShare,
    shareUrlFor,
    createShareLink,
    copyShareLink,
    revokeShareLink,
  };
}
