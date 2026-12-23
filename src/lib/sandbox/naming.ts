import { createHash } from "node:crypto";

/**
 * Nome della sandbox di una conversazione.
 *
 * È derivato SEMPRE sul server dall'utente della sessione: nessun endpoint
 * accetta un nome di sandbox dal client, quindi nessuno può raggiungere la
 * sandbox di un altro utente cambiando un parametro.
 */

export { isValidConversationId } from "./conversation-id";

/** Impronta corta e non reversibile dell'utente (12 caratteri hex). */
export function userHash(userId: string): string {
  return createHash("sha256").update(userId).digest("hex").slice(0, 12);
}

export function sandboxNameFor(userId: string, conversationId: string): string {
  return `ac-${userHash(userId)}-${conversationId}`;
}
