"use client";

/**
 * Header dell'area applicativa (chat/dashboard).
 *
 * Mostra le azioni rapide in alto a destra: carrello e notifiche per la dashboard,
 * garantendo coerenza di accesso agli acquisti e agli avvisi.
 */
import type { ChatTextSize } from "@/lib/chat-settings";
import CartButton from "./CartButton";
import NotificationBell from "./NotificationBell";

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

export default function AppHeader({ variant }: AppHeaderProps) {
  return (
    // Header trasparente e sovrapposto: solo i bottoni fluttuanti in alto a destra.
    // Il contenitore non intercetta i click (il contenuto scorre sotto) e il margine negativo
    // annulla l'altezza, così non ruba spazio verticale.
    <header className="pointer-events-none sticky top-0 z-40 -mb-14 flex h-14 items-start justify-end px-4 pt-3 sm:px-6">
      <div className="pointer-events-auto flex items-center gap-2">
        {variant === "dashboard" && (
          <div className="flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 backdrop-blur-xl px-2 py-1 shadow-sm">
            <CartButton className="relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-black/5 hover:text-neutral-900" />
            <NotificationBell className="relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-black/5 hover:text-neutral-900" />
          </div>
        )}
      </div>
    </header>
  );
}
