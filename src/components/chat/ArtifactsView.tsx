"use client";

import type { ArtifactCreate, ArtifactCreateItem } from "@/lib/i18n/artifact-create";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { useState } from "react";
import { ArrowRight, FileText, Plus } from "@/components/icons";
import InlineConnectCard from "@/components/InlineConnectCard";
import ArtifactKindCard from "./ArtifactKindCard";

export type ArtifactsViewProps = {
 allFiles: { convId: string; convTitle: string; slug: string; name: string; }[];
 artifactCreate: ArtifactCreate;
 dict: Dictionary;
 openArtifact: (convId: string, slug: string) => void;
 startArtifactChat: (prompt: string) => void;
};

async function notionConnected(): Promise<boolean> {
 const data = (await fetch("/api/integrations/status", { cache: "no-store" })
 .then((r) => (r.ok ? r.json() : null))
 .catch(() => null)) as { providers?: { provider: string; status: string }[] } | null;
 return data?.providers?.some((p) => p.provider === "notion" && p.status === "connected") ?? false;
}

export default function ArtifactsView({
 allFiles,
 artifactCreate,
 dict,
 openArtifact,
 startArtifactChat,
}: ArtifactsViewProps) {
 const [connectNotion, setConnectNotion] = useState(false);

 /** Notion scrive nello spazio dell'utente: senza collegamento si parte da lì. */
 async function create(item: ArtifactCreateItem) {
 if (item.kind === "notion" && !(await notionConnected())) {
 setConnectNotion(true);
 return;
 }
 startArtifactChat(item.prompt);
 }

 return (
 <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-14 pb-6">
 <div className="mx-auto max-w-6xl space-y-6">
 <div className="flex items-start gap-3">
 <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-hair bg-brand-500/15">
 <FileText size={18} className="text-brand-300" />
 </span>
 <div className="min-w-0">
 <h2 className="text-xl font-bold text-[var(--ink)] mb-1">
 {dict.chat.artifacts} {allFiles.length > 0 && <span className="text-sm text-[var(--ink-faint)]">· {allFiles.length}</span>}
 </h2>
 </div>
 </div>
 <section aria-label={artifactCreate.heading}>
 <h3 className="mb-3 text-sm font-bold text-[var(--ink-muted)]">{artifactCreate.heading}</h3>
 <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 xl:grid-cols-[repeat(7,minmax(0,1fr))_3.25rem]">
 {artifactCreate.items.map((item) => (
 <ArtifactKindCard key={item.kind} kind={item.kind} label={item.label} onClick={() => create(item)} />
 ))}
 <button
 type="button"
 onClick={() => startArtifactChat("")}
 aria-label={artifactCreate.other}
 title={artifactCreate.other}
 className="flex aspect-[3/2] items-center justify-center self-start rounded-2xl surface-tint-soft text-[var(--ink-muted)] transition-colors hover:surface-tint-bold-hover hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 xl:aspect-auto xl:h-[calc(100%-1.875rem)]"
 >
 <Plus size={20} aria-hidden />
 </button>
 </div>
 {connectNotion && <InlineConnectCard provider="notion" />}
 </section>
 {allFiles.length === 0 ? (
 <p className="rounded-xl border border-line-hair surface-sunken-30 backdrop-blur-xl px-4 py-6 text-center text-sm text-[var(--ink-faint)]">
 {dict.chat.files.noFiles}
 </p>
 ) : (
 <div className="space-y-2">
 {allFiles.map((f) => (
 <button
 key={`${f.convId}:${f.slug}`}
 type="button"
 onClick={() => openArtifact(f.convId, f.slug)}
 className="flex w-full items-center gap-3 rounded-xl border border-line-hair surface-sunken-50 px-4 py-3 text-start transition-colors hover:surface-hover-sunken hover:border-line-hover"
 >
 <FileText size={16} className="shrink-0 text-[var(--ink-faint)]" />
 <div className="min-w-0 flex-1">
 <p className="truncate text-sm font-bold text-[var(--ink)]">{f.name}</p>
 <p className="truncate text-xs text-[var(--ink-faint)]">{f.convTitle}</p>
 </div>
 <ArrowRight size={14} className="text-neutral-600 shrink-0" />
 </button>
 ))}
 </div>
 )}
 </div>
 </div>
 );
}
