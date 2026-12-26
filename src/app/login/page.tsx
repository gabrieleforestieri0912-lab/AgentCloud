"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AuthShell, { authStyles } from "@/components/AuthShell";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "@/components/icons";
import BrandLogo from "@/components/BrandLogo";
import InAppBrowserNotice from "@/components/InAppBrowserNotice";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n/interpolate";
import { isSafeRedirectPath } from "@/lib/safe-redirect-path";
import {
  getLastAuthMethod,
  isAuthMethod,
  setLastAuthMethod,
  type AuthMethod,
} from "@/lib/auth-last-used";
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
 <p className={`${authStyles.error} mb-0`}>
 {dict.auth.errors.authCallbackFailed}
 </p>
 );
}

function CompleteAccountNotice() {
 const { dict } = useLanguage();
 const searchParams = useSearchParams();
 if (searchParams.get("reason") !== "complete_account") return null;
 return (
 <p className={authStyles.warning}>
 {dict.auth.login.completeAccount}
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
 <p className={authStyles.info}>
 <AlertCircle size={15} className="mt-0.5 shrink-0" />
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
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | null>(null);
  const [lastAuthMethod, setLastAuthMethodState] = useState<AuthMethod | null>(null);
  const [resetting, setResetting] = useState(false);
  const [authNextPath, setAuthNextPath] = useState<string | null>(null);

  const a = dict.auth;

  const [desktop, setDesktop] = useState<DesktopBridge | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDesktop(window.agentcloud ?? null);
    setAuthNextPath(getNextParam());
    setLastAuthMethodState(getLastAuthMethod());
  }, []);

 async function completeSignIn() {
 resetClientAttemptThrottle("login_attempt");
 const next = getNextParam();
 // Un link di pagamento porta fuori dal sito: serve una navigazione vera.
 if (next?.startsWith("/api/")) return window.location.assign(next);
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
 setError(t(a.login.throttled, { s: throttle.retryAfterSeconds ?? 0 }));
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

      setLastAuthMethod("email");
      setLastAuthMethodState("email");
      await completeSignIn();
 } catch {
 setError(a.errors.network);
 } finally {
 setLoading(false);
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

  async function handleOAuth(provider: "google") {
    if (oauthLoading !== null) return;
    setError("");
    setOauthLoading(provider);
    try {
      const supabase = createClient();
      const next = getNextParam();
      const oauthOptions = {
        scopes: "email profile",
        // Solo identità: niente refresh token Google (le integrazioni hanno
        // il loro consenso). `select_account` fa scegliere l'account senza
        // ripresentare la schermata dei permessi a ogni accesso.
        queryParams: { prompt: "select_account" },
      };

      if (desktop) {
        const redirectTo = `agentcloud://auth${next ? `?next=${encodeURIComponent(next)}` : ""}`;
        const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo,
            skipBrowserRedirect: true,
            ...oauthOptions,
          },
        });
        if (oauthError || !data?.url) {
          setError(a.errors.googleFailed);
          return;
        }
        await desktop.openExternal(data.url);
        return;
      }

      const callbackParams = new URLSearchParams({ provider });
      if (next) callbackParams.set("next", next);
      const redirectTo = `${window.location.origin}/auth/callback?${callbackParams.toString()}`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          ...oauthOptions,
        },
      });
      if (err) setError(a.errors.googleFailed);
    } catch {
      setError(a.errors.network);
    } finally {
      setOauthLoading(null);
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
        setOauthLoading("google");
        setError("");
        try {
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(authCode);
          if (exchangeError) {
            setError(a.errors.googleFailed);
            return;
          }
          const provider = data.user?.app_metadata?.provider;
          if (isAuthMethod(provider)) {
            setLastAuthMethod(provider);
            setLastAuthMethodState(provider);
          }
          await completeSignIn();
        } catch {
          setError(a.errors.network);
        } finally {
          setOauthLoading(null);
        }
        return;
      }

      setOauthLoading("google");
      setError("");
      try {
        const { data, error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) {
          setError(a.errors.googleFailed);
          return;
        }
        const provider = data.user?.app_metadata?.provider;
        if (isAuthMethod(provider)) {
          setLastAuthMethod(provider);
          setLastAuthMethodState(provider);
        }
        await completeSignIn();
      } catch {
        setError(a.errors.network);
      } finally {
        setOauthLoading(null);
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
 <AuthShell>
 <h1 className={authStyles.title}>{a.login.title}</h1>

 <Suspense fallback={null}>
 <div className="mb-4 space-y-2 empty:hidden">
 <ConnectIntentNotice />
 <CallbackErrorNotice />
 <CompleteAccountNotice />
 </div>
 </Suspense>

 <InAppBrowserNotice />

              {/* Social login: Google */}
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
                  <span>{a.login.google}</span>
                </button>
              </div>

 {/* Divisore */}
 <div className={authStyles.divider}>{a.login.orSeparator}</div>

 {/* Messaggi di errore o successo */}
 {error && (
 <div className={authStyles.error}>
 {error}
 </div>
 )}
 {resetSent && (
 <div className={authStyles.success}>
 {resetSent}
 </div>
 )}

 {/* Form Email & Password */}
 <form onSubmit={handleEmailLogin} className="space-y-4">
 {/* Campo honeypot invisibile */}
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
 htmlFor="email"
 className={authStyles.label}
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
 placeholder={a.login.emailPlaceholder}
 className={authStyles.input}
 />
 </div>

 <div>
 <div className="mb-2 flex items-center justify-between">
 <label
 htmlFor="password"
 className={authStyles.label.replace("mb-2 ", "")}
 >
 {a.login.password}
 </label>
 <button
 type="button"
 onClick={handleForgotPassword}
 disabled={resetting}
 className="inline-block py-1 text-sm font-medium text-[#4b5563] transition-colors hover:text-[#1d4ed8] disabled:opacity-50"
 >
 {resetting ? a.login.resetSending : a.login.forgot}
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
                    disabled={loading || !email || !password}
                    className={authStyles.submit}
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {a.login.submit}
                  </button>
                </div>

 </form>

 <p className={authStyles.prompt}>
 {a.login.prompt}{" "}
 <Link
 href={
 authNextPath
 ? `/signup?${new URLSearchParams({ next: authNextPath }).toString()}`
 : "/signup"
 }
 className={authStyles.promptLink}
 >
 {a.login.link}
 </Link>
 </p>

 {/* Nota legale con i link ai documenti */}
 <p className={authStyles.legal}>
 {a.login.legalPrefix}{" "}
 <Link
 href="/terms"
 className={authStyles.legalLink}
 >
 {a.login.legalTerms}
 </Link>{" "}
 {a.login.legalMid1}
{a.login.legalMid1.endsWith("'") ? "" : " "}
 <Link
 href="/privacy"
 className={authStyles.legalLink}
 >
 {a.login.legalPrivacy}
 </Link>{" "}
 {a.login.legalMid2}{" "}
 <Link
 href="/refunds"
 className={authStyles.legalLink}
 >
 {a.login.legalRefunds}
 </Link>
 {a.login.legalSuffix}
 </p>
 </AuthShell>
 );
}
