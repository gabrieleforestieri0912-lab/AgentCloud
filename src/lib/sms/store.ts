/**
 * Lettura e scrittura del record SMS dell'utente in `user_preferences`
 * (client admin, filtro esplicito per utente). Server-only.
 */
import { createAdminClient } from "@/lib/supabase/admin";
import { SMS_PHONE_KEY, type SmsPhoneRecord } from "./phone";

export async function readSmsRecord(userId: string): Promise<SmsPhoneRecord | null> {
  const db = createAdminClient();
  if (!db) return null;
  try {
    const { data } = await db
      .from("user_preferences")
      .select("value")
      .eq("user_id", userId)
      .eq("key", SMS_PHONE_KEY)
      .maybeSingle();
    const value = (data as { value?: unknown } | null)?.value;
    return value && typeof value === "object" ? (value as SmsPhoneRecord) : null;
  } catch {
    return null;
  }
}

export async function writeSmsRecord(userId: string, record: SmsPhoneRecord | null): Promise<boolean> {
  const db = createAdminClient();
  if (!db) return false;
  if (!record) {
    const { error } = await db.from("user_preferences").delete().eq("user_id", userId).eq("key", SMS_PHONE_KEY);
    return !error;
  }
  const { error } = await db.from("user_preferences").upsert(
    { user_id: userId, key: SMS_PHONE_KEY, value: record, updated_at: new Date().toISOString() },
    { onConflict: "user_id,key" },
  );
  return !error;
}
