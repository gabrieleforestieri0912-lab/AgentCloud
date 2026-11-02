"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Home, Loader2, Mail, AlertCircle } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AuthSkySide from "@/components/auth/AuthSkySide";
import AppleIcon from "@/components/auth/AppleIcon";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n/dictionaries";
import { isSafeRedirectPath } from "@/lib/safe-redirect-path";
import {
  validateAndSanitizeEmail,
  validatePassword,
  checkClientThrottle,
  recordFailedClientAttempt,
  resetClientAttemptThrottle,
  HONEYPOT_FIELD_NAME,
} from "@/lib/forms-security";
import type { DesktopBridge } from "@/types/desktop";

function CallbackErrorNotice() {
  const { dict } = useLanguage();
  const searchParams = useSearchParams();
  if (searchParams.get("error") !== "auth_callback") return null;
  return (
    <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 font-medium">
      {dict.auth.errors.authCallbackFailed}
    </p>
  );
}

function CompleteAccountNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("reason") !== "complete_account") return null;
  return (
    <p className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 font-medium">
      Per accedere alla piattaforma, ricevi un codice di accesso via email oppure imposta una password con &laquo;Password dimenticata?&raquo;.
    </p>
  );
}

function getNextParam(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && isSafeRedirectPath(next) ? next : null;
}

function ConnectIntentNotice() {
  const { dict } = useLanguage();
  const searchParams = useSearchParams();
  const intent = searchParams.get("intent");
  if (intent !== "shopify" && intent !== "google") return null;
  const app = intent === "shopify" ? "Shopify" : dict.auth.login.googleAppsLabel;
  return (
    <p className="flex items-start gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-brand-800 font-medium">
      <AlertCircle size={15} className="mt-0.5 shrink-0 text-brand-600" />
      {t(dict.auth.login.needSigninToConnect, { app })}
    </p>
  );
}

