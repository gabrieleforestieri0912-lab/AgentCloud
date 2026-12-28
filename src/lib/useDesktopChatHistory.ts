"use client";

import { useEffect, useEffectEvent, useRef } from "react";

/** Un punto della chat: la conversazione aperta e la sezione mostrata. */
export type ChatPlace<View extends string> = { id: string; view: View };

/**
 * App desktop: chat e sezioni cambiano senza cambiare indirizzo, quindi
 * "Indietro" uscirebbe dalla chat. Qui ogni passaggio diventa una voce della
 * cronologia, con lo stesso indirizzo. Nel browser non cambia nulla.
 *
 * `place` null: niente da registrare (nessuna chat aperta, chat fantasma).
 * `open` restituisce false se quel punto non esiste più.
 */
export function useDesktopChatHistory<View extends string>(
  place: ChatPlace<View> | null,
  open: (place: ChatPlace<View>) => boolean,
): void {
  const shown = useRef<string | null>(null);
  const id = place?.id;
  const view = place?.view;

  const go = useEffectEvent((target: ChatPlace<View> | undefined): boolean => {
    if (!place || !target || !open(target)) return false;
    shown.current = `${target.id}|${target.view}`;
    return true;
  });

  useEffect(() => {
    if (!window.agentcloud?.isDesktop || !id || !view) return;
    const key = `${id}|${view}`;
    if (shown.current === key) return;
    const first = shown.current === null;
    shown.current = key;
    // Si torna in chat da un'altra pagina: si riapre il punto di quella voce.
    if (first && go(window.history.state?.chatPlace)) return;
    // Next aggiunge da sé il suo stato interno alle voci create così.
    const state = { ...window.history.state, chatPlace: { id, view } };
    if (first) window.history.replaceState(state, "");
    else window.history.pushState(state, "");
  }, [id, view]);

  useEffect(() => {
    if (!window.agentcloud?.isDesktop) return;
    const onPop = (event: PopStateEvent) => void go(event.state?.chatPlace);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
}
