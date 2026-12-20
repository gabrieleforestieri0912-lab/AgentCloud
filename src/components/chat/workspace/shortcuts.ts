"use client";

/**
 * Scorciatoie dei pannelli della chat (come nella scheda Code di Claude).
 * Il confronto è su `event.code`, quindi funziona con ogni layout: sulla
 * tastiera italiana il tasto di `Semicolon` è la "ò".
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type PanelShortcut = "changes" | "browser" | "files" | "terminal" | "sideChat";

type KeyLike = Pick<KeyboardEvent, "code" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">;

const WITH_SHIFT: Record<string, PanelShortcut> = { KeyD: "changes", KeyB: "browser", KeyF: "files" };
const WITHOUT_SHIFT: Record<string, PanelShortcut> = { Backslash: "terminal", Semicolon: "sideChat" };

export function matchPanelShortcut(e: KeyLike, isMac: boolean): PanelShortcut | null {
  if (e.altKey) return null;
  const mod = isMac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
  if (!mod) return null;
  return (e.shiftKey ? WITH_SHIFT[e.code] : WITHOUT_SHIFT[e.code]) ?? null;
}

const LETTER: Partial<Record<PanelShortcut, string>> = { changes: "D", browser: "B", files: "F" };

export function shortcutLabel(id: PanelShortcut, isMac: boolean, layoutKey?: string): string {
  const letter = LETTER[id];
  if (letter) return isMac ? `⌘⇧${letter}` : `Ctrl+Shift+${letter}`;
  const k = id === "terminal" ? "\\" : (layoutKey ?? ";");
  return isMac ? `⌘${k}` : `Ctrl+${k}`;
}

export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

const noSubscribe = () => () => {};
/** macOS? Letto dal browser senza effetti (sul server: no). */
export function useIsMac(): boolean {
  return useSyncExternalStore(noSubscribe, isMacPlatform, () => false);
}

function inTextField(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT";
}

/**
 * Ascolta le scorciatoie dei pannelli. Dentro un campo di testo valgono solo
 * quelle con Shift (Ctrl+\ e Ctrl+ò restano al campo).
 */
export function useWorkspaceShortcuts(handlers: Record<PanelShortcut, () => boolean | void>, enabled: boolean): void {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    if (!enabled) return;
    const mac = isMacPlatform();
    const onKey = (e: KeyboardEvent) => {
      const id = matchPanelShortcut(e, mac);
      if (!id) return;
      if (!e.shiftKey && inTextField(e.target)) return;
      // Un gestore che risponde `false` lascia il tasto al browser.
      if (ref.current[id]() !== false) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}

/** Tasto mostrato per `Semicolon` nel layout dell'utente ("ò" in italiano). */
export function useLayoutKey(code: string): string | undefined {
  const [key, setKey] = useState<string | undefined>(undefined);
  useEffect(() => {
    const kb = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard;
    kb?.getLayoutMap?.()
      .then((map) => {
        setKey(map.get(code));
      })
      .catch(() => {});
  }, [code]);
  return key;
}
