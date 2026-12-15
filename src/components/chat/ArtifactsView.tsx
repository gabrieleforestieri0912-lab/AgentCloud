"use client";

import type { ArtifactCreate, ArtifactCreateKind } from "@/lib/i18n/artifact-create";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { ArrowRight, FileText, Palette, Presentation } from "lucide-react";

/** Icona e tinta dei tre tipi artefatto (vista Artefatti). */
const ARTIFACT_CREATE_ICON: Record<ArtifactCreateKind, { Icon: typeof FileText; tint: string }> = {
 document: { Icon: FileText, tint: "bg-[#2e9bf7]/15 text-[#7cc0fb]" },
 presentation: { Icon: Presentation, tint: "bg-[#f97316]/15 text-[#fdad6a]" },
 design: { Icon: Palette, tint: "bg-[#8b5cf6]/15 text-[#c4b5fd]" },
};

export type ArtifactsViewProps = {
 allFiles: { convId: string; convTitle: string; slug: string; name: string; }[];
 artifactCreate: ArtifactCreate;
 dict: Dictionary;
 openArtifact: (convId: string, slug: string) => void;
 startArtifactChat: (prompt: string) => void;
};

export default function ArtifactsView({
 allFiles,
 artifactCreate,
 dict,
 openArtifact,
 startArtifactChat,
}: ArtifactsViewProps) {
 return (
 <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-14 pb-6">
 <div className="mx-auto max-w-3xl space-y-4">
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
 <div>
 <p className="mb-2 px-1 text-xs font-bold text-[var(--ink-faint)]">{artifactCreate.heading}</p>
 <div className="overflow-hidden rounded-xl border border-line-hair surface-sunken-30 backdrop-blur-xl">
 {artifactCreate.items.map((item, i) => {
 const { Icon, tint } = ARTIFACT_CREATE_ICON[item.kind];
 return (
 <button
 key={item.kind}
 type="button"
 onClick={() => startArtifactChat(item.prompt)}
 className={`flex w-full items-center gap-3 px-4 py-3 text-start transition-colors hover:surface-hover-sunken ${
 i > 0 ? "border-t border-line-hair" : ""
 }`}
 >
 <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tint}`}>
 <Icon size={16} />
 </span>
 <span className="text-sm font-bold text-[var(--ink)]">{item.label}</span>
 </button>
 );
 })}
 </div>
 </div>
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
