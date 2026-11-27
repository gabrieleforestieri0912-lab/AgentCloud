"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CHANGELOG_ENTRIES } from "@/content/changelog/entries";
import {
  getUnseenEntries,
  getUnseenPopupEntries,
  type ChangelogEntry,
} from "@/lib/changelog";

const STORAGE_SEEN_KEY = "ac_last_seen_changelog_id";
const STORAGE_POPUP_KEY = "ac_last_popup_seen_id";
const SYNC_EVENT = "ac:changelog-status-updated";

const LATEST_ID = CHANGELOG_ENTRIES[0]?.id ?? null;

type ChangelogStatusState = {
  lastSeenChangelogId: string | null;
  lastPopupSeenId: string | null;
  isAuthenticated: boolean;
  ready: boolean;
};

function readLocalValue(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalValue(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g. private mode / quota)
  }
}

function broadcastStatusUpdate(detail: {
  lastSeenChangelogId?: string | null;
  lastPopupSeenId?: string | null;
}): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail }));
}

export interface UseChangelogStatusResult {
  hasNewEntries: boolean;
  popupEntry: ChangelogEntry | null;
  popupEntries: ChangelogEntry[];
  markChangelogSeen: () => Promise<void>;
  markPopupSeen: (alsoMarkChangelogSeen?: boolean) => Promise<void>;
  ready: boolean;
}

/**
 * Tracks which changelog entries and major release popups the user has seen.
 * Syncs with `/api/user/changelog-status` when logged in, and falls back to
 * `localStorage` for anonymous visitors.
 */
export function useChangelogStatus(): UseChangelogStatusResult {
  const [state, setState] = useState<ChangelogStatusState>({
    lastSeenChangelogId: null,
    lastPopupSeenId: null,
    isAuthenticated: false,
    ready: false,
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/user/changelog-status", {
          method: "GET",
          credentials: "same-origin",
        });

        if (res.ok) {
          const data = (await res.json()) as {
            lastSeenChangelogId: string | null;
            lastPopupSeenId: string | null;
          };
          if (!active) return;

          if (data.lastSeenChangelogId) {
            writeLocalValue(STORAGE_SEEN_KEY, data.lastSeenChangelogId);
          }
          if (data.lastPopupSeenId) {
            writeLocalValue(STORAGE_POPUP_KEY, data.lastPopupSeenId);
          }

          setState({
            lastSeenChangelogId: data.lastSeenChangelogId,
            lastPopupSeenId: data.lastPopupSeenId,
            isAuthenticated: true,
            ready: true,
          });
          return;
        }
      } catch {
        // Network error -> fall back to localStorage below
      }

      // Guest fallback (or offline): initialize on first visit so old releases do not trigger popups
      let localSeen = readLocalValue(STORAGE_SEEN_KEY);
      let localPopup = readLocalValue(STORAGE_POPUP_KEY);

      if (localSeen === null && localPopup === null && LATEST_ID) {
        localSeen = LATEST_ID;
        localPopup = LATEST_ID;
        writeLocalValue(STORAGE_SEEN_KEY, LATEST_ID);
        writeLocalValue(STORAGE_POPUP_KEY, LATEST_ID);
      }

      if (!active) return;
      setState({
        lastSeenChangelogId: localSeen,
        lastPopupSeenId: localPopup,
        isAuthenticated: false,
        ready: true,
      });
    }

    void load();

    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{
        lastSeenChangelogId?: string | null;
        lastPopupSeenId?: string | null;
      }>;
      if (!custom.detail) return;
      setState((prev) => ({
        ...prev,
        lastSeenChangelogId:
          custom.detail.lastSeenChangelogId !== undefined
            ? custom.detail.lastSeenChangelogId
            : prev.lastSeenChangelogId,
        lastPopupSeenId:
          custom.detail.lastPopupSeenId !== undefined
            ? custom.detail.lastPopupSeenId
            : prev.lastPopupSeenId,
      }));
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      active = false;
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, []);

  const persistUpdate = useCallback(
    async (payload: {
      lastSeenChangelogId?: string;
      lastPopupSeenId?: string;
    }) => {
      if (payload.lastSeenChangelogId) {
        writeLocalValue(STORAGE_SEEN_KEY, payload.lastSeenChangelogId);
      }
      if (payload.lastPopupSeenId) {
        writeLocalValue(STORAGE_POPUP_KEY, payload.lastPopupSeenId);
      }

      setState((prev) => ({
        ...prev,
        lastSeenChangelogId:
          payload.lastSeenChangelogId ?? prev.lastSeenChangelogId,
        lastPopupSeenId: payload.lastPopupSeenId ?? prev.lastPopupSeenId,
      }));
      broadcastStatusUpdate(payload);

      if (state.isAuthenticated) {
        try {
          await fetch("/api/user/changelog-status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify(payload),
          });
        } catch {
          // Non-blocking: local state is already updated
        }
      }
    },
    [state.isAuthenticated],
  );

  const markChangelogSeen = useCallback(async () => {
    if (!LATEST_ID) return;
    await persistUpdate({ lastSeenChangelogId: LATEST_ID });
  }, [persistUpdate]);

  const markPopupSeen = useCallback(
    async (alsoMarkChangelogSeen = false) => {
      if (!LATEST_ID) return;
      const payload: { lastPopupSeenId: string; lastSeenChangelogId?: string } = {
        lastPopupSeenId: LATEST_ID,
      };
      if (alsoMarkChangelogSeen) {
        payload.lastSeenChangelogId = LATEST_ID;
      }
      await persistUpdate(payload);
    },
    [persistUpdate],
  );

  const hasNewEntries = useMemo(() => {
    if (!state.ready) return false;
    return getUnseenEntries(state.lastSeenChangelogId, CHANGELOG_ENTRIES).length > 0;
  }, [state.ready, state.lastSeenChangelogId]);

  const popupEntries = useMemo(() => {
    if (!state.ready) return [];
    return getUnseenPopupEntries(state.lastPopupSeenId, CHANGELOG_ENTRIES);
  }, [state.ready, state.lastPopupSeenId]);

  const popupEntry = popupEntries[0] ?? null;

  return {
    hasNewEntries,
    popupEntry,
    popupEntries,
    markChangelogSeen,
    markPopupSeen,
    ready: state.ready,
  };
}
