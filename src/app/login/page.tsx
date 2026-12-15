"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, AlertCircle } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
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
 <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300 font-medium">
 {dict.auth.errors.authCallbackFailed}
 </p>
 );
}

function CompleteAccountNotice() {
 const { dict } = useLanguage();
 const searchParams = useSearchParams();
 if (searchParams.get("reason") !== "complete_account") return null;
 return (
 <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 font-medium">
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
        queryParams: { access_type: "offline", prompt: "consent" },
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
 <h1 className="mb-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
 {a.login.title}
 </h1>
 <p className="mb-6 text-xs text-[var(--ink-muted)] sm:text-sm">
 {a.login.subtitle}
 </p>

 <Suspense fallback={null}>
 <div className="space-y-2 mb-4">
 <ConnectIntentNotice />
 <CallbackErrorNotice />
 <CompleteAccountNotice />
 </div>
 </Suspense>

              {/* Social login: Google */}
              <div className="relative">
                {lastAuthMethod === "google" && (
                  <span className="pointer-events-none absolute -top-2.5 end-3 z-10 rounded-full border border-brand-500/40 bg-secondary-950 px-2 py-0.5 text-[10px] font-semibold leading-none text-brand-300 shadow-sm">
                    {a.login.lastUsed}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={oauthLoading !== null}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-line surface-sunken hover:surface-hover-chip text-[var(--ink)] py-3 px-4 font-semibold text-sm shadow-md transition-colors active:scale-[0.98] disabled:opacity-50"
                >
                  {oauthLoading === "google" ? (
                    <Loader2 size={16} className="animate-spin text-[var(--ink-muted)]" />
                  ) : (
                    <BrandLogo slug="google" size={17} />
                  )}
                  <span>{a.login.google}</span>
                </button>
              </div>

 {/* Divisore */}
 <div className="relative my-6 flex items-center justify-center">
 <div className="w-full border-t border-line" />
 <span className="absolute bg-secondary-950 px-3 text-xs font-semibold text-[var(--ink-muted)] rounded-full border border-line">
 {a.login.orSeparator}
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

 {/* Form Email & Password */}
 <form onSubmit={handleEmailLogin} className="space-y-4">
 {/* Campo honeypot invisibile */}
 <div
 aria-hidden="true"
 style={{
 opacity: 0,
 position: "absolute",
 top: 0,
 insetInlineStart: 0,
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
 className="block text-xs font-semibold text-[var(--ink-quiet)] mb-1.5 "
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
 className="o3d-field w-full rounded-xl border border-line px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-400 outline-none transition-colors"
 />
 </div>

 <div>
 <div className="flex items-center justify-between mb-1.5">
 <label
 htmlFor="password"
 className="block text-xs font-semibold text-[var(--ink-quiet)] "
 >
 {a.login.password}
 </label>
 <button
 type="button"
 onClick={handleForgotPassword}
 disabled={resetting}
 className="inline-block py-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-brand-300 transition-colors disabled:opacity-50"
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
 className="o3d-field w-full rounded-xl border border-line px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-400 outline-none transition-colors"
 />
 </div>

                <div className="relative">
                  {lastAuthMethod === "email" && (
                    <span className="pointer-events-none absolute -top-2.5 end-3 z-10 rounded-full border border-brand-400/50 bg-secondary-950 px-2 py-0.5 text-[10px] font-semibold leading-none text-brand-300 shadow-sm">
                      {a.login.lastUsed}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={loading || !email || !password}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                    {a.login.submit}
                  </button>
                </div>

 </form>

 <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
 {a.login.prompt}{" "}
 <Link
 href={
 authNextPath
 ? `/signup?${new URLSearchParams({ next: authNextPath }).toString()}`
 : "/signup"
 }
 className="inline-block min-h-6 font-bold text-brand-400 transition-colors hover:text-brand-300"
 >
 {a.login.link}
 </Link>
 </p>

 {/* Nota legale con i link ai documenti */}
 <p className="mt-8 text-center text-[11px] leading-relaxed text-[var(--ink-muted)] sm:text-xs">
 {a.login.legalPrefix}{" "}
 <Link
 href="/terms"
 className="inline-block min-h-6 py-0.5 font-semibold text-[var(--ink-quiet)] underline decoration-neutral-500 underline-offset-2 transition-colors hover:text-brand-300 hover:decoration-brand-400"
 >
 {a.login.legalTerms}
 </Link>{" "}
 {a.login.legalMid1}{" "}
 <Link
 href="/privacy"
 className="inline-block min-h-6 py-0.5 font-semibold text-[var(--ink-quiet)] underline decoration-neutral-500 underline-offset-2 transition-colors hover:text-brand-300 hover:decoration-brand-400"
 >
 {a.login.legalPrivacy}
 </Link>{" "}
 {a.login.legalMid2}{" "}
 <Link
 href="/refunds"
 className="inline-block min-h-6 py-0.5 font-semibold text-[var(--ink-quiet)] underline decoration-neutral-500 underline-offset-2 transition-colors hover:text-brand-300 hover:decoration-brand-400"
 >
 {a.login.legalRefunds}
 </Link>
 {a.login.legalSuffix}
 </p>
 </AuthShell>
 );
}
