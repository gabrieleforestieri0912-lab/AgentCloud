"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, BrainCircuit, Check, ChevronDown, ChevronRight, Plus, Search, Sparkles } from "lucide-react";
import type { Agent } from "@/lib/agents";
import type { ReasoningEffort } from "@/lib/llm/reasoning";
import AgentAvatar from "./AgentAvatar";

type ReasoningCopy = Record<ReasoningEffort, { label: string; description: string }>;

type PickerCopy = {
 button: string;
 multiAgents: string;
 title: string;
 effort: string;
 otherAgents: string;
 searchPlaceholder: string;
 close: string;
 assistantName: string;
 available: string;
 trial: string;
 upgrade: string;
 comingSoon: string;
 addAgent: string;
 addAgentCancel: string;
 collaborationHint: string;
 back: string;
 noResults: string;
 costNote: string;
 levels: ReasoningCopy;
};

const EFFORTS: readonly ReasoningEffort[] = ["shallow", "light", "medium", "high", "max"];

export default function ChatModelPicker({
 agents,
 availableAgentSlugs,
 ownedAgentSlugs,
 trialAgentSlugs,
 selectedAgentSlugs,
 reasoningEffort,
 onReasoningEffortChange,
 onSelectAgent,
 onAddAgent,
 copy,
 disabled = false,
}: {
 agents: Agent[];
 availableAgentSlugs: readonly string[];
 ownedAgentSlugs: readonly string[];
 trialAgentSlugs: readonly string[];
 selectedAgentSlugs: readonly string[];
 reasoningEffort: ReasoningEffort;
 onReasoningEffortChange: (effort: ReasoningEffort) => void;
 onSelectAgent: (slug: string) => void;
 onAddAgent: (slug: string) => void;
 copy: PickerCopy;
 disabled?: boolean;
}) {
 const [open, setOpen] = useState(false);
 // Telefono: pannello dal basso, fuori dal composer che lo taglierebbe.
 const [sheet, setSheet] = useState(false);
 const [showAgents, setShowAgents] = useState(false);
 const [showEfforts, setShowEfforts] = useState(false);
 const [search, setSearch] = useState("");
 const [addingAgent, setAddingAgent] = useState(false);
 const triggerRef = useRef<HTMLButtonElement>(null);
 const searchRef = useRef<HTMLInputElement>(null);
 const reduceMotion = useReducedMotion();
 const current = agents.find((agent) => agent.slug === selectedAgentSlugs[0]);
 const selectedLabel = selectedAgentSlugs.length > 1
   ? copy.multiAgents.replace("{count}", String(selectedAgentSlugs.length))
  : current?.shortName ?? copy.assistantName;
 const accessible = useMemo(
  () => new Set([...availableAgentSlugs, ...selectedAgentSlugs]),
  [availableAgentSlugs, selectedAgentSlugs],
 );
 const owned = useMemo(() => new Set(ownedAgentSlugs), [ownedAgentSlugs]);
 const trial = useMemo(() => new Set(trialAgentSlugs), [trialAgentSlugs]);
 const visibleAgents = useMemo(() => {
  const query = search.trim().toLocaleLowerCase();
  if (!query) return agents;
  return agents.filter((agent) =>
   `${agent.name} ${agent.shortName} ${agent.category}`.toLocaleLowerCase().includes(query),
  );
 }, [agents, search]);

 function closePicker() {
  setOpen(false);
  setShowAgents(false);
  setShowEfforts(false);
  setSearch("");
  setAddingAgent(false);
  triggerRef.current?.focus();
 }

 const inPlace = (node: ReactNode) => (sheet ? createPortal(node, document.body) : node);

 return (
  <div className="relative ms-auto shrink-0" data-onboard="agent-picker">
   <button
    ref={triggerRef}
    type="button"
    disabled={disabled}
    onClick={() => {
     setSheet(window.matchMedia("(max-width: 639px)").matches);
     setOpen((value) => !value);
    }}
    onKeyDown={(event) => {
     if (event.key === "Escape") closePicker();
    }}
    aria-label={`${copy.button}: ${selectedLabel}, ${copy.effort}: ${copy.levels[reasoningEffort].label}`}
    title={`${selectedLabel} · ${copy.levels[reasoningEffort].label}`}
    aria-expanded={open}
    aria-haspopup="dialog"
    className="flex h-8 max-w-[min(13rem,48vw)] items-center gap-1.5 rounded-lg px-2 text-[var(--ink-muted)] transition-colors hover:surface-hover-chip hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
   >
    {current ? (
     <AgentAvatar agent={current} size="sm" circular className="!h-4 !w-4 !shadow-none" />
    ) : (
     <Image src="/agentcloud.png" alt="" width={16} height={16} className="h-4 w-4 shrink-0" />
    )}
    <span className="truncate text-xs font-semibold">{selectedLabel}</span>
    <span className="hidden shrink-0 text-[10px] text-[var(--ink-faint)] sm:inline">·</span>
    <span className="hidden shrink-0 text-[10px] font-semibold text-[var(--ink-quiet)] sm:inline">
     {copy.levels[reasoningEffort].label}
    </span>
    <ChevronDown size={12} className="shrink-0 text-[var(--ink-faint)]" aria-hidden="true" />
   </button>

   {inPlace(
   <AnimatePresence>
    {open && !disabled && (
     <>
      <button
       type="button"
       aria-label={copy.close}
       className={`fixed inset-0 z-header cursor-default ${sheet ? "overlay-soft" : ""}`}
       onClick={closePicker}
      />
      <div className={sheet ? "fixed inset-x-3 bottom-[max(env(safe-area-inset-bottom),0.75rem)] z-modal" : "absolute bottom-full end-0 z-modal mb-2 flex items-end gap-2"}>
       <motion.section
        key="picker-main"
        role="dialog"
        aria-label={copy.title}
        initial={{ opacity: 0, y: reduceMotion ? 0 : 6, scale: reduceMotion ? 1 : 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduceMotion ? 0 : 4, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.17, ease: [0.16, 1, 0.3, 1] }}
        onKeyDown={(event) => {
         if (event.key === "Escape") closePicker();
        }}
        className={`max-h-[calc(100dvh-5rem)] w-[min(19rem,calc(100vw-1.5rem))] overflow-y-auto max-sm:w-full rounded-xl border border-line surface-glass-95 shadow-2xl shadow-black/40 backdrop-blur-xl ${showAgents ? "hidden sm:block" : "block"}`}
       >
        <div className="px-4 pb-2 pt-3">
         <h2 className="text-sm font-bold text-[var(--ink)]">{copy.title}</h2>
        </div>
        <div className="px-2 pb-2">
         <div className="flex items-center gap-3 rounded-xl px-2.5 py-2">
          {current ? (
           <AgentAvatar agent={current} size="sm" />
          ) : (
           <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl surface-tint">
            <Sparkles size={16} className="text-brand-300" aria-hidden="true" />
           </span>
          )}
          <span className="min-w-0 flex-1">
           <span className="block truncate text-xs font-bold text-[var(--ink)]">{selectedLabel}</span>
           <span className="mt-0.5 block truncate text-[11px] text-[var(--ink-muted)]">
            {current?.description ?? copy.assistantName}
           </span>
          </span>
          {selectedAgentSlugs.length > 0 && <Check size={15} className="shrink-0 text-brand-300" aria-hidden="true" />}
         </div>

         <div className="my-1 border-t border-line-hair" />
         <button
          type="button"
          aria-expanded={showEfforts}
          onClick={() => setShowEfforts((value) => !value)}
          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start transition-colors hover:surface-tint-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
         >
          <BrainCircuit size={16} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-xs font-semibold text-[var(--ink)]">{copy.effort}</span>
          <span className="text-xs text-[var(--ink-muted)]">{copy.levels[reasoningEffort].label}</span>
          <ChevronDown size={13} className={`text-[var(--ink-faint)] transition-transform ${showEfforts ? "rotate-180" : ""}`} aria-hidden="true" />
         </button>
         <AnimatePresence initial={false}>
          {showEfforts && (
           <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            className="overflow-hidden"
           >
            <div className="space-y-0.5 pb-1 ps-8">
             {EFFORTS.map((effort) => {
              const active = effort === reasoningEffort;
              return (
               <button
                key={effort}
                type="button"
                aria-pressed={active}
                onClick={() => onReasoningEffortChange(effort)}
                className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${active ? "surface-tint-soft" : "hover:surface-tint-hover"}`}
               >
                <span className="min-w-0 flex-1">
                 <span className="block text-[11px] font-bold text-[var(--ink)]">{copy.levels[effort].label}</span>
                 <span className="mt-0.5 block text-[10px] leading-4 text-[var(--ink-muted)]">{copy.levels[effort].description}</span>
                </span>
                {active && <Check size={13} className="mt-0.5 shrink-0 text-brand-300" aria-hidden="true" />}
               </button>
              );
             })}
             <p className="px-2 pt-1 text-[10px] leading-4 text-[var(--ink-faint)]">{copy.costNote}</p>
            </div>
           </motion.div>
          )}
         </AnimatePresence>

         <div className="my-1 border-t border-line-hair" />
         <button
          type="button"
          aria-expanded={showAgents}
          onClick={() => {
           setShowAgents(true);
           // Sul telefono la tastiera coprirebbe subito l'elenco.
           if (!sheet) window.setTimeout(() => searchRef.current?.focus(), 30);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start text-xs font-semibold text-[var(--ink-quiet)] transition-colors hover:surface-tint-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
         >
          <span className="min-w-0 flex-1">{copy.otherAgents}</span>
          <ChevronRight size={14} className="text-[var(--ink-faint)]" aria-hidden="true" />
         </button>
        </div>
       </motion.section>

       <AnimatePresence>
        {showAgents && (
         <motion.section
          key="picker-agents"
          role="dialog"
          aria-label={copy.otherAgents}
          initial={{ opacity: 0, x: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduceMotion ? 0 : 6 }}
          transition={{ duration: reduceMotion ? 0 : 0.17, ease: [0.16, 1, 0.3, 1] }}
          onKeyDown={(event) => {
           if (event.key === "Escape") closePicker();
          }}
          className="absolute bottom-0 end-full me-2 flex max-sm:me-0 max-h-[min(31rem,calc(100dvh-7rem))] w-[min(20rem,calc(100vw-1.5rem))] flex-col overflow-hidden max-sm:static max-sm:w-full rounded-xl border border-line surface-glass-95 shadow-2xl shadow-black/40 backdrop-blur-xl"
         >
          <div className="flex items-center gap-2 border-b border-line-hair px-3 py-2.5">
           <button
            type="button"
            onClick={() => setShowAgents(false)}
            aria-label={copy.back}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:surface-tint-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 sm:hidden"
           >
            <ArrowLeft size={14} aria-hidden="true" />
           </button>
           <h2 className="min-w-0 flex-1 text-xs font-bold text-[var(--ink)]">{copy.otherAgents}</h2>
           <span className="text-[10px] text-[var(--ink-faint)]">{agents.length}</span>
          </div>
          <label className="flex items-center gap-2 border-b border-line-hair px-3 py-2">
           <Search size={14} className="shrink-0 text-[var(--ink-faint)]" aria-hidden="true" />
           <input
            ref={searchRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-[16px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
           />
          </label>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
           <button
            type="button"
            aria-pressed={selectedAgentSlugs.length === 0}
            onClick={() => {
             onSelectAgent("");
             closePicker();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors hover:surface-tint-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
           >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg surface-tint">
             <Image src="/agentcloud.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs font-bold text-[var(--ink)]">{copy.assistantName}</span>
            {selectedAgentSlugs.length === 0 && <Check size={14} className="text-brand-300" aria-hidden="true" />}
           </button>
           {visibleAgents.length === 0 ? (
            <p className="px-3 py-5 text-center text-xs text-[var(--ink-faint)]">{copy.noResults}</p>
           ) : (
            <ul className="space-y-0.5">
             {visibleAgents.map((agent) => {
              const isSelected = selectedAgentSlugs.includes(agent.slug);
              const canUse = (accessible.has(agent.slug) && !agent.comingSoon) || isSelected;
              const isOwned = owned.has(agent.slug);
              const isTrial = trial.has(agent.slug);
              const locked = !canUse && !agent.comingSoon;
              return (
               <li key={agent.slug} className="flex items-center gap-1 rounded-xl px-1 transition-colors hover:surface-tint-hover">
                <button
                 type="button"
                 disabled={!canUse}
                 aria-pressed={isSelected}
                 onClick={() => {
                  if (addingAgent) onAddAgent(agent.slug);
                  else onSelectAgent(agent.slug);
                  closePicker();
                 }}
                 className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:cursor-default"
                >
                 <AgentAvatar agent={agent} size="sm" />
                 <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-[var(--ink)]">{agent.name}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-[var(--ink-muted)]">{agent.description}</span>
                 </span>
                 {isSelected && <Check size={14} className="shrink-0 text-brand-300" aria-hidden="true" />}
                </button>
                                {isOwned && <span className="shrink-0 rounded-full surface-tint px-1.5 py-0.5 text-[9px] font-semibold text-[var(--ink-muted)]">{copy.available}</span>}
                                {!isOwned && isTrial && canUse && <span className="shrink-0 rounded-full bg-brand-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-brand-300">{copy.trial}</span>}
                {agent.comingSoon ? (
                 <span className="shrink-0 text-[9px] text-[var(--ink-faint)]">{copy.comingSoon}</span>
                ) : locked ? (
                                 <>
                                    <span className="hidden shrink-0 text-[9px] text-[var(--ink-faint)] sm:inline">{agent.price}</span>
                 <Link
                  href={`/agents/${agent.slug}`}
                  onClick={closePicker}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-500/10 px-2 py-1 text-[10px] font-bold text-brand-300 transition-colors hover:bg-brand-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                 >
                  <Sparkles size={10} aria-hidden="true" />{copy.upgrade}
                 </Link>
                 </>
                ) : null}
               </li>
              );
             })}
            </ul>
           )}
          </div>
          <div className="border-t border-line-hair p-2">
           <button
            type="button"
            aria-pressed={addingAgent}
            onClick={() => setAddingAgent((value) => !value)}
            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${addingAgent ? "bg-brand-500/10 text-brand-300" : "text-[var(--ink-muted)] hover:surface-tint-hover hover:text-[var(--ink)]"}`}
           >
            {addingAgent ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
            {addingAgent ? copy.addAgentCancel : copy.addAgent}
           </button>
           {addingAgent && <p className="px-2.5 pb-1 pt-1 text-[10px] leading-4 text-[var(--ink-faint)]">{copy.collaborationHint}</p>}
          </div>
         </motion.section>
        )}
       </AnimatePresence>
      </div>
     </>
    )}
   </AnimatePresence>,
   )}
  </div>
 );
}
