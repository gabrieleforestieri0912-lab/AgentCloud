"use client";

/**
 * Avviso per chi apre registrazione o accesso dal browser interno di un
 * social (Instagram, TikTok, Facebook…): lì Google blocca l'accesso con il
 * suo account ("Errore 403: disallowed_useragent"). Spiega come aprire la
 * pagina nel browser vero, oppure di usare l'email, che funziona ovunque.
 */
import { useState, useSyncExternalStore } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { sourceFromUserAgent, type SignupSourceId } from "@/lib/attribution";
import { useLanguage } from "./LanguageProvider";

const APP_NAMES: Partial<Record<SignupSourceId, string>> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  x: "X",
  reddit: "Reddit",
};

/** L'user agent non cambia durante la visita: niente a cui iscriversi. */
const subscribeNever = () => () => {};

const COPY = {
  it: {
    title: (app: string) => `Stai usando il browser di ${app}`,
    body: "Qui Google non permette di accedere con il tuo account. Apri questa pagina in Chrome o Safari, oppure registrati con la tua email qui sotto.",
    ios: "Tocca ··· in alto e scegli «Apri nel browser».",
    openChrome: "Apri in Chrome",
    copy: "Copia link",
    copied: "Link copiato",
  },
  en: {
    title: (app: string) => `You're using ${app}'s browser`,
    body: "Google doesn't allow signing in with your account here. Open this page in Chrome or Safari, or sign up with your email below.",
    ios: "Tap ··· at the top and choose “Open in browser”.",
    openChrome: "Open in Chrome",
    copy: "Copy link",
    copied: "Link copied",
  },
};

export default function InAppBrowserNotice() {
  const { locale } = useLanguage();
  const t = locale === "it" ? COPY.it : COPY.en;
  const [copied, setCopied] = useState(false);
  // Solo nel browser: sul server l'user agent non c'è e l'avviso non compare.
  const ua = useSyncExternalStore(subscribeNever, () => navigator.userAgent, () => null);
  const source = sourceFromUserAgent(ua);
  if (!ua || !source) return null;
  const app = APP_NAMES[source] ?? source;
  const os = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "ios" : "other";

  const here = typeof window !== "undefined" ? window.location : null;
  const chromeIntent = here
    ? `intent://${here.host}${here.pathname}${here.search}#Intent;scheme=https;package=com.android.chrome;end`
    : "#";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div role="status" className="mb-4 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3.5 text-sm">
      <p className="font-semibold text-[var(--ink)]">{t.title(app)}</p>
      <p className="mt-1 leading-6 text-[var(--ink-muted)]">{t.body}</p>
      {os === "ios" && <p className="mt-1 leading-6 text-[var(--ink-muted)]">{t.ios}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {os === "android" && (
          <a
            href={chromeIntent}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-600"
          >
            <ExternalLink size={13} aria-hidden="true" />
            {t.openChrome}
          </a>
        )}
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-brand-400"
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          {copied ? t.copied : t.copy}
        </button>
      </div>
    </div>
  );
}
