"use client";

import { useState } from "react";
import { AppWindow, Check, Loader2 } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";
import { installLink } from "@/lib/artifact-apps";
import { saveApp } from "@/lib/artifact-apps-client";
import type { ChatFileRecord } from "@/lib/chat-files";
import { artifactAppsCopy } from "@/lib/i18n/artifact-apps";

/**
 * "Installa come App": salva l'artefatto e passa la mano al client desktop,
 * dal ponte se la pagina è già lì dentro, altrimenti con `agentcloud://`.
 * I permessi li chiede il client, non questa pagina.
 */
type State = "idle" | "busy" | "installed" | "opened" | "outdated" | { error: string };

export default function InstallAppButton({ sourceKey, record }: { sourceKey: string; record: ChatFileRecord }) {
  const { locale } = useLanguage();
  const copy = artifactAppsCopy(locale);
  const [state, setState] = useState<State>("idle");

  const install = async () => {
    const desktop = window.agentcloud;
    if (desktop && !desktop.apps) return setState("outdated");
    setState("busy");
    try {
      const id = await saveApp(sourceKey, record);
      if (desktop?.apps) {
        const result = await desktop.apps.install(id);
        // Annullata o fallita: il client ha già mostrato il motivo.
        setState(result.ok ? "installed" : "idle");
      } else {
        window.location.href = installLink(id);
        setState("opened");
      }
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setState({ error: copy.errors[code] ?? copy.errors.generic });
    }
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 max-sm:hidden">
      <button
        type="button"
        onClick={() => void install()}
        disabled={state === "busy"}
        className="inline-flex items-center gap-1.5 rounded-full border border-line surface-tint px-3 py-1.5 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 disabled:opacity-60"
      >
        {state === "busy" ? (
          <Loader2 size={13} aria-hidden className="animate-spin" />
        ) : state === "installed" ? (
          <Check size={13} aria-hidden className="text-emerald-400" />
        ) : (
          <AppWindow size={13} aria-hidden />
        )}
        {state === "busy" ? copy.installing : state === "installed" ? copy.installed : copy.install}
      </button>
      <span role="status" className="text-[11px] text-[var(--ink-faint)]">
        {typeof state === "object" && <span className="text-red-400">{state.error}</span>}
        {state === "opened" && `${copy.opening} `}
        {(state === "opened" || state === "outdated") && (
          <a href="/desktop" target="_blank" rel="noopener" className="font-semibold underline underline-offset-2">
            {state === "opened" ? copy.noDesktop : copy.updateDesktop}
          </a>
        )}
      </span>
    </div>
  );
}
