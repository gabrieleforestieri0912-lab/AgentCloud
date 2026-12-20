import type { SupabaseClient } from "@supabase/supabase-js";
import { storedSignupSource, type SignupSource, type SignupSourceId } from "./attribution";

/**
 * Salva sull'utente la provenienza ricavata dal browser interno di un social
 * (vedi lib/attribution.ts). Non sovrascrive una provenienza già presente.
 * Best-effort: un errore non deve mai bloccare l'accesso.
 */
export async function saveInAppSignupSource(
  admin: SupabaseClient,
  userId: string,
  source: SignupSourceId,
): Promise<void> {
  try {
    const { data } = await admin.auth.admin.getUserById(userId);
    const appMetadata = (data.user?.app_metadata ?? {}) as Record<string, unknown>;
    if (storedSignupSource(appMetadata)) return;
    const value: SignupSource = { source, method: "in_app_browser", at: new Date().toISOString() };
    await admin.auth.admin.updateUserById(userId, {
      app_metadata: { ...appMetadata, signup_source: value },
    });
  } catch {
    // La provenienza è un'informazione in più: mai un errore per l'utente.
  }
}
