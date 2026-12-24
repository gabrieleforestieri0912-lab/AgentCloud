/**
 * Email del ciclo di vita dopo la registrazione:
 *  - benvenuto, al primo accesso confermato (callback di login) e, come rete
 *    di sicurezza, dal job giornaliero per chi è entrato senza passare di lì;
 *  - promemoria dopo 3 giorni se lo store (Shopify/WooCommerce) non è collegato.
 *
 * Ogni invio "prenota" la riga prima di spedire (`…_sent_at` da null a ora):
 * due esecuzioni parallele non mandano la stessa email due volte. Le colonne
 * arrivano da supabase/schema-lifecycle-emails.sql: senza, nessun invio.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { getResend } from "@/lib/resend";
import { FROM_EMAIL, SUPPORT_EMAIL } from "@/lib/email-config";
import { siteOrigin } from "@/lib/agents/background/approval-email";

const DAY = 24 * 60 * 60 * 1000;
// Il job recupera solo benvenuti recenti: chi si è registrato prima del rilascio non lo riceve.
const WELCOME_WINDOW_DAYS = 2;
// Promemoria tra il 3° e il 7° giorno: dopo, un account fermo non riceve altro.
const REMINDER_AFTER_DAYS = 3;
const REMINDER_UNTIL_DAYS = 7;

type Profile = { id: string; email: string | null; full_name: string | null };

function hello(p: Profile): string {
  const first = p.full_name?.trim().split(/\s+/)[0];
  return first ? `Ciao ${first},` : "Ciao,";
}

export function welcomeEmail(p: Profile) {
  const link = `${siteOrigin()}/dashboard/connections`;
  return {
    subject: "Benvenuto in AgentCloud: collega il tuo store in 5 minuti",
    text:
      `${hello(p)}\n\n` +
      "grazie per esserti registrato. Il primo passo è collegare il tuo negozio Shopify o WooCommerce: " +
      "bastano circa 5 minuti, senza codice.\n\n" +
      `Collega lo store: ${link}\n\n` +
      'Poi chiedi all\'agente in chat, per esempio: "Mostrami i carrelli abbandonati di oggi".\n\n' +
      "Parti dal piano Free: l'assistente con 50 crediti al giorno, senza carta. Per usare gli altri agenti scegli un piano. Se ti blocchi, rispondi a questa email.\n\n" +
      "Il team AgentCloud",
  };
}

export function storeReminderEmail(p: Profile) {
  const link = `${siteOrigin()}/dashboard/connections`;
  return {
    subject: "Il tuo store non è ancora collegato ad AgentCloud",
    text:
      `${hello(p)}\n\n` +
      "hai creato il tuo account AgentCloud qualche giorno fa, ma il tuo negozio non è ancora collegato. " +
      "Senza lo store gli agenti non possono recuperare i carrelli abbandonati né seguire gli ordini.\n\n" +
      `Collega Shopify o WooCommerce in 5 minuti: ${link}\n\n` +
      "Se qualcosa non funziona, rispondi a questa email e ti aiutiamo.\n\n" +
      "Il team AgentCloud\n\n" +
      "Non vuoi più queste email? Disattiva le notifiche email nelle impostazioni del tuo account.",
  };
}

async function send(to: string, mail: { subject: string; text: string }): Promise<boolean> {
  try {
    const { error } = await getResend().emails.send({ from: FROM_EMAIL, to, replyTo: SUPPORT_EMAIL, ...mail });
    return !error;
  } catch {
    return false;
  }
}

/** Prenota l'invio (colonna da null a ora) e restituisce il profilo, o null se già inviato. */
async function claim(db: SupabaseClient, userId: string, column: string): Promise<Profile | null> {
  const { data, error } = await db
    .from("profiles")
    .update({ [column]: new Date().toISOString() })
    .eq("id", userId)
    .is(column, null)
    .select("id, email, full_name")
    .maybeSingle();
  if (error || !data?.email) return null;
  return data as Profile;
}

export async function sendWelcomeEmail(db: SupabaseClient, userId: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  const p = await claim(db, userId, "welcome_email_sent_at");
  return p ? send(p.email!, welcomeEmail(p)) : false;
}

/** Utenti tra quelli dati che hanno già uno store collegato; null se non si può sapere. */
async function usersWithStore(db: SupabaseClient, ids: string[]): Promise<Set<string> | null> {
  const [shopify, integrations] = await Promise.all([
    db.from("shopify_connections").select("user_id").in("user_id", ids).is("uninstalled_at", null),
    db
      .from("tenant_integrations")
      .select("tenant_id")
      .in("tenant_id", ids)
      .in("provider", ["shopify", "woocommerce"])
      .eq("status", "connected"),
  ]);
  if (shopify.error || integrations.error) return null;
  return new Set([
    ...(shopify.data ?? []).map((r: { user_id: string }) => r.user_id),
    ...(integrations.data ?? []).map((r: { tenant_id: string }) => r.tenant_id),
  ]);
}

/** Utenti che hanno spento le notifiche email (preferenza del popup notifiche); null se non si può sapere. */
async function usersWithEmailOff(db: SupabaseClient, ids: string[]): Promise<Set<string> | null> {
  const { data, error } = await db
    .from("user_preferences")
    .select("user_id, value")
    .in("user_id", ids)
    .eq("key", "agentcloud_pref_email_notif");
  if (error) return null;
  return new Set((data ?? []).filter((r: { value: unknown }) => r.value === false).map((r: { user_id: string }) => r.user_id));
}

/** Job giornaliero: benvenuti mancati e promemoria store. */
export async function sendLifecycleEmails(
  db: SupabaseClient,
  now = Date.now(),
): Promise<{ welcome: number; reminder: number }> {
  const sent = { welcome: 0, reminder: 0 };
  if (!process.env.RESEND_API_KEY) return sent;

  const { data: fresh, error: freshErr } = await db
    .from("profiles")
    .select("id")
    .is("welcome_email_sent_at", null)
    .eq("auth_method_completed", true)
    .gte("created_at", new Date(now - WELCOME_WINDOW_DAYS * DAY).toISOString())
    .limit(200);
  if (!freshErr) {
    for (const { id } of fresh ?? []) if (await sendWelcomeEmail(db, id)) sent.welcome++;
  }

  const { data: idle, error: idleErr } = await db
    .from("profiles")
    .select("id")
    .is("store_reminder_sent_at", null)
    .eq("auth_method_completed", true)
    .lte("created_at", new Date(now - REMINDER_AFTER_DAYS * DAY).toISOString())
    .gte("created_at", new Date(now - REMINDER_UNTIL_DAYS * DAY).toISOString())
    .limit(200);
  if (idleErr || !idle?.length) return sent;

  const ids = idle.map((r: { id: string }) => r.id);
  const [withStore, emailOff] = await Promise.all([usersWithStore(db, ids), usersWithEmailOff(db, ids)]);
  // Nel dubbio non si scrive: meglio un promemoria in meno che uno a chi ha già lo store.
  if (!withStore || !emailOff) return sent;
  for (const id of ids) {
    if (withStore.has(id) || emailOff.has(id)) continue;
    const p = await claim(db, id, "store_reminder_sent_at");
    if (p && (await send(p.email!, storeReminderEmail(p)))) sent.reminder++;
  }
  return sent;
}
