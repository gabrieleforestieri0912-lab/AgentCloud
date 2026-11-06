"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Menu,
  X,
  Rocket,
  Bot,
  MessageSquare,
  Plug,
  LayoutDashboard,
  CreditCard,
  ShieldCheck,
  Laptop,
  HelpCircle,
  FileText,
  ChevronRight,
} from "lucide-react";
import type { DocPage, DocSection } from "@/lib/docs";
import DocSearchModal from "./DocSearchModal";

const SECTION_ICONS: Record<string, React.ElementType> = {
  rocket: Rocket,
  bot: Bot,
  "message-square": MessageSquare,
  plug: Plug,
  "layout-dashboard": LayoutDashboard,
  "credit-card": CreditCard,
  "shield-check": ShieldCheck,
  laptop: Laptop,
  "help-circle": HelpCircle,
};

export default function DocSidebar({
  sections,
  pages,
}: {
  sections: DocSection[];
  pages: DocPage[];
}) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const getPagesForSection = (sectionId: string) => {
    return pages
      .filter((p) => p.sectionId === sectionId)
      .sort((a, b) => a.order - b.order);
  };

  const navContent = (
    <div className="flex flex-col gap-6">
      {/* Search trigger */}
      <button
        onClick={() => {
          setIsSearchOpen(true);
          setIsMobileOpen(false);
        }}
        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs font-medium text-neutral-400 transition-colors hover:border-brand-500/40 hover:text-white"
        aria-label="Search documentation (Ctrl+K)"
      >
        <span className="flex items-center gap-2">
          <Search size={14} className="text-neutral-400" />
          <span>Search docs...</span>
        </span>
        <kbd className="hidden sm:inline-block rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-neutral-400">
          Ctrl+K
        </kbd>
      </button>

      {/* Docs Home Link */}
      <Link
        href="/docs"
        onClick={() => setIsMobileOpen(false)}
        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors ${
          pathname === "/docs"
            ? "bg-brand-500/10 text-brand-400 font-bold"
            : "text-neutral-300 hover:text-white"
        }`}
        aria-current={pathname === "/docs" ? "page" : undefined}
      >
        <FileText size={16} />
        <span>Documentation Home</span>
      </Link>

      {/* Navigation Groups */}
      <div className="space-y-6">
        {sections.map((section) => {
          const sectionPages = getPagesForSection(section.id);
          const Icon =
            (section.iconName && SECTION_ICONS[section.iconName]) || FileText;

          return (
            <div key={section.id} className="space-y-1.5">
              <div className="flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-wider text-neutral-400">
                <Icon size={13} className="text-brand-400/80" />
                <span>{section.title}</span>
              </div>

              <ul className="space-y-0.5 pl-2 border-l border-white/5 ml-3">
                {sectionPages.map((page) => {
                  const href = `/docs/${page.slug.join("/")}`;
                  const isActive = pathname === href;

                  return (
                    <li key={page.slug.join("/")}>
                      <Link
                        href={href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`block rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          isActive
                            ? "border-l-2 -ml-[9px] border-brand-500 bg-brand-500/10 text-brand-300 font-bold"
                            : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
                        }`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {page.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <DocSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Mobile Drawer Trigger Bar */}
      <div className="lg:hidden sticky top-16 z-30 flex items-center justify-between border-b border-white/10 bg-neutral-950/90 px-4 py-2.5 backdrop-blur-md">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-200"
        >
          <Menu size={15} />
          <span>Menu docs</span>
        </button>

        <button
          onClick={() => setIsSearchOpen(true)}
          className="p-1.5 text-neutral-400 hover:text-white"
          aria-label="Search docs"
        >
          <Search size={16} />
        </button>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Documentation navigation"
        className="hidden lg:block w-64 xl:w-72 shrink-0 border-r border-white/10 p-6 self-start sticky top-20 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain"
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex lg:hidden bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsMobileOpen(false)}
        >
          <div
            className="w-4/5 max-w-sm h-full bg-neutral-900 border-r border-white/10 p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <span className="text-sm font-bold text-white">Documentation</span>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
                aria-label="Close docs menu"
              >
                <X size={18} />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

