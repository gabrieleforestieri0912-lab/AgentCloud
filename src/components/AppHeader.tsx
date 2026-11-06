"use client";

/**
 * Header dell'area applicativa (chat/dashboard).
 *
 * Mostra le azioni rapide in alto a destra: carrello, notifiche e avatar account,
 * con accesso immediato al nuovo menù account in stile glassmorphic.
 */
import { useEffect, useState } from "react";
import type { ChatTextSize } from "@/lib/chat-settings";
import { createClient } from "@/lib/supabase/client";
import { avatarThumbnail } from "@/lib/avatar";
import CartButton from "./CartButton";
import NotificationBell from "./NotificationBell";
import AccountMenu from "./AccountMenu";

export type QuickSettings = {
  /** Agenti che l'utente può usare (stesso elenco del selettore in chat). */
  agents: { slug: string; name: string }[];
  /** Slug dell'agente usato dalle nuove chat; vuoto = chat generica. */
  defaultAgentSlug: string;
  onDefaultAgentChange: (slug: string) => void;
  textSize: ChatTextSize;
  onTextSizeChange: (size: ChatTextSize) => void;
};

type AppHeaderProps = {
  variant: "dashboard" | "chat";
  title?: string;
  subtitle?: string;
  agentLabel?: string;
  /** Accettate ma non renderizzate: le preferenze rapide vivono in /settings. */
  quickSettings?: QuickSettings;
};

export default function AppHeader({ subtitle }: AppHeaderProps) {
  const [email, setEmail] = useState<string>(subtitle || "");
  const [fullName, setFullName] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) {
        setEmail(u.email || subtitle || "");
        const meta = u.user_metadata as { full_name?: string; avatar_url?: string; picture?: string } | undefined;
        if (meta?.full_name) setFullName(meta.full_name);
        const rawPic = meta?.avatar_url || meta?.picture;
        if (rawPic) setAvatarUrl(avatarThumbnail(rawPic, 64));
      }
    }).catch(() => {});
  }, [subtitle]);

  return (
    // Header trasparente e sovrapposto: i bottoni fluttuanti in alto a destra.
    <header className="pointer-events-none sticky top-0 z-40 -mb-14 flex h-14 items-start justify-end px-4 pt-3 sm:px-6">
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-neutral-900/80 backdrop-blur-xl px-2 py-1 shadow-lg shadow-black/40">
          <CartButton className="touch-target relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white" />
          <NotificationBell className="touch-target relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white" />
          <div className="h-4 w-px bg-white/10 mx-0.5" />
          <AccountMenu
            email={email}
            avatarUrl={avatarUrl}
            labelBase={fullName}
            position="top-right"
            compactAvatar={true}
          />
        </div>
      </div>
    </header>
  );
}
