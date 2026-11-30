"use client";

import { useEffect, useState } from "react";
import { getBalance, listEntries, type LedgerEntry } from "@/lib/credit-ledger";
import { costsDict, getCostsLocale } from "@/lib/i18n/costs";

export default function CostsPage() {
  const [projectId, setProjectId] = useState("default");
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const t = costsDict[getCostsLocale()];
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("project") || "default";
    setProjectId(id);
    setEntries(listEntries(id));
  }, []);

  const balance = getBalance(projectId);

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
            <th className="text-right p-2">Saldo</th>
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