"use client";

/**
 * Command Center (anteprima): sidebar con selettore progetti e sezioni del
 * progetto scelto. URL: /command-center/<progetto>/<sezione>, /command-center/new.
 * Vive nel layout, così lo stato resta tra una sezione e l'altra.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity as ActivityIcon,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Coins,
  Earth,
  Globe,
  Inbox,
  LayoutGrid,
  Palette,
  Plus,
  Users,
  X,
} from "@/components/icons";
import DesktopNavButtons from "@/components/DesktopNavButtons";
import Dock, { type DockItem } from "@/components/Dock";
import { useLanguage } from "@/components/LanguageProvider";
import { ccLang, commandCenterCopy, type CommandCenterCopy } from "@/lib/i18n/command-center";
import { StoreProvider, useStore } from "./store";
import OverviewView from "./OverviewView";
import InboxView from "./InboxView";
import CalendarView from "./CalendarView";
import SiteView from "./SiteView";
import VisitorsView from "./VisitorsView";
import AgentsView from "./AgentsView";
import SettingsView from "./SettingsView";
import NewProjectView from "./NewProjectView";

const VIEWS = ["overview", "inbox", "calendar", "site", "visitors", "agents", "settings"] as const;
type View = (typeof VIEWS)[number];

const noop = () => () => {};

export default function CommandCenterShell() {
  const { locale } = useLanguage();
  // I dati dimostrativi dipendono da ora e fuso del browser: si disegnano solo sul client.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [start] = useState(() => Date.now());
  const lang = ccLang(locale);
  if (!mounted) return <div className="min-h-dvh bg-[#f7f8fa]" />;
  return (
    <StoreProvider key={lang} lang={lang} start={start}>
      <Frame copy={commandCenterCopy(locale)} />
    </StoreProvider>
  );
}

function Frame({ copy }: { copy: CommandCenterCopy }) {
  const pathname = usePathname();
  const { data } = useStore();
  const [, first, second] = pathname.split("/").filter(Boolean);
  const isNew = first === "new";
  const project = data.projects.find((p) => p.id === first) ?? data.projects[0];
  const view: View = (VIEWS as readonly string[]).includes(second ?? "") ? (second as View) : "overview";

  return (
    <div className="cc-root min-h-dvh bg-[#f7f8fa] text-zinc-900 antialiased">
      <CcStyles />
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:px-8">
          <DesktopNavButtons />
          <Link href="/" className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-brand-500" aria-label="AgentCloud">
            <Image src="/agentcloud.png" alt="" width={22} height={22} />
            <span className="hidden text-[15px] font-semibold tracking-tight md:inline">AgentCloud</span>
          </Link>
          <span className="text-zinc-300" aria-hidden>/</span>
          <div className="w-52 min-w-0 sm:w-60">
            <ProjectSwitcher copy={copy} projectId={isNew ? null : project.id} />
          </div>
          {!isNew && (
            <h1 className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
              <span className="text-zinc-300" aria-hidden>/</span>
              <span className="truncate text-zinc-500">{copy.nav[view]}</span>
            </h1>
          )}
          {isNew && <h1 className="hidden text-sm font-semibold sm:block">{copy.create.title}</h1>}
          <span className="ml-auto hidden rounded-full border border-dashed border-zinc-300 px-2.5 py-0.5 text-[11px] text-zinc-500 lg:inline">{copy.nav.preview}</span>
        </header>
        {/* Spazio in fondo per il dock, che resta sopra il contenuto. */}
        <main className="flex-1 px-4 pb-32 pt-6 lg:px-8 lg:pt-8">
          {isNew ? (
            <NewProjectView copy={copy} />
          ) : (
            <div key={project.id + view} className="cc-enter">
              {view === "overview" && <OverviewView copy={copy} project={project} />}
              {view === "inbox" && <InboxView copy={copy} project={project} />}
              {view === "calendar" && <CalendarView copy={copy} project={project} />}
              {view === "site" && <SiteView copy={copy} project={project} />}
              {view === "visitors" && <VisitorsView copy={copy} project={project} />}
              {view === "agents" && <AgentsView copy={copy} project={project} />}
              {view === "settings" && <SettingsView copy={copy} project={project} />}
            </div>
          )}
        </main>
      </div>
      <ProjectDock copy={copy} projectId={isNew ? null : project.id} view={isNew ? null : view} />
      <Toast copy={copy} />
    </div>
  );
}

/** Colori delle piastrelle: una per sezione, come le app nel Dock del Mac. */
const TINT: Record<View | "runs" | "costs" | "new", readonly [string, string]> = {
  overview: ["#5b9dff", "#1f5fe0"],
  inbox: ["#a48bff", "#5b3fd6"],
  calendar: ["#ff7a6b", "#e0352a"],
  site: ["#3fe0c5", "#0c9488"],
  visitors: ["#56c8ff", "#0a74c9"],
  agents: ["#ffb35a", "#e5770b"],
  settings: ["#ff7eb6", "#d9306f"],
  runs: ["#6b7280", "#2f343d"],
  costs: ["#e2b765", "#a86b0c"],
  new: ["#b9bec7", "#6b7280"],
};

