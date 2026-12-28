"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  ChevronRight,
  Cpu,
  DiffIcon,
  EyeOff,
  FolderGit2,
  GitBranch,
  GripVertical,
  Plug,
  Power,
  SquareTerminal,
} from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { sandboxClient, type SandboxStatus } from "@/lib/workspace/sandbox-client";
import { useSandboxCommands } from "@/lib/workspace/sandbox-terminal";
import { isSubagentActive, useConversationSubagents } from "@/lib/workspace/subagents";
import type { DesktopLinkedFolder } from "@/types/desktop";
import { ContextBreakdown } from "../ContextMeter";
import type { ContextUsage } from "../context-compaction";
import { liveCommands } from "./BackgroundView";
import { sandboxStateLabel } from "./SandboxTerminalView";
import {
  SUMMARY_LAYOUT_KEY,
  moveSection,
  parseLayout,
  resetLayout,
  toggleHidden,
  type SummaryLayout,
  type SummarySectionId,
} from "./summary-sections";
import type { WorkspaceTab } from "./WorkspacePanel";

// ── Layout salvato nel browser ───────────────────────────────────────────────

const layoutListeners = new Set<() => void>();
let layoutRaw: string | null | undefined;

function readLayoutRaw(): string | null {
  if (layoutRaw === undefined) {
    try {
      layoutRaw = window.localStorage.getItem(SUMMARY_LAYOUT_KEY);
    } catch {
      layoutRaw = null;
    }
  }
  return layoutRaw;
}

function writeLayout(layout: SummaryLayout): void {
  layoutRaw = JSON.stringify(layout);
  try {
    window.localStorage.setItem(SUMMARY_LAYOUT_KEY, layoutRaw);
  } catch {
    // archiviazione piena o negata: vale per questa sessione
  }
  for (const l of layoutListeners) l();
}

function useSummaryLayout(): [SummaryLayout, (next: SummaryLayout) => void] {
  const raw = useSyncExternalStore(
    (l) => {
      layoutListeners.add(l);
      return () => layoutListeners.delete(l);
    },
    readLayoutRaw,
    () => null,
  );
  return [parseLayout(raw), writeLayout];
}

// ── Connettori collegati ─────────────────────────────────────────────────────

type Provider = { provider: string; status?: string };

function useConnectedProviders(enabled: boolean): Provider[] | null {
  const [providers, setProviders] = useState<Provider[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetch("/api/integrations/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { providers: [] }))
      .then((d: { providers?: Provider[] }) => alive && setProviders(d.providers ?? []))
      .catch(() => alive && setProviders([]));
    return () => {
      alive = false;
    };
  }, [enabled]);
  return enabled ? providers : [];
}

