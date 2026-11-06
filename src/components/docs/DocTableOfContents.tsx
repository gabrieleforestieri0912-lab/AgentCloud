"use client";

import { useEffect, useState } from "react";
import { List, ChevronDown } from "lucide-react";
import type { DocHeading } from "@/lib/docs";

export default function DocTableOfContents({
  headings,
}: {
  headings: DocHeading[];
}) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "0px 0px -70% 0px",
        threshold: 0.1,
      },
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (!headings || headings.length === 0) return null;

  const linksList = (
    <ul className="space-y-1.5 text-xs">
      {headings.map((heading) => (
        <li
          key={heading.id}
          className={`${heading.level === 3 ? "pl-3" : ""}`}
        >
          <a
            href={`#${heading.id}`}
            className={`block py-1 transition-colors ${
              activeId === heading.id
                ? "text-brand-400 font-semibold"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {heading.title}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* Mobile Collapsible Details */}
      <div className="lg:hidden my-6 rounded-xl border border-white/10 bg-white/5 p-4">
        <details className="group">
          <summary className="flex cursor-pointer items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-300">
            <span className="flex items-center gap-2">
              <List size={14} className="text-brand-400" />
              <span>On this page</span>
            </span>
            <ChevronDown
              size={14}
              className="transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="mt-3 pt-3 border-t border-white/5">
            {linksList}
          </div>
        </details>
      </div>

      {/* Desktop Sticky Aside */}
      <aside
        aria-label="Table of contents"
        className="hidden lg:block w-56 xl:w-64 shrink-0 p-6 self-start sticky top-20 max-h-[calc(100dvh-5rem)] overflow-y-auto"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
          <List size={13} className="text-brand-400" />
          <span>On this page</span>
        </div>
        {linksList}
      </aside>
    </>
  );
}

