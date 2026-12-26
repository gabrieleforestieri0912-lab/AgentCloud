"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Search, X, FileText, ArrowRight } from "@/components/icons";
import { searchDocs } from "@/content/docs";
import type { DocPage } from "@/lib/docs";

export default function DocSearchModal({
 isOpen,
 onClose,
}: {
 isOpen: boolean;
 onClose: () => void;
}) {
 const [query, setQuery] = useState("");
 const [results, setResults] = useState<DocPage[]>([]);
 const inputRef = useRef<HTMLInputElement>(null);

 useEffect(() => {
 if (isOpen) {
 setTimeout(() => inputRef.current?.focus(), 50);
 } else {
 // Reset in microtask: niente setState sincrono dentro l'effetto.
 queueMicrotask(() => {
 setQuery("");
 setResults([]);
 });
 }
 }, [isOpen]);

 useEffect(() => {
 const handleKeyDown = (e: KeyboardEvent) => {
 if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
 e.preventDefault();
 if (isOpen) onClose();
 else {
 // Open triggered outside
 }
 }
 if (e.key === "Escape" && isOpen) {
 onClose();
 }
 };
 window.addEventListener("keydown", handleKeyDown);
 return () => window.removeEventListener("keydown", handleKeyDown);
 }, [isOpen, onClose]);

 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const val = e.target.value;
 setQuery(val);
 setResults(searchDocs(val));
 };

 if (!isOpen) return null;

 return (
 <div
 role="dialog"
 aria-modal="true"
 aria-label="Search Documentation"
 className="fixed inset-0 z-modal flex items-start justify-center pt-20 sm:pt-28 overlay-heavy backdrop-blur-sm p-4 animate-fadeIn"
 onClick={onClose}
 >
 <div
 className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl transition-colors"
 onClick={(e) => e.stopPropagation()}
 >
 <div className="flex items-center border-b border-line px-4 py-3">
 <Search size={18} className="text-[var(--ink-muted)] me-3 shrink-0" />
 <input
 ref={inputRef}
 type="text"
 value={query}
 onChange={handleChange}
 placeholder="Search documentation (guides, agents, tools)..."
 className="w-full bg-transparent text-sm text-[var(--ink)] placeholder-neutral-500 outline-none"
 />
 {query ? (
 <button
 onClick={() => {
 setQuery("");
 setResults([]);
 }}
 className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1"
 aria-label="Clear query"
 >
 <X size={16} />
 </button>
 ) : (
 <kbd className="hidden sm:inline-block rounded border border-line surface-tint px-1.5 py-0.5 text-xs text-[var(--ink-muted)]">
 ESC
 </kbd>
 )}
 </div>

 <div className="max-h-[60vh] overflow-y-auto p-2">
 {query.trim().length === 0 ? (
 <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
 Type keywords to search pages, headings, or topics across AgentCloud documentation.
 </div>
 ) : results.length === 0 ? (
 <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
 No results found for &ldquo;<span className="text-[var(--ink-quiet)]">{query}</span>&rdquo;.
 </div>
 ) : (
 <div className="space-y-1">
 {results.map((page) => (
 <Link
 key={page.slug.join("/")}
 href={`/docs/${page.slug.join("/")}`}
 onClick={onClose}
 className="group flex items-start justify-between rounded-xl p-3 text-start transition-colors hover:surface-tint-hover"
 >
 <div className="flex items-start gap-3">
 <span className="mt-0.5 rounded-lg bg-brand-500/10 p-1.5 text-brand-400">
 <FileText size={16} />
 </span>
 <div>
 <h4 className="text-sm font-semibold text-[var(--ink)] group-hover:text-brand-300">
 {page.title}
 </h4>
 <p className="line-clamp-1 text-xs text-[var(--ink-muted)]">
 {page.description}
 </p>
 </div>
 </div>
 <ArrowRight
 size={14}
 className="text-[var(--ink-faint)] opacity-0 transition-opacity group-hover:opacity-100 mt-1 shrink-0"
 />
 </Link>
 ))}
 </div>
 )}
 </div>
 </div>
 </div>
 );
}

