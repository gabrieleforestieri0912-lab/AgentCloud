"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Home, Loader2 } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AuthSkySide from "@/components/auth/AuthSkySide";
import AppleIcon from "@/components/auth/AppleIcon";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import {
  validateAndSanitizeEmail,
  validatePassword,
  validateFullName,
  checkClientThrottle,
  recordFailedClientAttempt,
  resetClientAttemptThrottle,
  HONEYPOT_FIELD_NAME,
} from "@/lib/forms-security";

/**
 * Codice referral della persona che ha inviato il link (/signup?ref=…), o
 * null. Stessa forma del codice generato nel DB (8 hex): un ref malformato
 * non viene propagato. Da chiamare solo in browser (window.location).
 */
function readReferralCode(): string | null {
  const raw = new URLSearchParams(window.location.search).get("ref");
  return raw && /^[a-z0-9]{1,16}$/i.test(raw) ? raw.toLowerCase() : null;
}

export default function SignupPage() {
  const { dict } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [honeypotValue, setHoneypotValue] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Il referral (?ref=…) non è stato React state: serve al submit e al
  // passaggio Google, ed è una lettura dell'URL, non uno stato da renderizzare.
  // Al mount viene solo specchiato nel cookie `ac_ref`, perché il percorso
  // Google OAuth esce da qui e rientra da /auth/callback senza query param.
  useEffect(() => {
    const clean = readReferralCode();
    if (clean) {
      document.cookie = `ac_ref=${encodeURIComponent(clean)}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    }
  }, []);

  const a = dict.auth;

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    // 1. Controllo Honeypot Anti-Bot
    if (honeypotValue.trim().length > 0) {
      setError("Richiesta non valida.");
      return;
    }

    // 2. Throttling client-side contro registrazioni massive / spam
    const throttle = checkClientThrottle("signup_attempt");
    if (!throttle.allowed) {
      setError(`Troppi tentativi consecutivi. Attendi ${throttle.retryAfterSeconds} secondi.`);
      return;
    }

    // 3. Validazione e sanitizzazione del nome (max 80 caratteri, anti-XSS)
    const nameCheck = validateFullName(name);
    if (!nameCheck.valid) {
      setError(nameCheck.error || a.errors.signupFailed);
      return;
    }

    // 4. Validazione e sanitizzazione dell'email (RFC 5321, no byte nulli, no CRLF)
    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.signupFailed);
      return;
    }

    // 5. Validazione robustezza password (8-128 caratteri, anti-DoS crittografico)
    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      setError(pwdCheck.error || a.errors.signupFailed);
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: emailCheck.email,
        password,
        options: {
          data: { full_name: nameCheck.name || undefined },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) {
        recordFailedClientAttempt("signup_attempt", 5, 60);
        setError(a.errors.signupFailed);
        return;
      }
      resetClientAttemptThrottle("signup_attempt");

      // Se la conferma email è attiva non esiste ancora una sessione: si
      // chiede all'utente di controllare la casella; altrimenti si va
      // direttamente alla dashboard.
      if (data.session) {
        // Beta access: complete waitlist redemption if pending session cookie exists
        if (process.env.NEXT_PUBLIC_ENABLE_WAITLIST_BETA_BYPASS === "true") {
          const sessionMatch = document.cookie.match(/waitlist_session=([^;]+)/);
          const sessionToken = sessionMatch?.[1];
          if (sessionToken) {
            try {
              const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
              const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
              await fetch(`${supabaseUrl}/functions/v1/complete-waitlist-redemption`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${data.session.access_token}`,
                  apikey: anonKey,
                },
                body: JSON.stringify({ session_token: sessionToken }),
              });
            } catch {
              // Non-blocking
            }
            document.cookie = "waitlist_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          }
        }
        // Referral: prima del flip di auth_method_completed si registra il referrer sul profilo
        try {
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
          const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
          const refCode = readReferralCode();
          if (refCode && data.session.user?.id) {
            await fetch(
              `${supabaseUrl}/rest/v1/profiles?id=eq.${data.session.user.id}&referred_by=is.null`,
              {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${data.session.access_token}`,
                  apikey: anonKey,
                  Prefer: "return=minimal",
                },
                body: JSON.stringify({ referred_by: refCode }),
              },
            );
          }
          // Set auth_method_completed = true (signup = full auth)
          await fetch(`${supabaseUrl}/rest/v1/profiles?auth_method_completed=eq.false`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${data.session.access_token}`,
              apikey: anonKey,
              Prefer: "return=minimal",
            },
            body: JSON.stringify({ auth_method_completed: true }),
          });
          try {
            await fetch("/api/waitlist/complete-referral", { method: "POST" });
          } catch {}
        } catch {
          // Non-blocking
        }
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccess(a.signup.checkEmail);
      }
    } catch {
      setError(a.errors.network);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (googleLoading) return;
    setError("");
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: "email profile",
          queryParams: { access_type: "offline", prompt: "consent" },
        },
      });
      if (error) setError(a.errors.googleFailed);
    } catch {
      setError(a.errors.network);
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleApple() {
    setError("");
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: { redirectTo },
      });
      if (err) setError(err.message || "Registrazione con Apple non disponibile.");
    } catch {
      setError(a.errors.network);
    }
  }

  return (
    <main className="flex min-h-dvh w-full overflow-hidden bg-[#eef5fc]">
      {/* ── Colonna Sinistra (Desktop): Cielo sfumato con logo e nuvola 3D ── */}
      <AuthSkySide />

      {/* ── Colonna Destra: Modulo di registrazione ── */}
      <div className="flex min-h-dvh flex-1 flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 overflow-y-auto">
        {/* Header mobile con logo */}
        <div className="flex lg:hidden items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-8 w-8 overflow-hidden rounded-lg bg-white p-1 shadow-sm">
              <Image
                src="/agentcloud-transparent.png"
                alt="AgentCloud"
                fill
                className="object-contain p-0.5"
                priority
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-neutral-900">
              AgentCloud
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 shadow-sm"
          >
            <Home size={13} />
            <span>Home</span>
          </Link>
        </div>

        {/* Card centrale del form */}
        <div className="mx-auto my-auto w-full max-w-[390px] py-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 mb-6">
            {a.signup.title}
          </h1>

          {/* Social login buttons: Google, Apple */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#1b1c20] hover:bg-[#2c2d33] text-white py-3 px-4 font-semibold text-sm shadow-sm transition-all active:scale-[0.99] disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 size={16} className="animate-spin text-neutral-300" />
              ) : (
                <BrandLogo slug="google" size={17} />
              )}
              <span>Continua con Google</span>
            </button>

            <button
              type="button"
              onClick={handleApple}
              className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-neutral-50 text-neutral-900 border border-black/[0.08] py-3 px-4 font-semibold text-sm shadow-sm transition-all active:scale-[0.99]"
            >
              <AppleIcon size={17} />
              <span>Continua con Apple</span>
            </button>
          </div>

          {/* Divisore */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full border-t border-black/[0.08]" />
            <span className="absolute bg-[#eef5fc] px-3 text-xs font-medium text-neutral-400">
              oppure
            </span>
          </div>

          {/* Form Registrazione */}
          <form onSubmit={handleEmailSignup} className="space-y-3.5">
            {/* Campo Honeypot invisibile anti-bot */}
            <div
              style={{
                position: "absolute",
                left: "-9999px",
                opacity: 0,
                height: 0,
                width: 0,
                overflow: "hidden",
              }}
              aria-hidden="true"
            >
              <input
                type="text"
                name={HONEYPOT_FIELD_NAME}
                value={honeypotValue}
                onChange={(e) => setHoneypotValue(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-neutral-700">
                {a.signup.name}
              </span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={a.signup.namePlaceholder}
                className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Email
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={a.signup.emailPlaceholder}
                className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Password
              </span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={a.signup.passwordPlaceholder}
                className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
              />
            </label>

            {error && (
              <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 font-medium">
                {error}
              </p>
            )}
            {success && (
              <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 font-medium">
                {success}
              </p>
            )}

            {/* Bottone Continua bianco rounded-xl */}
            <button
              type="submit"
              disabled={loading || !email || password.length < 8}
              className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-50 border border-black/[0.1] py-3 px-4 font-bold text-sm text-neutral-900 shadow-sm transition-all hover:shadow active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin text-neutral-600" />
              ) : null}
              <span>Continua</span>
            </button>
          </form>

          {/* Link ad accesso */}
          <p className="mt-6 text-center text-sm text-neutral-600 font-medium">
            {a.signup.prompt}{" "}
            <Link
              href="/login"
              className="font-bold text-brand-600 hover:text-brand-700 transition-colors"
            >
              {a.signup.link}
            </Link>
          </p>
        </div>

        {/* Note legali a piè di pagina come nel riferimento */}
        <p className="mx-auto w-full max-w-[390px] text-center text-[11px] leading-relaxed text-neutral-400 mt-6">
          Continuando, accetti i{" "}
          <Link href="/terms" className="underline hover:text-neutral-700 transition-colors">
            Termini di servizio
          </Link>{" "}
          di AgentCloud e dichiari di aver letto l&apos;
          <Link href="/privacy" className="underline hover:text-neutral-700 transition-colors">
            Informativa sulla privacy
          </Link>{" "}
          e la{" "}
          <Link href="/terms" className="underline hover:text-neutral-700 transition-colors">
            Politica sui rimborsi
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
