"use client";

import { type Agent } from "@/lib/agents";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
type Project
} from "@/lib/projects";
import {
Folder,
FolderPlus,
Pencil
} from "@/components/icons";
import {
type LocalConversation
} from "./chat-model";

export type ProjectsViewProps = {
 agentsBySlug: Map<string, Agent>;
 conversations: LocalConversation[];
 dict: Dictionary;
 openProjectCreate: () => void;
 openProjectEdit: (id: string) => void;
 projects: Project[];
 selectedProjectId: string | null;
 setSelectedProjectId: React.Dispatch<React.SetStateAction<string | null>>;
 setSidebarView: React.Dispatch<React.SetStateAction<"chat" | "projects" | "artifacts" | "scheduled" | "personalization" | "chats">>;
};

export default function ProjectsView({
 agentsBySlug,
 conversations,
 dict,
 openProjectCreate,
 openProjectEdit,
 projects,
 selectedProjectId,
 setSelectedProjectId,
 setSidebarView,
}: ProjectsViewProps) {
 return (
 <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-14 pb-6">
 <div className="mx-auto max-w-3xl space-y-4">
 <div className="flex items-start justify-between gap-3">
 <div className="flex items-start gap-3">
 <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-hair bg-brand-500/15">
 <Folder size={18} className="text-brand-300" />
 </span>
 <div className="min-w-0">
 <h2 className="text-xl font-bold text-[var(--ink)] mb-1">{dict.chat.projects}</h2>
 </div>
 </div>
 <button
 type="button"
 onClick={openProjectCreate}
 className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-neutral-900 hover:surface-hover-wash transition-colors"
 >
 <FolderPlus size={13} />
 {dict.chat.newProject}
 </button>
 </div>
 {projects.length === 0 ? (
 <p className="rounded-xl border border-line-hair surface-sunken-30 backdrop-blur-xl px-4 py-6 text-center text-sm text-[var(--ink-faint)]">
 {dict.chat.newProject}
 </p>
 ) : (
 <div className="space-y-2">
 {projects.map((p) => {
 const count = conversations.filter((c) => c.projectId === p.id && !c.deleted_at).length;
 const selected = selectedProjectId === p.id;
 return (
 <div
 key={p.id}
 className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${selected ? "border-brand-500/40 bg-brand-500/5" : "border-line-hair surface-sunken-50"}`}
 >
 <Folder size={16} className={`shrink-0 ${selected ? "text-brand-400" : "text-[var(--ink-faint)]"}`} />
 <div className="min-w-0 flex-1">
 <p className="truncate text-sm font-bold text-[var(--ink)]">{p.name}</p>
 <p className="truncate text-xs text-[var(--ink-faint)]">
 {count} · {p.agentSlugs.length > 0 ? p.agentSlugs.map((s) => agentsBySlug.get(s)?.name ?? s).join(", ") : dict.chat.assistantName}
 </p>
 {p.instructions && (
 <p className="mt-0.5 truncate text-xs italic text-neutral-600">{p.instructions}</p>
 )}
 </div>
 <button
 type="button"
 onClick={() => {
 setSelectedProjectId(selected ? null : p.id);
 setSidebarView("chat");
 }}
 className="shrink-0 rounded-full surface-tint-soft px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:surface-tint-bold-hover transition-colors"
 >
 {selected ? dict.chat.close : dict.chat.open}
 </button>
 <button
 type="button"
 onClick={() => openProjectEdit(p.id)}
 aria-label={`${dict.chat.projectEdit}: ${p.name}`}
 className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-faint)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Pencil size={13} />
 </button>
 </div>
 );
 })}
 </div>
 )}
 </div>
 </div>
 );
}
