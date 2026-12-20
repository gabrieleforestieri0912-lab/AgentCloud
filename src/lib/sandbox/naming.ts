import { createHash } from "node:crypto";

/**
 * Nome della sandbox di una conversazione.
 *
 * È derivato SEMPRE sul server dall'utente della sessione: nessun endpoint
 * accetta un nome di sandbox dal client, quindi nessuno può raggiungere la
 * sandbox di un altro utente cambiando un parametro.
 */

const CONVERSATION_ID = /^[A-Za-z0-9_-]{1,64}$/;

export function isValidConversationId(id: unknown): id is string {
  return typeof id === "string" && CONVERSATION_ID.test(id);
}

/** Impronta corta e non reversibile dell'utente (12 caratteri hex). */
export function userHash(userId: string): string {
  return createHash("sha256").update(userId).digest("hex").slice(0, 12);
}

export function sandboxNameFor(userId: string, conversationId: string): string {
  return `ac-${userHash(userId)}-${conversationId}`;
}
