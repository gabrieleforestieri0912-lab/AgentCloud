"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Home, Loader2, Mail, AlertCircle } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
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
    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300 font-medium">
      {dict.auth.errors.authCallbackFailed}
    </p>
  );
}

function CompleteAccountNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("reason") !== "complete_account") return null;
  return (
    <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 font-medium">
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
    <p className="flex items-start gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-brand-200 font-medium">
      <AlertCircle size={15} className="mt-0.5 shrink-0 text-brand-400" />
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

    if (honeypotValue) {
      setError(a.errors.network);
      return;
    }

    const throttle = checkClientThrottle("login_attempt");
    if (!throttle.allowed) {
      setError(`Troppi tentativi. Riprova tra ${throttle.retryAfterSeconds} secondi.`);
      return;
    }

    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.invalidCredentials);
      return;
    }

    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      setError(a.errors.invalidCredentials);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithPassword({
        email: emailCheck.email,
        password,
      });

      if (err) {
        recordFailedClientAttempt("login_attempt");
        setError(a.errors.invalidCredentials);
        return;
      }

      await completeSignIn();
    } catch {
      setError(a.errors.network);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendEmailCode() {
    if (otpLoading) return;
    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.invalidCredentials);
      return;
    }

    const throttle = checkClientThrottle("login_attempt");
    if (!throttle.allowed) {
      setError(`Troppi tentativi. Riprova tra ${throttle.retryAfterSeconds} secondi.`);
      return;
    }

    setError("");
    setResetSent("");
    setOtpLoading(true);

    try {
      const supabase = createClient();
      const next = getNextParam();
      const emailRedirectTo = `${window.location.origin}/auth/callback${
        next ? `?next=${encodeURIComponent(next)}` : ""
      }`;
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: emailCheck.email,
        options: { shouldCreateUser: false, emailRedirectTo },
      });

      if (otpError) {
        recordFailedClientAttempt("login_attempt");
        setError(a.errors.invalidCredentials);
        return;
      }

      setOtpSent("Codice di accesso inviato alla tua email. Inseriscilo qui sotto.");
      setShowCode(true);
    } catch {
      setError(a.errors.network);
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleVerifyEmailCode() {
    if (verifying || !code) return;
    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.invalidCredentials);
      return;
    }
    setError("");
    setVerifying(true);

    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: emailCheck.email,
        token: code.trim(),
        type: "email",
      });

      if (verifyError) {
        recordFailedClientAttempt("login_attempt");
        setError("Codice non valido o scaduto. Riprova.");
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
      const redirectTo = `${window.location.origin}/reset-password`;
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
    <main className="relative flex min-h-dvh flex-col items-center justify-center p-4 sm:p-6 bg-neutral-950 overflow-hidden">
      {/* Sfondo scuro coerente con lo stile AgentCloud */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute inset-0 dark-gradient-main" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, rgba(3,139,254,.18), transparent 32%), radial-gradient(circle at 85% 12%, rgba(234,67,53,.14), transparent 28%), radial-gradient(circle at 50% 85%, rgba(168,85,247,.12), transparent 36%)",
          }}
        />
      </div>

      {/* Header superiore con logo e link alla home */}
      <div className="relative z-10 mb-6 flex w-full max-w-md items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-white/10 bg-neutral-900/90 p-1.5 shadow-lg shadow-black/40 transition-transform group-hover:scale-105">
            <Image
              src="/agentcloud-transparent.png"
              alt="AgentCloud"
              fill
              className="object-contain p-0.5"
              priority
            />
          </div>
          <span className="text-lg font-bold tracking-tight text-white group-hover:text-brand-300 transition-colors">
            AgentCloud
          </span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-all shadow-sm"
        >
          <Home size={13} />
          <span>Home</span>
        </Link>
      </div>

      {/* Card centrale in stile dark glassmorphic AgentCloud */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-neutral-900/70 p-7 shadow-2xl backdrop-blur-2xl sm:p-9">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          {a.login.title}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mb-6">
          Accedi alla tua area riservata per gestire agenti e automazioni.
        </p>

        <Suspense fallback={null}>
          <div className="space-y-2 mb-4">
            <ConnectIntentNotice />
            <CallbackErrorNotice />
            <CompleteAccountNotice />
          </div>
        </Suspense>

        {/* Social login: solo Google */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-neutral-800 hover:bg-neutral-750 text-white py-3 px-4 font-semibold text-sm shadow-md transition-all active:scale-[0.99] disabled:opacity-50"
        >
          {googleLoading ? (
            <Loader2 size={16} className="animate-spin text-neutral-400" />
          ) : (
            <BrandLogo slug="google" size={17} />
          )}
          <span>Continua con Google</span>
        </button>

        {/* Divisore */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="w-full border-t border-white/10" />
          <span className="absolute bg-[#121620] px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400 rounded-full border border-white/10">
            oppure
          </span>
        </div>

        {/* Messaggi di errore o successo */}
        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300 font-medium">
            {error}
          </div>
        )}
        {resetSent && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-medium">
            {resetSent}
          </div>
        )}
        {otpSent && (
          <div className="mb-4 rounded-xl border border-brand-500/30 bg-brand-500/10 p-3 text-xs text-brand-200 font-medium">
            {otpSent}
          </div>
        )}

        {/* Form Email & Password */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          {/* Campo honeypot invisibile */}
          <div
            aria-hidden="true"
            style={{
              opacity: 0,
              position: "absolute",
              top: 0,
              left: 0,
              height: 0,
              width: 0,
              zIndex: -1,
            }}
          >
            <label htmlFor={HONEYPOT_FIELD_NAME}>Leave empty</label>
            <input
              type="text"
              id={HONEYPOT_FIELD_NAME}
              name={HONEYPOT_FIELD_NAME}
              tabIndex={-1}
              autoComplete="off"
              value={honeypotValue}
              onChange={(e) => setHoneypotValue(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider"
            >
              {a.login.email}
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@azienda.it"
              className="w-full rounded-xl border border-white/10 bg-neutral-800/80 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider"
              >
                {a.login.password}
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetting}
                className="text-xs font-semibold text-neutral-400 hover:text-brand-300 transition-colors disabled:opacity-50"
              >
                {resetting ? "Invio in corso..." : a.login.forgot}
              </button>
            </div>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-neutral-800/80 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-all hover:bg-brand-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
            {a.login.submit}
          </button>

          <button
            type="button"
            onClick={handleSendEmailCode}
            disabled={otpLoading || !email}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-5 py-2.5 text-xs font-bold text-brand-300 transition-all hover:bg-brand-500/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {otpLoading ? <Loader2 size={15} className="animate-spin" /> : <Mail size={15} />}
            Ricevi codice di accesso via email
          </button>

          {showCode && (
            <div className="space-y-3 rounded-xl border border-brand-500/30 bg-brand-500/10 p-3.5">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                  Codice a 6 cifre ricevuto
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleVerifyEmailCode();
                    }
                  }}
                  placeholder="123456"
                  className="w-full rounded-xl border border-white/10 bg-neutral-800 px-4 py-2.5 text-center text-lg tracking-[0.4em] text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50"
                />
              </label>
              <button
                type="button"
                onClick={() => void handleVerifyEmailCode()}
                disabled={verifying || code.length !== 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/20 transition-all hover:bg-brand-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying ? <Loader2 size={15} className="animate-spin" /> : <Mail size={15} />}
                Verifica codice
              </button>
            </div>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-neutral-400">
          {a.login.prompt}{" "}
          <Link
            href="/signup"
            className="font-bold text-brand-400 transition-colors hover:text-brand-300"
          >
            {a.login.link}
          </Link>
        </p>
      </div>
    </main>
  );
}
