"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrainCircuit, Check, ChevronDown } from "lucide-react";
import type { ReasoningEffort } from "@/lib/llm/reasoning";

type ReasoningCopy = {
 button: string;
 title: string;
 costNote: string;
 close: string;
 levels: Record<ReasoningEffort, { label: string; description: string }>;
};

const EFFORTS: readonly ReasoningEffort[] = [
 "shallow",
 "light",
 "medium",
 "high",
 "max",
];

export default function ChatReasoningPicker({
 value,
 onChange,
 copy,
 disabled = false,
}: {
 value: ReasoningEffort;
 onChange: (effort: ReasoningEffort) => void;
 copy: ReasoningCopy;
 disabled?: boolean;
}) {
 const [open, setOpen] = useState(false);
 const triggerRef = useRef<HTMLButtonElement>(null);
 const reduceMotion = useReducedMotion();
 const selected = copy.levels[value];

 return (
  <div className="relative shrink-0">
   <button
    type="button"
      ref={triggerRef}
    disabled={disabled}
    onClick={() => setOpen((current) => !current)}
    onKeyDown={(event) => {
     if (event.key === "Escape") setOpen(false);
    }}
    aria-label={`${copy.button}: ${selected.label}`}
    title={`${copy.button}: ${selected.label}`}
    aria-haspopup="true"
    aria-expanded={open}
    className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-[var(--ink-muted)] transition-colors hover:surface-hover-chip hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
   >
    <BrainCircuit size={15} aria-hidden="true" />
    <span className="hidden max-w-16 truncate text-xs font-semibold sm:inline">
     {selected.label}
    </span>
    <ChevronDown size={11} aria-hidden="true" />
   </button>

   <AnimatePresence>
    {open && !disabled && (
     <>
      <button
       type="button"
       aria-label={copy.close}
       className="fixed inset-0 z-header cursor-default"
      onClick={() => {
       setOpen(false);
       triggerRef.current?.focus();
      }}
      />
      <motion.div
       role="group"
       aria-label={copy.title}
       initial={{ opacity: 0, y: reduceMotion ? 0 : 5, scale: reduceMotion ? 1 : 0.98 }}
       animate={{ opacity: 1, y: 0, scale: 1 }}
       exit={{ opacity: 0, y: reduceMotion ? 0 : 3, scale: 1 }}
       transition={{ duration: reduceMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
       onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
       }}
       className="absolute bottom-full start-0 z-modal mb-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-line-soft surface-sunken p-2 shadow-2xl shadow-black/50"
      >
       <div className="px-2.5 pb-2 pt-1">
        <p className="text-xs font-bold text-[var(--ink)]">{copy.title}</p>
        <p className="mt-1 text-[11px] leading-4 text-[var(--ink-muted)]">
         {copy.costNote}
        </p>
       </div>
       <div className="space-y-0.5">
        {EFFORTS.map((effort) => {
         const option = copy.levels[effort];
         const active = effort === value;
         return (
          <button
           key={effort}
           type="button"
           aria-pressed={active}
           onClick={() => {
            onChange(effort);
            setOpen(false);
            triggerRef.current?.focus();
           }}
           className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
            active
             ? "surface-tint-soft"
             : "hover:surface-tint-hover"
           }`}
          >
           <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-[var(--ink)]">
             {option.label}
            </span>
            <span className="mt-0.5 block text-[11px] leading-4 text-[var(--ink-muted)]">
             {option.description}
            </span>
           </span>
           {active && <Check size={14} className="shrink-0 text-brand-300" aria-hidden="true" />}
          </button>
         );
        })}
       </div>
      </motion.div>
     </>
    )}
   </AnimatePresence>
  </div>
 );
}