"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthShell, { authStyles } from "@/components/AuthShell";
import { useRouter } from "next/navigation";
import { Loader2 } from "@/components/icons";
import BrandLogo from "@/components/BrandLogo";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { isSafeRedirectPath } from "@/lib/safe-redirect-path";
import { EVENTS, track } from "@/lib/analytics";
import { sourceFromUserAgent } from "@/lib/attribution";
import InAppBrowserNotice from "@/components/InAppBrowserNotice";
import {
  getLastAuthMethod,
  setLastAuthMethod,
  type AuthMethod,
} from "@/lib/auth-last-used";
import {
  validateAndSanitizeEmail,
  validatePassword,
  validateFullName,
  checkClientThrottle,
  recordFailedClientAttempt,
  resetClientAttemptThrottle,
  HONEYPOT_FIELD_NAME,
} from "@/lib/forms-security";

function readReferralCode(): string | null {
  const raw = new URLSearchParams(window.location.search).get("ref");
  return raw && /^[a-z0-9]{1,16}$/i.test(raw) ? raw.toLowerCase() : null;
}

function getNextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  // Chi si registra entra in chat: il primo risultato prima del setup.
  return next && isSafeRedirectPath(next) ? next : "/chat";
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
  const [oauthLoading, setOauthLoading] = useState<"google" | null>(null);
  const [lastAuthMethod, setLastAuthMethodState] = useState<AuthMethod | null>(null);
  const [nextPath, setNextPath] = useState("/dashboard");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNextPath(getNextPath());
    setLastAuthMethodState(getLastAuthMethod());
    const clean = readReferralCode();
    if (clean) {
      document.cookie = `ac_ref=${encodeURIComponent(clean)}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    }
  }, []);

  const a = dict.auth;

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (honeypotValue.trim().length > 0) {
      setError("Richiesta non valida.");
      return;
    }

    const throttle = checkClientThrottle("signup_attempt");
    if (!throttle.allowed) {
      setError(`Troppi tentativi consecutivi. Attendi ${throttle.retryAfterSeconds} secondi.`);
      return;
    }

    const nameCheck = validateFullName(name);
    if (!nameCheck.valid) {
      setError(nameCheck.error || a.errors.signupFailed);
      return;
    }

    const emailCheck = validateAndSanitizeEmail(email);
    if (!emailCheck.valid || !emailCheck.email) {
      setError(emailCheck.error || a.errors.signupFailed);
      return;
    }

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
      const next = getNextPath();
      const { data, error } = await supabase.auth.signUp({
        email: emailCheck.email,
        password,
        options: {
          data: {
            full_name: nameCheck.name || undefined,
            // Registrazione dal browser interno di un social: indizio di
            // provenienza, promosso sull'account dal server (lib/attribution.ts).
            signup_in_app: sourceFromUserAgent(navigator.userAgent) ?? undefined,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?${new URLSearchParams({ next })}`,
        },
      });
      if (error) {
        recordFailedClientAttempt("signup_attempt", 5, 60);
        setError(a.errors.signupFailed);
        return;
      }
      resetClientAttemptThrottle("signup_attempt");
      setLastAuthMethod("email");
      setLastAuthMethodState("email");

      if (data.session) {
        track(EVENTS.signup);
        // Un link di pagamento porta fuori dal sito: serve una navigazione vera.
        if (next.startsWith("/api/")) return window.location.assign(next);
        router.push(next);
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

  async function handleOAuth(provider: "google") {
    if (oauthLoading !== null) return;
    setError("");
    setOauthLoading(provider);
    try {
      const supabase = createClient();
      const next = getNextPath();
      const callbackParams = new URLSearchParams({ next, provider });
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?${callbackParams.toString()}`,
          scopes: "email profile",
          // Solo identità: niente refresh token Google (le integrazioni hanno
          // il loro consenso). `select_account` fa scegliere l'account senza
          // ripresentare la schermata dei permessi a ogni accesso.
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) setError(a.errors.googleFailed);
    } catch {
      setError(a.errors.network);
    } finally {
      setOauthLoading(null);
    }
  }

  return (
    <AuthShell>
            <h1 className={authStyles.title}>{a.signup.title}</h1>

            <InAppBrowserNotice />

            <div className="relative">
              {lastAuthMethod === "google" && (
                <span className={authStyles.lastUsed}>
                  {a.login.lastUsed}
                </span>
              )}
              <button
                type="button"
                onClick={() => handleOAuth("google")}
                disabled={oauthLoading !== null}
                className={authStyles.google}
              >
                {oauthLoading === "google" ? (
                  <Loader2 size={16} className="animate-spin text-white/70" />
                ) : (
                  <BrandLogo slug="google" size={17} />
                )}
                <span>{a.signup.google}</span>
              </button>
            </div>

            <div className={authStyles.divider}>{a.login.orSeparator}</div>

            {error && (
              <div className={authStyles.error}>
                {error}
              </div>
            )}
            {success && (
              <div className={authStyles.success}>
                {success}
              </div>
            )}

            <form onSubmit={handleEmailSignup} className="space-y-4">
              <div
                aria-hidden="true"
                // Anti-spam: invisibile a persone e screen reader, i bot lo compilano.
                style={{ display: "none" }}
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
                  htmlFor="name"
                  className={authStyles.label}
                >
                  Nome completo
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Gabriele Forestieri"
                  className={authStyles.input}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className={authStyles.label}
                >
                  {a.signup.email}
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@azienda.it"
                  className={authStyles.input}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className={authStyles.label}
                >
                  {a.signup.password}
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimo 8 caratteri"
                  className={authStyles.input}
                />
              </div>

              <div className="relative">
                {lastAuthMethod === "email" && (
                  <span className={authStyles.lastUsed}>
                    {a.login.lastUsed}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={loading || !name || !email || !password}
                  className={authStyles.submit}
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {a.signup.submit}
                </button>
              </div>
            </form>

            <p className={authStyles.prompt}>
              {a.signup.prompt}{" "}
              <Link
                href={`/login?${new URLSearchParams({ next: nextPath }).toString()}`}
                className={authStyles.promptLink}
              >
                {a.signup.link}
              </Link>
            </p>

            <p className={authStyles.legal}>
              {a.login.legalPrefix}{" "}
              <Link href="/terms" className={authStyles.legalLink}>{a.login.legalTerms}</Link>{" "}
              {a.login.legalMid1}
{a.login.legalMid1.endsWith("'") ? "" : " "}
              <Link href="/privacy" className={authStyles.legalLink}>{a.login.legalPrivacy}</Link>{" "}
              {a.login.legalMid2}{" "}
              <Link href="/refunds" className={authStyles.legalLink}>{a.login.legalRefunds}</Link>
              {a.login.legalSuffix}
            </p>
    </AuthShell>
  );
}