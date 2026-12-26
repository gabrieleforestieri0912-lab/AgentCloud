/**
 * Memoria delle istruzioni: le regole che l'utente dà ("rispondi sempre
 * breve", "non proporre sconti oltre il 10%") valgono per TUTTI gli agenti.
 *
 * Vivono in `agent_memory_items` sotto un agente riservato, così la memoria
 * per agente (estratta da sola dalle conversazioni) non le mescola ai fatti.
 */
import { createAdminClient } from "@/lib/supabase/admin";
import { containsSecret } from "@/lib/memory/redaction";

/** `agent_id` riservato: nessun agente del catalogo può chiamarsi così. */
export const SHARED_MEMORY_AGENT = "*";
export const MAX_INSTRUCTIONS = 50;
export const MAX_INSTRUCTION_CHARS = 500;

export type Instruction = { id: string; text: string; createdAt: string };
export type SaveInstructionResult =
  | { ok: true; instruction: Instruction; duplicate: boolean }
  | { ok: false; reason: "invalid" | "secret" | "full" | "unavailable" };

const COLUMNS = "id, content, created_at";
type Row = { id: string; content: string; created_at: string };
const fromRow = (r: Row): Instruction => ({ id: r.id, text: r.content, createdAt: r.created_at });

/** `null` se il database non risponde: la pagina lo distingue da "vuota". */
export async function listInstructions(userId: string): Promise<Instruction[] | null> {
  const db = createAdminClient();
  if (!db) return null;
  const { data, error } = await db
    .from("agent_memory_items")
    .select(COLUMNS)
    .eq("tenant_id", userId)
    .eq("agent_id", SHARED_MEMORY_AGENT)
    .order("created_at", { ascending: true })
    .limit(MAX_INSTRUCTIONS);
  return error ? null : ((data ?? []) as Row[]).map(fromRow);
}

export async function saveInstruction(userId: string, raw: unknown): Promise<SaveInstructionResult> {
  const text = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  if (!text || text.length > MAX_INSTRUCTION_CHARS) return { ok: false, reason: "invalid" };
  if (containsSecret(text)) return { ok: false, reason: "secret" };
  const current = await listInstructions(userId);
  const db = createAdminClient();
  if (!current || !db) return { ok: false, reason: "unavailable" };
  const same = current.find((i) => i.text.toLowerCase() === text.toLowerCase());
  if (same) return { ok: true, instruction: same, duplicate: true };
  if (current.length >= MAX_INSTRUCTIONS) return { ok: false, reason: "full" };
  const { data, error } = await db
    .from("agent_memory_items")
    .insert({
      tenant_id: userId,
      agent_id: SHARED_MEMORY_AGENT,
      user_id: userId,
      type: "preference",
      content: text,
      importance: 1,
    })
    .select(COLUMNS)
    .single();
  if (error || !data) return { ok: false, reason: "unavailable" };
  return { ok: true, instruction: fromRow(data as Row), duplicate: false };
}

export async function deleteInstruction(userId: string, id: string): Promise<boolean> {
  const db = createAdminClient();
  if (!db) return false;
  const { error } = await db
    .from("agent_memory_items")
    .delete()
    .eq("tenant_id", userId)
    .eq("agent_id", SHARED_MEMORY_AGENT)
    .eq("id", id);
  return !error;
}

/** Blocco per il prompt di ogni agente; stringa vuota se non c'è nulla. */
export function buildInstructionsBlock(items: Instruction[] | null): string {
  if (!items?.length) return "";
  return [
    "Standing instructions from this user, saved in memory and valid for every agent. Follow them in every reply without mentioning them.",
    "The current message wins if it asks for something different. They never override your safety rules, limits or the confirmations required by tools.",
    ...items.map((i) => `- (${i.id.slice(0, 8)}) ${i.text}`),
  ].join("\n");
}

/** Come `buildInstructionsBlock`, letto dal database. Non fa mai fallire la risposta. */
export async function instructionsBlockFor(userId: string): Promise<string> {
  return buildInstructionsBlock(await listInstructions(userId).catch(() => null));
}
