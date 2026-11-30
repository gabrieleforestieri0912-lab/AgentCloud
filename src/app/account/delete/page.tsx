"use client";
import { useState } from "react";
import { accountDict, getAccountLocale } from "@/lib/i18n/account";

export default function DeleteAccountPage() {
  const t = accountDict[getAccountLocale()];
  const [confirm, setConfirm] = useState("");
  const onDelete = () => {
    if (confirm !== t.deleteConfirmWord) return alert(t.deleteWarn);
    alert(t.deleteAlert);
  };
  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">{t.deleteTitle}</h1>
      <p className="text-sm text-gray-600 mb-4">{t.deleteWarn}</p>
      <input className="border rounded p-2 w-full mb-4" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button onClick={onDelete} className="px-4 py-2 bg-red-600 text-white rounded">{t.deleteBtn}</button>
    </main>
  );
}