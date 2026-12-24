"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ConnectionsCopy } from "@/lib/i18n/connections";

const INPUT =
  "mt-1.5 w-full rounded-lg border border-line surface-base px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-emerald-500/60";
const LABEL = "block text-xs font-bold text-[var(--ink-quiet)]";

/** Collega la VPS del cliente via SSH: le credenziali vanno al server e non tornano indietro. */
export default function VpsPanel({
  copy,
  server,
  fingerprint,
}: {
  copy: ConnectionsCopy["vps"];
  /** `utente@indirizzo` della VPS collegata. */
  server: string | null;
  fingerprint: string | null;
}) {
  const router = useRouter();
  const [auth, setAuth] = useState<"password" | "key">("password");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(init: RequestInit) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/vps", init);
      if (res.ok) return router.refresh();
      const { error: code } = (await res.json().catch(() => ({}))) as { error?: string };
      const messages: Record<string, string> = {
        invalid: copy.errorInvalid,
        key: copy.errorKey,
        unreachable: copy.errorUnreachable,
        auth: copy.errorAuth,
        rate: copy.errorRate,
      };
      setError(messages[code ?? ""] ?? copy.errorGeneric);
    } catch {
      setError(copy.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    void send({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) });
  }

  const alert = error && (
    <p role="alert" className="mt-3 text-sm text-red-300">
      {error}
    </p>
  );

  if (server) {
    return (
      <div className="max-w-2xl rounded-2xl border border-line surface-raised p-5">
        <p className="break-all text-sm font-bold text-[var(--ink)]">{copy.connectedTo.replace("{server}", server)}</p>
        {fingerprint && (
          <p className="mt-1 break-all text-xs text-[var(--ink-faint)]">
            {copy.fingerprint}: <code dir="ltr">{fingerprint}</code>
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => void send({ method: "DELETE" })}
          className="o3d-button o3d-button--white o3d-button--sm mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-bold disabled:opacity-40"
        >
          {copy.disconnect}
        </button>
        {alert}
      </div>
    );
  }

  return (
    <form onSubmit={connect} autoComplete="off" className="max-w-2xl rounded-2xl border border-line surface-raised p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <label className={LABEL}>
          {copy.host}
          <input name="host" required dir="ltr" autoCapitalize="none" spellCheck={false} className={INPUT} />
        </label>
        <label className={LABEL}>
          {copy.port}
          <input name="port" type="number" min={1} max={65535} defaultValue={22} required dir="ltr" className={INPUT} />
        </label>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={LABEL}>
          {copy.username}
          <input name="username" defaultValue="root" required dir="ltr" autoCapitalize="none" spellCheck={false} className={INPUT} />
        </label>
        <label className={LABEL}>
          {copy.authMethod}
          <select name="auth" value={auth} onChange={(e) => setAuth(e.target.value as "password" | "key")} className={INPUT}>
            <option value="password">{copy.password}</option>
            <option value="key">{copy.privateKey}</option>
          </select>
        </label>
      </div>
      <label className={`${LABEL} mt-4`}>
        {auth === "key" ? copy.privateKey : copy.password}
        {auth === "key" ? (
          <textarea name="secret" required rows={6} dir="ltr" spellCheck={false} className={`${INPUT} font-mono text-xs`} />
        ) : (
          <input name="secret" type="password" required dir="ltr" autoComplete="new-password" className={INPUT} />
        )}
      </label>
      <p className="mt-3 text-xs leading-5 text-[var(--ink-faint)]">{copy.notice}</p>
      <button
        type="submit"
        disabled={busy}
        className="o3d-button o3d-button--green o3d-button--sm mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-bold text-fixed-white disabled:opacity-40"
      >
        {busy ? copy.connecting : copy.connect}
      </button>
      {alert}
    </form>
  );
}