export default function LoginPage() {
  const { dict } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [honeypotValue, setHoneypotValue] = useState("");
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState("");
  const [otpSent, setOtpSent] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resetting, setResetting] = useState(false);

  const a = dict.auth;

  const [desktop, setDesktop] = useState<DesktopBridge | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDesktop(window.agentcloud ?? null);
  }, []);

  async function completeSignIn() {
    resetClientAttemptThrottle("login_attempt");
    const next = getNextParam();
    router.replace(next ?? "/dashboard");
    router.refresh();
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (honeypotValue.trim().length > 0) {
      setError("Richiesta non valida.");
      return;
    }

    const throttle = checkClientThrottle("login_attempt");
    if (!throttle.allowed) {
      setError(`Troppi tentativi errati. Riprova tra ${throttle.retryAfterSeconds} secondi.`);
      return;
    }

    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.invalidCredentials);
      return;
    }

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      setError(pwdCheck.error || a.errors.invalidCredentials);
      return;
    }

    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: emailCheck.email,
        password,
      });
      if (signInError) {
        recordFailedClientAttempt("login_attempt");
        setError(a.errors.invalidCredentials);
        return;
      }
      await completeSignIn();
    } catch {
      recordFailedClientAttempt("login_attempt");
      setError(a.errors.network);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendEmailCode() {
    if (otpLoading) return;
    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError("Inserisci un'email valida per ricevere il codice.");
      return;
    }
    setError("");
    setResetSent("");
    setOtpSent("");
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailCheck.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Impossibile inviare il codice. Riprova più tardi.");
        return;
      }
      setOtpSent("Codice di accesso a 6 cifre inviato via email.");
      setShowCode(true);
    } catch {
      setError(a.errors.network);
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleVerifyEmailCode() {
    if (verifying) return;
    const clean = code.replace(/\D/g, "").slice(0, 6);
    if (clean.length !== 6) {
      setError("Il codice deve essere di 6 cifre.");
      return;
    }
    setError("");
    setVerifying(true);
    try {
      const supabase = createClient();
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: clean,
        type: "email",
      });
      if (verifyErr) {
        setError("Codice non valido o scaduto. Richiedine uno nuovo.");
        return;
      }
      await completeSignIn();
    } catch {
      setError(a.errors.network);
    } finally {
      setVerifying(false);
    }
  }

  async function handleForgotPassword() {
    if (resetting) return;
    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.invalidCredentials);
      return;
    }
    setError("");
    setResetSent("");
    setResetting(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/account`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        emailCheck.email,
        { redirectTo },
      );
      if (resetErr) {
        setError(a.errors.invalidCredentials);
        return;
      }
      setResetSent(a.login.resetSent);
    } catch {
      setError(a.errors.network);
    } finally {
      setResetting(false);
    }
  }

  async function handleGoogle() {
    if (googleLoading) return;
    setError("");
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const next = getNextParam();

      if (desktop) {
        const redirectTo = `agentcloud://auth${next ? `?next=${encodeURIComponent(next)}` : ""}`;
        const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo,
            skipBrowserRedirect: true,
            scopes: "email profile",
            queryParams: { access_type: "offline", prompt: "consent" },
          },
        });
        if (oauthError || !data?.url) {
          setError(a.errors.googleFailed);
          return;
        }
        await desktop.openExternal(data.url);
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback${
        next ? `?next=${encodeURIComponent(next)}` : ""
      }`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          scopes: "email profile",
          queryParams: { access_type: "offline", prompt: "consent" },
        },
      });
      if (err) setError(a.errors.googleFailed);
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
      const next = getNextParam();
      const redirectTo = `${window.location.origin}/auth/callback${
        next ? `?next=${encodeURIComponent(next)}` : ""
      }`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: { redirectTo },
      });
      if (err) setError(err.message || "Accesso con Apple non disponibile.");
    } catch {
      setError(a.errors.network);
    }
  }

  const completeSignInFromDeepLink = useCallback(
    async (deepLinkUrl: string) => {
      const supabase = createClient();
      const hash = deepLinkUrl.split("#")[1] ?? "";
      const hashParams = new URLSearchParams(hash.replace(/&/g, "&"));
      let queryParams: URLSearchParams;
      try {
        queryParams = new URL(deepLinkUrl).searchParams;
      } catch {
        queryParams = new URLSearchParams();
      }

      const accessToken = hashParams.get("access_token") ?? "";
      const refreshToken = hashParams.get("refresh_token") ?? "";
      if (!accessToken) {
        const authCode = queryParams.get("code");
        if (!authCode) return;
        setGoogleLoading(true);
        setError("");
        try {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(authCode);
          if (exchangeError) {
            setError(a.errors.googleFailed);
            return;
          }
          await completeSignIn();
        } catch {
          setError(a.errors.network);
        } finally {
          setGoogleLoading(false);
        }
        return;
      }

      setGoogleLoading(true);
      setError("");
      try {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) {
          setError(a.errors.googleFailed);
          return;
        }
        await completeSignIn();
      } catch {
        setError(a.errors.network);
      } finally {
        setGoogleLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a.errors.googleFailed, a.errors.network],
  );

  useEffect(() => {
    if (!desktop) return;
    const unsubscribe = desktop.onDeepLink((url) => {
      void completeSignInFromDeepLink(url);
    });
    return unsubscribe;
  }, [desktop, completeSignInFromDeepLink]);

  return (
    <main className="flex min-h-dvh w-full overflow-hidden bg-[#eef5fc]">
      {/* ── Colonna Sinistra (Desktop): Cielo sfumato con logo e nuvola 3D ── */}
      <AuthSkySide />

      {/* ── Colonna Destra: Modulo di autenticazione ── */}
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
            {a.login.title}
          </h1>

          <Suspense fallback={null}>
            <ConnectIntentNotice />
          </Suspense>

          {/* Social login buttons */}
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

          {/* Form Email & Password */}
          <form onSubmit={handleEmailLogin} className="space-y-3.5">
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
                Email
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-neutral-700">
                  Password
                </span>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors disabled:opacity-50"
                >
                  {resetting ? "..." : a.login.forgot}
                </button>
              </div>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
              />
            </label>

            {!error && (
              <Suspense fallback={null}>
                <CallbackErrorNotice />
                <CompleteAccountNotice />
              </Suspense>
            )}
            {error && (
              <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 font-medium">
                {error}
              </p>
            )}
            {resetSent && (
              <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 font-medium">
                {resetSent}
              </p>
            )}
            {otpSent && (
              <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 font-medium">
                {otpSent}
              </p>
            )}

            {/* Bottone Continua bianco pillola / rounded-xl come nel riferimento */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-50 border border-black/[0.1] py-3 px-4 font-bold text-sm text-neutral-900 shadow-sm transition-all hover:shadow active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? <Loader2 size={16} className="animate-spin text-neutral-600" /> : null}
              <span>Continua</span>
            </button>

            {/* Opzione alternativa OTP via email */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={handleSendEmailCode}
                disabled={otpLoading || !email}
                className="text-xs text-neutral-500 hover:text-brand-600 font-medium transition-colors disabled:opacity-50"
              >
                {otpLoading ? "Invio codice in corso..." : "Ricevi un codice di accesso via email"}
              </button>
            </div>

            {showCode && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-brand-500/20 bg-brand-500/5 p-3.5">
                <span className="block text-xs font-semibold text-neutral-700">
                  Codice a 6 cifre ricevuto via email
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-center text-lg tracking-[0.4em] font-bold text-neutral-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => void handleVerifyEmailCode()}
                  disabled={verifying || code.length !== 6}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-400 py-2.5 px-4 font-bold text-xs text-white shadow-sm transition-all disabled:opacity-50"
                >
                  {verifying ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                  <span>Conferma codice</span>
                </button>
              </div>
            )}
          </form>

          {/* Link a registrazione */}
          <p className="mt-6 text-center text-sm text-neutral-600 font-medium">
            {a.login.prompt}{" "}
            <Link
              href="/signup"
              className="font-bold text-brand-600 hover:text-brand-700 transition-colors"
            >
              {a.login.link}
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
