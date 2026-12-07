"use client";

import { useSyncExternalStore } from "react";
import { LOCAL_STORE_EVENT } from "@/lib/local-store";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(LOCAL_STORE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCAL_STORE_EVENT, onChange);
  };
}

/**
 * Valore grezzo (stringa) di una chiave del localStorage, aggiornato quando
 * cambia. Sul server e durante l'idratazione vale `null`: così il primo
 * render coincide con l'HTML del server e non serve un setState in un effect.
 *
 * La stringa è uno snapshot stabile (confronto per valore): chi la usa la
 * passa come dipendenza a `useMemo` per ricalcolare i dati letti.
 */
export function useLocalStorageRaw(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}
