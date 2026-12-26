/**
 * POST /api/account/delete
 *
 * Cancella definitivamente l'account utente e tutti i dati associati:
 * - Profilo Supabase Auth
 * - Connessioni Shopify
 * - Connessioni Google
 * - Altre integrazioni e credenziali della VPS
 * - Abbonamenti e agenti
 * - Token API, chiavi API, preferenze e siti pubblicati
 * - Sandbox della chat (macchine e file su Vercel Sandbox)
 *
 * Richiede sessione Supabase valida. L'utente viene disconnesso dopo
 * la cancellazione.
 */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteAllUserSandboxes } from "@/lib/sandbox/runtime";

export async function POST() {
  try {
    // Verifica sessione utente
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Service not configured" },
        { status: 500 },
      );
    }

    const userId = user.id;

    // 1. Elimina connessioni Shopify
    await admin.from("shopify_connections").delete().eq("user_id", userId);

    // 2. Elimina connessioni Google
    await admin.from("google_connections").delete().eq("user_id", userId);

    // 2b. Elimina le integrazioni con le loro credenziali (compresa la VPS)
    await admin.from("tenant_integrations").delete().eq("tenant_id", userId);

    // 3. Elimina abbonamenti/agenti utente
    await admin.from("user_agents").delete().eq("user_id", userId);

    // 4. Revoca i token API personali (la CLI smette subito di funzionare)
    await admin.from("api_tokens").delete().eq("user_id", userId);

    // 4c. Revoca le API keys (le integrazioni esterne smettono di funzionare)
    await admin.from("api_keys").delete().eq("user_id", userId);

    // 4d. Preferenze dell'account (sidebar, togghe notifica, ...)
    await admin.from("user_preferences").delete().eq("user_id", userId);

    // 4d-bis. Memoria degli agenti e istruzioni salvate
    await admin.from("agent_memory_items").delete().eq("tenant_id", userId);

    // 4d-ter. Auto-correzione delle pull request: il worker smette di guardarle
    await admin.from("github_autofix").delete().eq("tenant_id", userId);

    // 4e. Siti pubblicati: escono subito dai loro sottodomini
    await admin.from("published_sites").delete().eq("user_id", userId);

    // 4f. Sandbox della chat (Vercel Sandbox): macchine e file dell'utente.
    // Best-effort: senza sandbox attive (o con la funzione spenta) non c'è
    // nulla da eliminare, e la cancellazione dell'account non si blocca.
    try {
      await deleteAllUserSandboxes(userId);
    } catch (err) {
      console.error("Failed to delete user sandboxes:", err);
    }

    // 5. Elimina l'utente Supabase Auth
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
    if (deleteError) {
      console.error("Failed to delete user:", deleteError);
      return NextResponse.json(
        { error: deleteError.message },
        { status: 500 },
      );
    }

    // 6. Disconnetti la sessione corrente
    await supabase.auth.signOut();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Account deletion error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 },
    );
  }
}
