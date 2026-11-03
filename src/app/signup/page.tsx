"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Home, Loader2, UserPlus } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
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

      if (data.session) {
        try {
          await fetch("/api/waitlist/complete-referral", { method: "POST" });
        } catch {
          // non-blocking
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
          {a.signup.title}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mb-6">
          Inizia in 5 minuti: crea il tuo account gratuito.
        </p>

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
        {success && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-medium">
            {success}
          </div>
        )}

        {/* Form Registrazione */}
        <form onSubmit={handleEmailSignup} className="space-y-4">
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
              htmlFor="name"
              className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider"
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
              className="w-full rounded-xl border border-white/10 bg-neutral-800/80 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider"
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
              className="w-full rounded-xl border border-white/10 bg-neutral-800/80 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider"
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
              className="w-full rounded-xl border border-white/10 bg-neutral-800/80 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !name || !email || !password}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-all hover:bg-brand-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
            {a.signup.submit}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-400">
          {a.signup.prompt}{" "}
          <Link
            href="/login"
            className="font-bold text-brand-400 transition-colors hover:text-brand-300"
          >
            {a.signup.link}
          </Link>
        </p>
      </div>
    </main>
  );
}
