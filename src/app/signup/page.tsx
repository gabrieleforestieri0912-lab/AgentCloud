"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, Sparkles } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { isSafeRedirectPath } from "@/lib/safe-redirect-path";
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
  return next && isSafeRedirectPath(next) ? next : "/dashboard";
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
  const [oauthLoading, setOauthLoading] = useState<"google" | "apple" | null>(null);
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
          data: { full_name: nameCheck.name || undefined },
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
        try {
          await fetch("/api/waitlist/complete-referral", { method: "POST" });
        } catch {
          // non-blocking
        }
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

  async function handleOAuth(provider: "google" | "apple") {
    if (oauthLoading !== null) return;
    const providerError =
      provider === "apple" ? a.errors.appleFailed : a.errors.googleFailed;
    setError("");
    setOauthLoading(provider);
    try {
      const supabase = createClient();
      const next = getNextPath();
      const callbackParams = new URLSearchParams({ next, provider });
      const oauthOptions =
        provider === "google"
          ? {
              scopes: "email profile",
              queryParams: { access_type: "offline", prompt: "consent" },
            }
          : {};
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?${callbackParams.toString()}`,
          ...oauthOptions,
        },
      });
      if (error) setError(providerError);
    } catch {
      setError(a.errors.network);
    } finally {
      setOauthLoading(null);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col surface-base lg:flex-row">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute inset-0 dark-gradient-main" />
        <div className="absolute inset-0 opacity-[0.35] page-aurora" />
      </div>

      <aside className="relative hidden overflow-hidden border-e border-line lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="absolute inset-0 dark-gradient-cta" aria-hidden />
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(65% 55% at 20% 15%, rgba(46, 155, 247, 0.16), transparent 62%), radial-gradient(55% 45% at 88% 88%, rgba(46, 155, 247, 0.09), transparent 68%)",
          }}
        />

        <Link href="/" className="relative group flex w-fit items-center gap-2.5">
          <div className="relative h-10 w-10 shrink-0">
            <Image
              src="/agentcloud-transparent.png"
              alt="AgentCloud"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-[var(--ink)] transition-colors group-hover:text-brand-300">
            AgentCloud
          </span>
        </Link>

        <div className="relative max-w-xl">
          <p className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--ink)] sm:text-4xl xl:text-5xl">
            {dict.hero.titleA}{" "}
            <span className="o3d-badge inline-block rounded-[22px] rounded-bl-sm px-3.5 py-2 pb-2.5 align-middle text-fixed-white">
              {dict.hero.titleB}
            </span>
          </p>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--ink-muted)]">
            {dict.hero.subtitle}
          </p>
        </div>

        <p className="relative flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
          <Sparkles size={14} className="shrink-0 text-brand-500" aria-hidden />
          {dict.hero.freeTrialNote}
        </p>
      </aside>

      <section className="relative z-content flex flex-1 flex-col px-6 py-6 sm:px-10 lg:px-12 xl:px-16">
        <div className="flex items-center gap-3">
          <Link href="/" className="group flex items-center gap-2.5 lg:hidden">
            <div className="relative h-9 w-9 shrink-0">
              <Image
                src="/agentcloud-transparent.png"
                alt="AgentCloud"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--ink)] transition-colors group-hover:text-brand-300">
              AgentCloud
            </span>
          </Link>
          <Link
            href="/"
            className="ms-auto inline-block min-h-6 py-0.5 text-xs font-semibold text-[var(--ink-quiet)] transition-colors hover:text-[var(--ink)]"
          >
            <span>Home</span>
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="w-full max-w-md">
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              {a.signup.title}
            </h1>
            <p className="mb-6 text-xs text-[var(--ink-muted)] sm:text-sm">
              Inizia in 5 minuti: crea il tuo account gratuito.
            </p>

            <div className="space-y-3">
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
                  <span>{a.signup.google}</span>
                </button>
              </div>

              <div className="relative">
                {lastAuthMethod === "apple" && (
                  <span className="pointer-events-none absolute -top-2.5 end-3 z-10 rounded-full border border-brand-500/40 bg-secondary-950 px-2 py-0.5 text-[10px] font-semibold leading-none text-brand-300 shadow-sm">
                    {a.login.lastUsed}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleOAuth("apple")}
                  disabled={oauthLoading !== null}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-line surface-sunken hover:surface-hover-chip text-[var(--ink)] py-3 px-4 font-semibold text-sm shadow-md transition-colors active:scale-[0.98] disabled:opacity-50"
                >
                  {oauthLoading === "apple" ? (
                    <Loader2 size={16} className="animate-spin text-[var(--ink-muted)]" />
                  ) : (
                    <BrandLogo slug="apple" size={17} />
                  )}
                  <span>{a.signup.apple}</span>
                </button>
              </div>
            </div>

            <div className="relative my-6 flex items-center justify-center">
              <div className="w-full border-t border-line" />
              <span className="absolute bg-secondary-950 px-3 text-xs font-semibold text-[var(--ink-muted)] rounded-full border border-line">
                oppure
              </span>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300 font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-medium">
                {success}
              </div>
            )}

            <form onSubmit={handleEmailSignup} className="space-y-4">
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
                  htmlFor="name"
                  className="block text-xs font-semibold text-[var(--ink-quiet)] mb-1.5 "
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
                  className="w-full rounded-xl border border-line surface-sunken-80 px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[var(--ink-quiet)] mb-1.5 "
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
                  className="w-full rounded-xl border border-line surface-sunken-80 px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[var(--ink-quiet)] mb-1.5 "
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
                  className="w-full rounded-xl border border-line surface-sunken-80 px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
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
                  disabled={loading || !name || !email || !password}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                  {a.signup.submit}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
              {a.signup.prompt}{" "}
              <Link
                href={`/login?${new URLSearchParams({ next: nextPath }).toString()}`}
                className="inline-block min-h-6 py-0.5 font-bold text-brand-400 transition-colors hover:text-brand-300"
              >
                {a.signup.link}
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}