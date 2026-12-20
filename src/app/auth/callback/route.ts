import { NextResponse, after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSafeRedirectPath } from "@/lib/safe-redirect-path";
import { ensureAdminRole, isAdminEmail } from "@/lib/admin-access";
import { isAuthMethod, LAST_AUTH_METHOD_KEY, type AuthMethod } from "@/lib/auth-last-used";
import { createAdminClient } from "@/lib/supabase/admin";
import { EVENTS, setEventCookie } from "@/lib/analytics";
import { sendWelcomeEmail } from "@/lib/lifecycle-emails";
import { saveInAppSignupSource } from "@/lib/attribution-server";
import { sourceFromUserAgent } from "@/lib/attribution";



/**
 * GET /auth/callback?code=...&next=/dashboard
 *
 * Qui arrivano i link OAuth (Google) e di conferma email di Supabase con un
 * `code` monouso e a breve scadenza (flusso PKCE). Il codice va scambiato con
 * una sessione prima che l'utente possa accedere alle pagine protette.
 *
 * Se l'accesso proviene dalla waitlist (o se la piattaforma è in fase pre-lancio),
 * l'utente viene iscritto automaticamente alla waitlist e reindirizzato a /waitlist
 * con i cookie di stato coda valorizzati — ECCETTO admin (ADMIN_EMAILS) e chi
 * ha già un bypass via codice di accesso (cookie `waitlist_session` firmato
 * nel formato server `wl_…`).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback`);
  }

  // Letto subito perché serve anche al blocco referral qui sotto.
  const cookieHeader = request.headers.get("cookie") || "";

  // --- Set auth_method_completed = true for this user ---
  // Google OAuth = full auth method, so mark as completed.
  // Open Decision #7: referral points awarded only when referred user reaches auth_method_completed=true
  let userEmail: string | null = null;
  let userId: string | null = null;
  let firstSignIn = false;
  const providerParam = searchParams.get("provider");
  let lastAuthMethod: AuthMethod | null = isAuthMethod(providerParam) ? providerParam : null;
  // Referral messaggi: il link di invito (/signup?ref=…) sopravvive al salto
  // da Google (e alla conferma email, che rientra sempre qui senza query
  // param) nel cookie `ac_ref` imposto dalla pagina di signup.
  const acRefMatch = cookieHeader.match(/ac_ref=([^;]+)/);
  const refCode = acRefMatch ? decodeURIComponent(acRefMatch[1]) : null;
  const validRefCode = refCode && /^[a-z0-9]{1,16}$/i.test(refCode)
    ? refCode.toLowerCase()
    : null;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      userEmail = user.email ?? null;
      userId = user.id;
      if (!lastAuthMethod && isAuthMethod(user.app_metadata?.provider)) {
        lastAuthMethod = user.app_metadata.provider;
      }
      // Referral: referred_by va scritto PRIMA del flip, perché è il passaggio
      // a completed=true che accredita i messaggi extra al referrer (trigger
      // nel DB). Solo per chi non ha ancora completato (altrimenti questo è un
      // semplice re-login: nessun premio a posteriori) e mai col proprio codice.
      const { data: profile } = await supabase
        .from("profiles")
        .select("auth_method_completed, referral_code")
        .eq("id", user.id)
        .maybeSingle();
      // Primo accesso confermato (email o Google): è qui che la registrazione è completa.
      firstSignIn = profile ? !profile.auth_method_completed : false;
      if (validRefCode) {
        try {
          if (!profile?.auth_method_completed && profile?.referral_code !== validRefCode) {
            await supabase
              .from("profiles")
              .update({ referred_by: validRefCode })
              .eq("id", user.id)
              .is("referred_by", null);
          }
        } catch {
          // Best-effort: senza migrazione applicata non si attribuisce, ma
          // l'accesso deve funzionare comunque.
        }
      }
      await supabase
        .from("profiles")
        .update({ auth_method_completed: true })
        .eq("id", user.id);

    }
  } catch {
    // Non-blocking: auth gate will catch on next request if needed
  }

  const adminUser = Boolean(userEmail && isAdminEmail(userEmail));

  // Admin whitelist: promuovi ruolo e vai in dashboard.
  if (adminUser && userId) {
    try {
      await ensureAdminRole(userId, userEmail);
    } catch {}
    const safeNext = isSafeRedirectPath(next) ? next : "/dashboard";
    const response = NextResponse.redirect(`${origin}${safeNext}`);
    setLastAuthMethodCookie(response, lastAuthMethod);
    clearReferralCookie(response, cookieHeader);
    return response;
  }

  // Consenti solo destinazioni relative same-origin per evitare open redirect.
  // Primo accesso senza una destinazione precisa: si entra in chat (il setup
  // guidato resta disponibile dopo, non si frappone alla prima risposta).
  const defaultNext = firstSignIn ? "/chat" : "/dashboard";
  const requestedNext = firstSignIn && next === "/dashboard" ? defaultNext : next;
  const safeNext = isSafeRedirectPath(requestedNext) ? requestedNext : defaultNext;
  const response = NextResponse.redirect(`${origin}${safeNext}`);
  if (firstSignIn && userId) {
    setEventCookie(response, EVENTS.signup);
    const admin = createAdminClient();
    const id = userId;
    if (admin) after(() => sendWelcomeEmail(admin, id));
    // Registrazione dal browser interno di un social: la provenienza è già
    // nota dall'user agent, senza bisogno di chiederla (lib/attribution.ts).
    const inApp = sourceFromUserAgent(request.headers.get("user-agent"));
    if (admin && inApp) after(() => saveInAppSignupSource(admin, id, inApp));
  }
  setLastAuthMethodCookie(response, lastAuthMethod);
  clearReferralCookie(response, cookieHeader);
  return response;
}

function setLastAuthMethodCookie(response: NextResponse, method: AuthMethod | null) {
  if (!method) return;
  response.cookies.set(LAST_AUTH_METHOD_KEY, method, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    httpOnly: false,
  });
}

/**
 * Il cookie `ac_ref` è attribuzione monouso: dopo essere passato dal callback
 * (dove è stato consumato per referred_by) viene cancellato, così il prossimo
 * account creato da questo browser non viene accreditato per sbaglio a chi ha
 * inviato il link precedente.
 */
function clearReferralCookie(response: NextResponse, cookieHeader: string) {
  if (!cookieHeader.includes("ac_ref=")) return;
  response.cookies.set("ac_ref", "", { maxAge: 0, path: "/", sameSite: "lax" });
}
