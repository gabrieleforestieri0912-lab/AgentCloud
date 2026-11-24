"use client";

import { useEffect, useState } from "react";
import { Loader2, Link2, Unlink, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { listProviders } from "@/lib/connectors/providers";

type Conn = {
  provider: string;
  status: "active" | "needs_reauth" | "revoked";
  scopes: string[];
  connected: boolean;
  enabledForChat: boolean;
};

export default function ConnectorsClient() {
  const [conns, setConns] = useState<Conn[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/connectors");
      if (res.ok) {
        const json = await res.json();
        setConns(json.connections ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Init in microtask: niente setState sincrono dentro l'effetto.
    queueMicrotask(() => {
      void load();
    });
  }, []);

  async function connect(provider: string) {
    setBusy(provider);
    window.location.assign(`/api/connectors/${provider}/start`);
  }

  async function disconnect(provider: string) {
    setBusy(provider);
    await fetch(`/api/connectors/${provider}/disconnect`, { method: "POST" });
    await load();
    setBusy(null);
  }

  const providers = listProviders();

  return (
    <main className="min-h-dvh surface-base px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-[var(--ink)]">Connettori</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Collega un servizio una sola volta: resterai connesso finché il provider non invalida la connessione.
        </p>

        {loading ? (
          <div className="mt-8 flex items-center gap-2 text-[var(--ink-muted)]">
            <Loader2 size={16} className="animate-spin" /> Caricamento…
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {providers.map((p) => {
              const c = conns.find((x) => x.provider === p.id);
              const connected = !!c?.connected;
              const needsReauth = c?.status === "needs_reauth";
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-line-hair surface-raised p-4"
                >
                  <div className="flex items-center gap-3">
                    <Link2 size={18} className="text-brand-400" />
                    <div>
                      <p className="text-sm font-bold text-[var(--ink)]">{p.name}</p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {connected
                          ? needsReauth
                            ? "Da ricollegare"
                            : `Collegato · ${c?.scopes.length ?? 0} permessi`
                          : "Non collegato"}
                      </p>
                      {connected && c?.scopes && c.scopes.length > 0 && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-[10px] text-[var(--ink-faint)]">
                            Vedi permessi
                          </summary>
                          <ul className="mt-1 list-disc pl-4 text-[10px] text-[var(--ink-muted)]">
                            {c.scopes.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {connected && !needsReauth && (
                      <button
                        type="button"
                        onClick={async () => {
                          const cur = c?.enabledForChat ?? true;
                          await fetch(`/api/connectors/${p.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ enabled: !cur }),
                          });
                          await load();
                        }}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${c?.enabledForChat ? "bg-emerald-500" : "bg-neutral-600"}`}
                        aria-label="Attiva/disattiva per questa chat"
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${c?.enabledForChat ? "translate-x-4" : "translate-x-0.5"}`}
                        />
                      </button>
                    )}
                    {connected && needsReauth && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                        <AlertTriangle size={12} /> Ricollega
                      </span>
                    )}
                    {connected && !needsReauth && (
                      <CheckCircle2 size={16} className="text-emerald-400" />
                    )}
                    {connected ? (
                      <button
                        type="button"
                        disabled={busy === p.id}
                        onClick={() => (needsReauth ? connect(p.id) : disconnect(p.id))}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line-soft px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-50"
                      >
                        {busy === p.id ? <Loader2 size={12} className="animate-spin" /> : needsReauth ? <RefreshCw size={12} /> : <Unlink size={12} />}
                        {needsReauth ? "Ricollega" : "Disconnetti"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy === p.id}
                        onClick={() => connect(p.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-brand-400 disabled:opacity-50"
                      >
                        {busy === p.id ? <Loader2 size={12} className="animate-spin" /> : <Link2 size={12} />}
                        Collega
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
