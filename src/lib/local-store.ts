/**
 * Notifica di scrittura sul localStorage per i dati locali della dashboard
 * (registro crediti, business brain, task).
 *
 * Perché esiste: l'evento `storage` del browser arriva solo alle ALTRE schede.
 * Le pagine che leggono questi dati con `useLocalStorageRaw` devono vedere
 * anche le scritture fatte dalla scheda stessa: chi scrive chiama
 * `notifyLocalStore()` dopo `setItem`.
 */
export const LOCAL_STORE_EVENT = "agentcloud:local-store";

export function notifyLocalStore(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOCAL_STORE_EVENT));
}
