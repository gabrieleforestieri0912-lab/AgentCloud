/** Id di conversazione accettato dalla sandbox (usabile anche nel browser). */
const CONVERSATION_ID = /^[A-Za-z0-9_-]{1,64}$/;

export function isValidConversationId(id: unknown): id is string {
  return typeof id === "string" && CONVERSATION_ID.test(id);
}
