"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type AgentThinkingIndicatorProps = {
  phrases: string[];
};

export default function AgentThinkingIndicator({
  phrases,
}: AgentThinkingIndicatorProps) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const phrase = phrases[index] ?? phrases[0] ?? "";

  useEffect(() => {
    if (phrases.length < 2) return;

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % phrases.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, [phrases]);

  return (
    <div
      aria-atomic="true"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-bold text-brand-300"
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400 animate-pulse" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={phrase}
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -2 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
        >
          {phrase}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
