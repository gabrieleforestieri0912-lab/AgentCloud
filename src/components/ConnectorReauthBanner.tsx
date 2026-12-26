"use client";

import { Link2 } from "@/components/icons";

export default function ConnectorReauthBanner({ provider }: { provider: string }) {
  return (
    <div className="my-3 flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
      <span className="flex items-center gap-2">
        <Link2 size={14} className="shrink-0" />
        La connessione {provider} è scaduta o è stata revocata. Ricollegala per continuare.
      </span>
      <a
        href={`/api/connectors/${provider}/start`}
        className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[var(--ink)] hover:bg-amber-400"
      >
        Ricollega
      </a>
    </div>
  );
}