const providerName = (id: string) => id.replace(/[-_]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

// ── Barra ────────────────────────────────────────────────────────────────────

/**
 * Barra "Riepilogo" a destra della chat (come la colonna della scheda Code di
 * Claude): Contesto, Ambiente, Attività in background, Connettori, Modifiche. Le
 * sezioni si trascinano per riordinarle e si nascondono; l'ordine resta nel
 * browser.
 */
export default function SummarySidebar({
  copy,
  conversationId,
  chatId,
  isAuthenticated,
  sandboxStatus,
  totals,
  folder,
  onOpenPanel,
  context,
  showClass,
}: {
  copy: ChatToolsCopy;
  conversationId: string | null;
  /** Conversazione aperta: i subagenti mostrati sono i suoi. */
  chatId: string | null;
  isAuthenticated: boolean;
  sandboxStatus: SandboxStatus | null;
  totals: { added: number; removed: number; files: number };
  folder: DesktopLinkedFolder | null;
  onOpenPanel: (tab: WorkspaceTab) => void;
  /** Contesto della conversazione aperta (assente senza conversazione). */
  context?: { usage: ContextUsage; locale: string; compacting: boolean; onCompact: () => void };
  /** Da che larghezza c'è posto: di più se accanto è aperto un altro pannello. */
  showClass: string;
}) {
  const [layout, setLayout] = useSummaryLayout();
  const [dragging, setDragging] = useState<SummarySectionId | null>(null);
  const [over, setOver] = useState<SummarySectionId | null>(null);
  const s = copy.summary;

  const visible = layout.order.filter((id) => !layout.hidden.includes(id));
  const titles: Record<SummarySectionId, string> = {
    context: s.context,
    environment: s.environment,
    background: s.background,
    connectors: s.connectors,
    changes: s.changes,
  };

  function drop(target: SummarySectionId) {
    if (dragging && dragging !== target) setLayout(moveSection(layout, dragging, layout.order.indexOf(target)));
    setDragging(null);
    setOver(null);
  }

  return (
    <aside aria-label={s.title} className={`hidden w-[18.5rem] shrink-0 flex-col overflow-y-auto border-s border-line pt-16 ${showClass}`}>
      <div className="flex-1 px-3 pb-4">
        {visible.map((id, index) => (
          <section
            key={id}
            aria-labelledby={`summary-${id}`}
            onDragOver={(e) => {
              if (!dragging) return;
              e.preventDefault();
              setOver(id);
            }}
            onDragLeave={() => setOver((o) => (o === id ? null : o))}
            onDrop={(e) => {
              e.preventDefault();
              drop(id);
            }}
            className={`group/section relative border-b border-line py-3 last:border-b-0 ${
              dragging === id ? "opacity-40" : ""
            } ${over === id && dragging !== id ? "before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:rounded-full before:bg-[var(--ink-muted)]" : ""}`}
          >
            <header className="mb-1.5 flex h-6 items-center gap-1">
              <span
                draggable
                onDragStart={(e) => {
                  setDragging(id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", id);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setOver(null);
                }}
                title={s.dragHandle}
                aria-hidden="true"
                className="-ms-1 flex h-6 w-4 cursor-grab items-center justify-center text-[var(--ink-muted)] opacity-0 transition-opacity group-hover/section:opacity-60 active:cursor-grabbing"
              >
                <GripVertical size={13} />
              </span>
              <h3 id={`summary-${id}`} className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[var(--ink)]">
                {titles[id]}
              </h3>
              <div className="flex items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover/section:opacity-100">
                <SectionButton label={s.moveUp} disabled={index === 0} onClick={() => setLayout(moveSection(layout, id, layout.order.indexOf(visible[index - 1])))}>
                  <ArrowUp size={12} />
                </SectionButton>
                <SectionButton
                  label={s.moveDown}
                  disabled={index === visible.length - 1}
                  onClick={() => setLayout(moveSection(layout, id, layout.order.indexOf(visible[index + 1])))}
                >
                  <ArrowDown size={12} />
                </SectionButton>
                <SectionButton label={s.hide} onClick={() => setLayout(toggleHidden(layout, id))}>
                  <EyeOff size={12} />
                </SectionButton>
              </div>
            </header>
            {id === "context" &&
              (context ? (
                <ContextBreakdown
                  usage={context.usage}
                  copy={copy.context}
                  locale={context.locale}
                  compacting={context.compacting}
                  onCompact={context.onCompact}
                />
              ) : (
                <p className="text-[13px] text-[var(--ink-muted)]">—</p>
              ))}
            {id === "environment" && (
              <EnvironmentSection copy={copy} status={sandboxStatus} folder={folder} conversationId={conversationId} onDetails={() => onOpenPanel("environment")} onFiles={() => onOpenPanel("files")} />
            )}
            {id === "background" && (
              <BackgroundSection copy={copy} conversationId={conversationId} chatId={chatId} onOpen={() => onOpenPanel("background")} />
            )}
            {id === "connectors" && <ConnectorsSection copy={copy} isAuthenticated={isAuthenticated} />}
            {id === "changes" && <ChangesSection copy={copy} totals={totals} onOpen={() => onOpenPanel("changes")} />}
          </section>
        ))}

        {(layout.hidden.length > 0 || layout.order.join() !== resetLayout().order.join()) && (
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer select-none py-1 text-[var(--ink-muted)] hover:text-[var(--ink)]">{s.customize}</summary>
            <div className="mt-1.5 space-y-1">
              {layout.hidden.length > 0 && <p className="text-[11px] text-[var(--ink-muted)]">{s.hiddenSections}</p>}
              {layout.hidden.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLayout(toggleHidden(layout, id))}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1 text-start text-[var(--ink)] hover:surface-tint-soft-hover"
                >
                  {titles[id]}
                  <span className="text-[11px] text-[var(--ink-muted)]">{s.show}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setLayout(resetLayout())}
                className="w-full rounded-md px-2 py-1 text-start text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
              >
                {s.reset}
              </button>
            </div>
          </details>
        )}
      </div>
    </aside>
  );
}

function SectionButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-6 w-6 items-center justify-center rounded text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function Row({ icon: Icon, children, action }: { icon: typeof Plug; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center gap-2.5 text-[13px] text-[var(--ink)]">
      <Icon size={15} strokeWidth={1.75} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {action}
    </div>
  );
}

function EnvironmentSection({
  copy,
  status,
  folder,
  conversationId,
  onDetails,
  onFiles,
}: {
  copy: ChatToolsCopy;
  status: SandboxStatus | null;
  folder: DesktopLinkedFolder | null;
  conversationId: string | null;
  onDetails: () => void;
  onFiles: () => void;
}) {
  const sandboxOn = status?.allowed;
  return (
    <div className="space-y-0.5">
      {sandboxOn && (
        <Row
          icon={Cpu}
          action={
            status?.state === "running" && conversationId ? (
              <button
                type="button"
                onClick={() => void sandboxClient.stop(conversationId).catch(() => {})}
                aria-label={copy.sandbox.turnOff}
                title={copy.sandbox.turnOff}
                className="flex h-6 w-6 items-center justify-center rounded text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
              >
                <Power size={12} />
              </button>
            ) : null
          }
        >
          {copy.summary.sandboxLabel}
          <span className="text-[var(--ink-muted)]"> · {sandboxStateLabel(status, copy.sandbox)}</span>
        </Row>
      )}
      {folder && (
        <>
          <button type="button" onClick={onFiles} title={copy.files.title} className="block w-full rounded-md text-start hover:surface-tint-faint">
            <Row icon={FolderGit2} action={<ChevronRight size={13} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />}>
              {folder.name}
            </Row>
          </button>
          {folder.branch && <Row icon={GitBranch}>{folder.branch}</Row>}
        </>
      )}
      {!sandboxOn && !folder && <p className="text-xs text-[var(--ink-muted)]">{copy.env.noFolder}</p>}
      <button type="button" onClick={onDetails} className="mt-1 text-[12px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
        {copy.summary.details}
      </button>
    </div>
  );
}

function BackgroundSection({
  copy,
  conversationId,
  chatId,
  onOpen,
}: {
  copy: ChatToolsCopy;
  conversationId: string | null;
  chatId: string | null;
  onOpen: () => void;
}) {
  const commands = liveCommands(useSandboxCommands(conversationId));
  const agents = useConversationSubagents(chatId).filter(isSubagentActive);
  if (commands.length === 0 && agents.length === 0) return <p className="text-xs text-[var(--ink-muted)]">{copy.summary.noBackground}</p>;
  return (
    <button type="button" onClick={onOpen} className="block w-full space-y-0.5 rounded-md text-start hover:surface-tint-faint">
      {commands.map((c) => (
        <Row key={c.id} icon={SquareTerminal}>
          <code className="font-mono text-[12px]">{c.command}</code>
        </Row>
      ))}
      {agents.map((a) => (
        <Row key={a.id} icon={Bot}>
          {a.title}
        </Row>
      ))}
    </button>
  );
}

function ConnectorsSection({ copy, isAuthenticated }: { copy: ChatToolsCopy; isAuthenticated: boolean }) {
  const providers = useConnectedProviders(isAuthenticated);
  const connected = (providers ?? []).filter((p) => p.status === "connected");
  return (
    <div className="space-y-0.5">
      {connected.slice(0, 6).map((p) => (
        <Row key={p.provider} icon={Plug} action={<span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />}>
          {providerName(p.provider)}
        </Row>
      ))}
      <Link href="/dashboard/connections" className="mt-1 inline-block text-[12px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
        {connected.length > 0 ? copy.env.manage : copy.env.noRemote}
      </Link>
    </div>
  );
}

function ChangesSection({ copy, totals, onOpen }: { copy: ChatToolsCopy; totals: { added: number; removed: number; files: number }; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-2.5 rounded-md text-start text-[13px] hover:surface-tint-faint">
      <DiffIcon size={15} strokeWidth={1.75} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
      {totals.files === 0 ? (
        <span className="text-[var(--ink-muted)]">{copy.summary.noChanges}</span>
      ) : (
        <span className="flex items-center gap-2 font-mono text-[12px] font-semibold tabular-nums">
          <span className="text-emerald-400">+{totals.added}</span>
          <span className="text-red-400">−{totals.removed}</span>
        </span>
      )}
    </button>
  );
}
