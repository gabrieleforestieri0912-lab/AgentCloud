"use client";

/**
 * "Come ci hai conosciuto?": una domanda, un tocco, nei primi giorni
 * dell'account (vedi lib/attribution.ts). Serve a sapere quale canale porta
 * le registrazioni. Si chiude con "Preferisco non dirlo" e non torna più.
 */
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { SIGNUP_SOURCES, type SignupSourceId } from "@/lib/attribution";
import { useLanguage } from "./LanguageProvider";

const LABELS: Record<"it" | "en", { title: string; skip: string; thanks: string; options: Record<SignupSourceId, string> }> = {
  it: {
    title: "Come ci hai conosciuto?",
    skip: "Preferisco non dirlo",
    thanks: "Grazie!",
    options: {
      youtube: "YouTube",
      tiktok: "TikTok",
      instagram: "Instagram",
      x: "X / Twitter",
      reddit: "Reddit",
      facebook: "Facebook",
      linkedin: "LinkedIn",
      google: "Ricerca Google",
      ai_assistant: "ChatGPT o altra AI",
      friend: "Passaparola",
      other: "Altro",
    },
  },
  en: {
    title: "How did you hear about us?",
    skip: "I'd rather not say",
    thanks: "Thanks!",
    options: {
      youtube: "YouTube",
      tiktok: "TikTok",
      instagram: "Instagram",
      x: "X / Twitter",
      reddit: "Reddit",
      facebook: "Facebook",
      linkedin: "LinkedIn",
      google: "Google search",
      ai_assistant: "ChatGPT or another AI",
      friend: "Word of mouth",
      other: "Other",
    },
  },
};

export default function SignupSourceQuestion() {
  const { locale } = useLanguage();
  const t = locale === "it" ? LABELS.it : LABELS.en;
  const [state, setState] = useState<"hidden" | "open" | "thanks">("hidden");

  // Il server conferma se chiedere: una registrazione da un'app social ha
  // già la sua provenienza e la domanda non serve.
  useEffect(() => {
    let alive = true;
    fetch("/api/account/attribution")
      .then((res) => (res.ok ? res.json() : { ask: false }))
      .then((data: { ask?: boolean }) => {
        if (alive && data.ask) setState("open");
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (state === "hidden") return null;

  function send(body: { source: SignupSourceId } | { skip: true }) {
    setState("source" in body ? "thanks" : "hidden");
    void fetch("/api/account/attribution", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {});
    if ("source" in body) setTimeout(() => setState("hidden"), 1500);
  }

  return (
    <div
      role="dialog"
      aria-label={t.title}
      className="fixed bottom-28 end-4 z-modal w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-line surface-raised p-4 shadow-2xl"
    >
      {state === "thanks" ? (
        <p className="text-sm font-semibold text-[var(--ink)]">{t.thanks}</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-bold text-[var(--ink)]">{t.title}</p>
            <button
              type="button"
              onClick={() => send({ skip: true })}
              aria-label={t.skip}
              className="touch-target -me-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
            >
              <X size={14} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {SIGNUP_SOURCES.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => send({ source: id })}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-brand-400 hover:bg-brand-500/10"
              >
                {t.options[id]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => send({ skip: true })}
            className="mt-3 text-xs font-semibold text-[var(--ink-faint)] hover:text-[var(--ink-quiet)]"
          >
            {t.skip}
          </button>
        </>
      )}
    </div>
  );
}
