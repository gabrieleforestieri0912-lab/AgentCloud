/**
 * Record dei canali di notifica dell'utente (numero SMS, chat Telegram) in
 * `user_preferences`, una riga per canale. Client admin con filtro esplicito
 * per utente. L'utente può scrivere queste righe via RLS: chi legge deve
 * verificare la firma del record (vedi sms/phone.ts, telegram/link.ts).
 * Server-only.
 */
import { createAdminClient } from "@/lib/supabase/admin";

export async function readChannelRecord<T extends object>(userId: string, key: string): Promise<T | null> {
  const db = createAdminClient();
  if (!db) return null;
  try {
    const { data } = await db
      .from("user_preferences")
      .select("value")
      .eq("user_id", userId)
      .eq("key", key)
      .maybeSingle();
    const value = (data as { value?: unknown } | null)?.value;
    return value && typeof value === "object" ? (value as T) : null;
  } catch {
    return null;
  }
}

export async function writeChannelRecord(userId: string, key: string, record: object | null): Promise<boolean> {
  const db = createAdminClient();
  if (!db) return false;
  if (!record) {
    const { error } = await db.from("user_preferences").delete().eq("user_id", userId).eq("key", key);
    return !error;
  }
  const { error } = await db.from("user_preferences").upsert(
    { user_id: userId, key, value: record, updated_at: new Date().toISOString() },
    { onConflict: "user_id,key" },
  );
  return !error;
}