function ProjectDock({ copy, projectId, view }: { copy: CommandCenterCopy; projectId: string | null; view: View | null }) {
  const { data } = useStore();
  const pathname = usePathname();
  const pid = projectId ?? data.projects[0]?.id;
  const pending = data.inbox.filter((m) => m.projectId === pid && ((m.draft && m.status === "pending") || !m.read)).length;
  const at = (id: View, icon: DockItem["icon"], badge?: number): DockItem => ({
    href: `/command-center/${pid}/${id}`,
    label: copy.nav[id],
    icon,
    tint: TINT[id],
    active: view === id,
    badge,
  });
  const groups: DockItem[][] = [
    [at("overview", LayoutGrid), at("inbox", Inbox, pending), at("calendar", CalendarDays)],
    [at("site", Globe), at("visitors", Earth), at("agents", Users), at("settings", Palette)],
    [
      { href: "/dashboard/runs", label: copy.nav.runs, icon: ActivityIcon, tint: TINT.runs },
      { href: "/dashboard/costs", label: copy.nav.costs, icon: Coins, tint: TINT.costs },
    ],
    [{ href: "/command-center/new", label: copy.nav.newProject, icon: Plus, tint: TINT.new, active: pathname === "/command-center/new" }],
  ];
  return <Dock groups={groups} label={copy.nav.projects} />;
}

function ProjectSwitcher({ copy, projectId }: { copy: CommandCenterCopy; projectId: string | null }) {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = data.projects.find((p) => p.id === projectId);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold text-fixed-white"
          style={{ background: current?.color ?? "#a1a1aa" }}
          aria-hidden
        >
          {(current?.name ?? "+").charAt(0)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] leading-tight text-zinc-400">{copy.nav.projects}</span>
          <span className="block truncate text-sm font-medium leading-tight">{current?.name ?? copy.nav.newProject}</span>
        </span>
        <ChevronsUpDown size={14} className="text-zinc-400" />
      </button>
      {open && (
        <div role="listbox" aria-label={copy.nav.projects} className="cc-pop absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-lg shadow-zinc-950/10">
          {data.projects.map((p) => (
            <Link
              key={p.id}
              role="option"
              aria-selected={p.id === projectId}
              href={`/command-center/${p.id}/overview`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100"
            >
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: p.color }} aria-hidden />
              <span className="flex-1 truncate">{p.name}</span>
              {p.id === projectId && <Check size={14} className="text-brand-500" />}
            </Link>
          ))}
          <div className="my-1 h-px bg-zinc-100" />
          <Link href="/command-center/new" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">
            <Plus size={14} className="text-zinc-500" />
            {copy.nav.newProject}
          </Link>
        </div>
      )}
    </div>
  );
}

function Toast({ copy }: { copy: CommandCenterCopy }) {
  const { toast, dismissToast } = useStore();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismissToast, 3500);
    return () => clearTimeout(t);
  }, [toast, dismissToast]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-28 left-1/2 z-[60] lg:bottom-32 -translate-x-1/2">
      {toast && (
        <div key={toast.id} className="cc-toast pointer-events-auto flex items-center gap-3 rounded-lg bg-zinc-950 py-2 pl-3.5 pr-2 text-sm text-fixed-white shadow-xl shadow-zinc-950/20">
          <Check size={15} className="text-[#4ade80]" />
          {toast.text}
          <button type="button" onClick={dismissToast} aria-label={copy.toastClose} className="rounded p-1 text-zinc-400 hover:text-zinc-100">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Micro-interazioni del Command Center, spente con prefers-reduced-motion. */
function CcStyles() {
  return (
    <style>{`
      @keyframes cc-enter { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
      @keyframes cc-pop { from { opacity: 0; transform: translateY(-4px) scale(.98) } to { opacity: 1; transform: none } }
      @keyframes cc-toast { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
      @keyframes cc-pulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
      @keyframes cc-row { from { opacity: 0; transform: translateY(-6px); background: #eef4ff } to { opacity: 1; transform: none; background: transparent } }
      .cc-enter { animation: cc-enter .22s ease-out both }
      .cc-pop { animation: cc-pop .14s ease-out both; transform-origin: top }
      .cc-toast { animation: cc-toast .2s ease-out both }
      .cc-pulse { animation: cc-pulse 1.6s ease-in-out infinite }
      .cc-row { animation: cc-row .6s ease-out both }
      @media (prefers-reduced-motion: reduce) { .cc-enter,.cc-pop,.cc-toast,.cc-pulse,.cc-row { animation: none } }
    `}</style>
  );
}
