"use client";

import { use, useMemo } from "react";
import { CREDIT_LEDGER_STORAGE_KEY, listEntries } from "@/lib/credit-ledger";
import { costsDict, getCostsLocale } from "@/lib/i18n/costs";
import { useLocalStorageRaw } from "@/hooks/useLocalStorageRaw";

/** Saldo iniziale quando il progetto non ha ancora movimenti. */
const STARTING_BALANCE = 500;

type PageProps = { searchParams: Promise<{ project?: string | string[] }> };

export default function CostsPage({ searchParams }: PageProps) {
  const { project } = use(searchParams);
  const projectId = (typeof project === "string" && project) || "default";
  const raw = useLocalStorageRaw(CREDIT_LEDGER_STORAGE_KEY);
  const entries = useMemo(
    () => (raw === null ? [] : listEntries(projectId)),
    [raw, projectId],
  );
  const t = costsDict[getCostsLocale()];
  // Derivato dalle stesse voci mostrate: identico tra server e client.
  const balance = entries.length ? entries[entries.length - 1].balanceAfter : STARTING_BALANCE;

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">{t.title}</h1>
      <p className="text-lg mb-4">{t.balance}: <strong>{balance}</strong> {t.credits}</p>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">{t.date}</th>
            <th className="text-left p-2">{t.reason}</th>
            <th className="text-left p-2">{t.agent}</th>
            <th className="text-right p-2">{t.delta}</th>
            <th className="text-right p-2">{t.balance}</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-b">
              <td className="p-2 text-sm">{new Date(e.createdAt).toLocaleString()}</td>
              <td className="p-2 text-sm">{e.reason}</td>
              <td className="p-2 text-sm">{e.agentSlug ?? "—"}</td>
              <td className="p-2 text-sm text-right">{e.delta > 0 ? `+${e.delta}` : e.delta}</td>
              <td className="p-2 text-sm text-right">{e.balanceAfter}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {entries.length === 0 && <p className="text-gray-500 mt-4">{t.none}</p>}
    </main>
  );
}