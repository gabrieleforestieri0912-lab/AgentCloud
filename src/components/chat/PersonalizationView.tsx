"use client";

import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
ArrowRight,
Blocks,
Plug,
Sparkles
} from "@/components/icons";
import Link from "next/link";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import MemoryPanel from "./MemoryPanel";

export type PersonalizationViewProps = {
 dict: Dictionary;
 /** Testi della memoria; `null` per gli ospiti, che non ne hanno una. */
 memoryCopy: ChatToolsCopy["memory"] | null;
};

export default function PersonalizationView({
 dict,
 memoryCopy,
}: PersonalizationViewProps) {
 return (
 <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-14 pb-6">
 <div className="mx-auto max-w-3xl space-y-4">
 <div className="flex items-start gap-3">
 <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-hair bg-brand-500/15">
 <Sparkles size={18} className="text-brand-300" />
 </span>
 <div className="min-w-0">
 <h2 className="text-xl font-bold text-[var(--ink)] mb-1">{dict.dashboardShell.navPersonalization}</h2>
 </div>
 </div>
 <div className="space-y-2">
 {[
 { href: "/dashboard/connections", label: dict.dashboardShell.navConnections, icon: Plug },
 { href: "/skills", label: dict.dashboardShell.navSkills, icon: Sparkles },
 { href: "/plugins", label: dict.dashboardShell.navPlugins, icon: Blocks },
 ].map(({ href, label, icon: Icon }) => (
 <Link
 key={href}
 href={href}
 className="flex items-center gap-3 rounded-xl border border-line-hair surface-sunken-50 px-4 py-3 transition-colors hover:surface-hover-sunken hover:border-line-hover"
 >
 <Icon size={16} className="shrink-0 text-[var(--ink-muted)]" />
 <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--ink)]">{label}</span>
 <ArrowRight size={14} className="text-neutral-600 shrink-0" />
 </Link>
 ))}
 </div>
 {memoryCopy && <MemoryPanel copy={memoryCopy} />}
 </div>
 </div>
 );
}
