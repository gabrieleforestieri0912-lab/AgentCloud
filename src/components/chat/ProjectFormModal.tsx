"use client";

import { type Agent } from "@/lib/agents";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
Bot,
Check,
Folder
} from "@/components/icons";
import AgentAvatar from "../AgentAvatar";

export type ProjectFormModalProps = {
 agentsBySlug: Map<string, Agent>;
 deleteProject: (id: string) => void;
 dict: Dictionary;
 projectDeleteArmed: boolean;
 projectFormAgents: string[];
 projectFormInstructions: string;
 projectFormName: string;
 projectModal: { mode: "create"; } | { mode: "edit"; id: string; };
 saveProjectModal: () => void;
 selectableAgents: Agent[];
 setProjectDeleteArmed: React.Dispatch<React.SetStateAction<boolean>>;
 setProjectFormAgents: React.Dispatch<React.SetStateAction<string[]>>;
 setProjectFormInstructions: React.Dispatch<React.SetStateAction<string>>;
 setProjectFormName: React.Dispatch<React.SetStateAction<string>>;
 setProjectModal: React.Dispatch<React.SetStateAction<{ mode: "create"; } | { mode: "edit"; id: string; } | null>>;
};

export default function ProjectFormModal({
 agentsBySlug,
 deleteProject,
 dict,
 projectDeleteArmed,
 projectFormAgents,
 projectFormInstructions,
 projectFormName,
 projectModal,
 saveProjectModal,
 selectableAgents,
 setProjectDeleteArmed,
 setProjectFormAgents,
 setProjectFormInstructions,
 setProjectFormName,
 setProjectModal,
}: ProjectFormModalProps) {
 return (
 <div className="fixed inset-0 z-modal flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={dict.chat.projects}>
 <button
 type="button"
 aria-label={dict.chat.close}
 className="absolute inset-0 cursor-default overlay-soft"
 onClick={() => setProjectModal(null)}
 />
 <div className="relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-line surface-raised p-5 shadow-2xl shadow-black/60">
 <div className="flex items-center gap-2.5">
 <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
 <Folder size={16} />
 </span>
 <h2 className="text-sm font-bold text-[var(--ink)]">
 {projectModal.mode === "create" ? dict.chat.newProject : dict.chat.projectEdit}
 </h2>
 </div>
 <label className="mt-4 block">
 <span className="mb-1 block text-[11px] font-bold text-[var(--ink-faint)]">
 {dict.chat.projectName}
 </span>
 <input
 value={projectFormName}
 onChange={(e) => setProjectFormName(e.target.value)}
 placeholder={dict.chat.projectName}
 maxLength={80}
 className="w-full rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500"
 />
 </label>
 <label className="mt-3 block">
 <span className="mb-1 block text-[11px] font-bold text-[var(--ink-faint)]">
 {dict.chat.projectInstructions}
 </span>
 <textarea
 value={projectFormInstructions}
 onChange={(e) => setProjectFormInstructions(e.target.value)}
 placeholder={dict.chat.projectInstructionsHint}
 rows={3}
 maxLength={4000}
 style={{ minHeight: "80px" } as React.CSSProperties}
 className="w-full resize-y rounded-xl border border-line surface-sunken px-3 py-2 text-base leading-relaxed text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500"
 />
 </label>
 {selectableAgents.length > 0 && (
 <div className="mt-3">
 <p className="mb-1 text-[11px] font-bold text-[var(--ink-faint)]">
 {dict.chat.projectAgentsHint}
 </p>
 <div className="max-h-36 space-y-0.5 overflow-y-auto rounded-xl border border-line surface-sunken-50 p-1">
 {selectableAgents.map((a) => {
 const on = projectFormAgents.includes(a.slug);
 const full = agentsBySlug.get(a.slug);
 return (
 <button
 key={a.slug}
 type="button"
 aria-pressed={on}
 onClick={() => setProjectFormAgents((prev) => (on ? prev.filter((s) => s !== a.slug) : [...prev, a.slug]))}
 className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start text-xs font-bold transition-colors ${on ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)] hover:surface-tint-hover hover:text-[var(--ink)]"}`}
 >
 {full ? <AgentAvatar agent={full} size="sm" /> : <Bot size={12} />}
 <span className="min-w-0 flex-1 truncate">{a.name}</span>
 {on && <Check size={12} className="shrink-0 text-emerald-400" />}
 </button>
 );
 })}
 </div>
 </div>
 )}
 <div className="mt-4 flex gap-2">
 <button
 type="button"
 disabled={!projectFormName.trim()}
 onClick={saveProjectModal}
 className="flex-1 rounded-full bg-brand-500 px-3 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400 transition-colors disabled:opacity-50"
 >
 {projectModal.mode === "create" ? dict.chat.projectCreate : dict.chat.projectSave}
 </button>
 <button
 type="button"
 onClick={() => setProjectModal(null)}
 className="rounded-full px-3 py-2 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
 >
 {dict.chat.close}
 </button>
 </div>
 {projectModal.mode === "edit" && (
 <button
 type="button"
 onClick={() => {
 if (!projectDeleteArmed) {
 setProjectDeleteArmed(true);
 return;
 }
 deleteProject(projectModal.id);
 }}
 className={`mt-2 w-full rounded-full px-3 py-2 text-xs font-bold transition-colors ${projectDeleteArmed ? "bg-red-500 text-[var(--ink)] hover:bg-red-400" : "text-red-400 hover:bg-red-500/15"}`}
 >
 {projectDeleteArmed ? dict.chat.projectConfirmDelete : dict.chat.projectDelete}
 </button>
 )}
 </div>
 </div>
 );
}
