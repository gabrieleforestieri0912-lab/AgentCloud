"use client";

/**
 * Interruttore "Controlla la casella ogni 5 minuti" del Support Agent.
 * Il lavoro vero è nel worker (src/lib/agents/background/inbox-watch.ts):
 * qui si legge e si cambia solo lo stato.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type State = { enabled: boolean; lastCheckedAt: string | null; gmailConnected?: boolean };

const COPY = {
  it: {
    title: "Controllo della casella ogni 5 minuti",
    hint: "Ogni 5 minuti il Support Agent guarda le nuove email nella scheda Principale di Gmail e prepara una risposta per quelle dei clienti. Ogni risposta ti aspetta in Approvazioni: parte solo quando la approvi. Le email già arrivate prima dell'attivazione non vengono toccate.",
    on: "Attivo",
    off: "Spento",
    turnOn: "Attiva",
    turnOff: "Disattiva",
    lastCheck: "Ultimo controllo: {when}",
    noGmail: "Collega Gmail per attivarlo.",
    connect: "Collega Gmail",
    error: "Non è stato possibile salvare. Riprova.",
  },
  en: {
    title: "Check the inbox every 5 minutes",
    hint: "Every 5 minutes the Support Agent looks at new emails in Gmail's Primary tab and prepares a reply for customer emails. Each reply waits for you in Approvals and is sent only when you approve it. Emails that arrived before you turned this on are left alone.",
    on: "On",
    off: "Off",
    turnOn: "Turn on",
    turnOff: "Turn off",
    lastCheck: "Last check: {when}",
    noGmail: "Connect Gmail to turn this on.",
    connect: "Connect Gmail",
    error: "Couldn't save. Try again.",
  },
  es: {
    title: "Revisar la bandeja cada 5 minutos",
    hint: "Cada 5 minutos el Support Agent mira los emails nuevos en la pestaña Principal de Gmail y prepara una respuesta para los de clientes. Cada respuesta te espera en Aprobaciones y solo se envía cuando la apruebas. Los emails anteriores a la activación no se tocan.",
    on: "Activo",
    off: "Apagado",
    turnOn: "Activar",
    turnOff: "Desactivar",
    lastCheck: "Última revisión: {when}",
    noGmail: "Conecta Gmail para activarlo.",
    connect: "Conectar Gmail",
    error: "No se pudo guardar. Inténtalo de nuevo.",
  },
  de: {
    title: "Posteingang alle 5 Minuten prüfen",
    hint: "Alle 5 Minuten sieht der Support Agent neue E-Mails im Gmail-Tab „Allgemein“ an und bereitet Antworten auf Kunden-E-Mails vor. Jede Antwort wartet unter Freigaben und wird erst gesendet, wenn du sie freigibst. E-Mails von vor der Aktivierung bleiben unberührt.",
    on: "Aktiv",
    off: "Aus",
    turnOn: "Aktivieren",
    turnOff: "Deaktivieren",
    lastCheck: "Letzte Prüfung: {when}",
    noGmail: "Verbinde Gmail, um es zu aktivieren.",
    connect: "Gmail verbinden",
    error: "Speichern fehlgeschlagen. Versuch es erneut.",
  },
  fr: {
    title: "Vérifier la boîte toutes les 5 minutes",
    hint: "Toutes les 5 minutes, le Support Agent regarde les nouveaux e-mails de l'onglet Principal de Gmail et prépare une réponse pour ceux des clients. Chaque réponse vous attend dans Approbations et n'est envoyée qu'après votre accord. Les e-mails arrivés avant l'activation ne sont pas traités.",
    on: "Activé",
    off: "Désactivé",
    turnOn: "Activer",
    turnOff: "Désactiver",
    lastCheck: "Dernière vérification : {when}",
    noGmail: "Connectez Gmail pour l'activer.",
    connect: "Connecter Gmail",
    error: "Enregistrement impossible. Réessayez.",
  },
} as const;

export default function SupportInboxWatchCard() {
  const { locale } = useLanguage();
  const copy = COPY[(locale as keyof typeof COPY) in COPY ? (locale as keyof typeof COPY) : "en"];
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/agents/support-inbox", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: State | null) => alive && d && setState(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function toggle() {
    if (!state) return;
    setBusy(true);
    setError(false);
    try {
      const res = await fetch("/api/agents/support-inbox", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !state.enabled }),
      });
      if (res.status === 409) setState({ ...state, gmailConnected: false });
      else if (!res.ok) setError(true);
      else setState({ ...state, ...((await res.json()) as State) });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (!state) return <div className="h-32 animate-pulse rounded-2xl surface-tint-hair" />;
  const when = state.lastCheckedAt ? new Date(state.lastCheckedAt).toLocaleString(locale) : null;

  return (
    <section className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-6" aria-labelledby="inbox-watch-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="inbox-watch-title" className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <Inbox size={16} className="text-brand-400" /> {copy.title}
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${state.enabled ? "bg-emerald-500/15 text-emerald-400" : "surface-tint-hair text-[var(--ink-muted)]"}`}
        >
          {state.enabled ? copy.on : copy.off}
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.hint}</p>
      {state.enabled && when && <p className="mt-2 text-xs text-[var(--ink-faint)]">{copy.lastCheck.replace("{when}", when)}</p>}
      {state.gmailConnected === false && !state.enabled ? (
        <p className="mt-4 text-sm text-amber-300">
          {copy.noGmail}{" "}
          <Link href="/dashboard/connections" className="font-semibold underline underline-offset-2">
            {copy.connect}
          </Link>
        </p>
      ) : (
        <button
          type="button"
          onClick={() => void toggle()}
          disabled={busy}
          className="mt-4 rounded-full border border-line px-4 py-1.5 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover disabled:opacity-50"
        >
          {state.enabled ? copy.turnOff : copy.turnOn}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-red-400">{copy.error}</p>}
    </section>
  );
}
