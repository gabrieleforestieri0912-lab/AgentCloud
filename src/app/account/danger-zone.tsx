"use client";

import { useState } from "react";
import { AlertCircle, Trash2 } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";

/** Eliminazione dell'account: ultima sezione della pagina, con l'errore accanto al pulsante. */
export default function DangerZone() {
 const { dict } = useLanguage();
 const [deleting, setDeleting] = useState(false);
 const [error, setError] = useState<string | null>(null);

 async function handleDelete() {
 if (!confirm(dict.chat.accountDeleteConfirm)) return;
 setDeleting(true);
 setError(null);
 try {
 const res = await fetch("/api/account/delete", { method: "POST" });
 const data = await res.json().catch(() => ({}));
 if (!res.ok) {
 throw new Error(data.error || (dict.chat.accountDeleteError));
 }
 // Account cancellato — reindirizza alla home
 window.location.href = "/";
 } catch (e) {
 setError(e instanceof Error ? e.message : dict.common.genericError);
 setDeleting(false);
 }
 }

 return (
 <div id="danger" className="scroll-mt-24 rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-red-300">
 <Trash2 size={16} aria-hidden />
 {dict.chat.accountDangerZone}
 </h2>
 <p className="mt-2 text-sm text-red-200/70">
 {dict.chat.accountDangerDesc}
 </p>
 <button onClick={handleDelete} disabled={deleting} className="mt-4 rounded-full bg-red-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-400 disabled:opacity-50">
 {deleting ? "..." : dict.chat.accountDelete}
 </button>
 {error && (
 <p role="alert" className="mt-3 flex items-center gap-1 text-sm font-semibold text-red-300">
 <AlertCircle size={14} aria-hidden /> {error}
 </p>
 )}
 </div>
 );
}
