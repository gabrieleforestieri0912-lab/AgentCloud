"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, FolderGit2, KeyRound, Plug, RefreshCw, ShieldCheck, Trash2 } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type {
  DesktopBridge,
  DesktopFolderWorkspace,
  DesktopLinkedFolder,
  DesktopMcpServer,
  DesktopPermissionMode,
  DesktopPermissionRule,
  DesktopPermissionState,
} from "@/types/desktop";
import { iconBtn } from "./shared";

type Copy = ChatToolsCopy["env"];

const input =
  "h-8 min-w-0 rounded-lg border border-line bg-transparent px-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brand)]";
const smallBtn =
  "h-8 shrink-0 rounded-lg border border-line px-2.5 text-xs font-semibold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-40";

function Section({ icon: Icon, title, children }: { icon: typeof Plug; title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-line px-3 py-3">
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        <Icon size={13} aria-hidden="true" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function StatusDot({ status, copy }: { status: string; copy: Copy }) {
  const tone =
    status === "connected" ? "bg-emerald-500" : status === "error" ? "bg-red-500" : status === "connecting" ? "bg-amber-500" : "bg-neutral-400";
  const label =
    status === "connected" ? copy.connected : status === "error" ? copy.error : status === "connecting" ? copy.connecting : copy.disconnected;
  return (
    <span className="flex shrink-0 items-center gap-1 text-[11px] text-[var(--ink-muted)]">
      <span className={`h-1.5 w-1.5 rounded-full ${tone}`} aria-hidden="true" />
      {label}
    </span>
  );
}

// ── Permessi ────────────────────────────────────────────────────────────────

export function PermissionModeSelect({
  bridge,
  copy,
  compact = false,
}: {
  bridge: NonNullable<DesktopBridge["permissions"]>;
  copy: Copy;
  compact?: boolean;
}) {
  const [state, setState] = useState<DesktopPermissionState | null>(null);
  useEffect(() => {
    void bridge.get().then(setState);
    return bridge.onState(setState);
  }, [bridge]);
  if (!state) return null;
  const modes: Array<[DesktopPermissionMode, string, string]> = [
    ["ask", copy.modeAsk, copy.modeAskHint],
    ["auto_edits", copy.modeAutoEdits, copy.modeAutoEditsHint],
    ["full_auto", copy.modeFullAuto, copy.modeFullAutoHint],
  ];
  const set = (mode: DesktopPermissionMode) => void bridge.setMode(mode).then(setState);
  if (compact) {
    return (
      <select
        value={state.mode}
        onChange={(e) => set(e.target.value as DesktopPermissionMode)}
        aria-label={copy.permissions}
        title={modes.find((m) => m[0] === state.mode)?.[2]}
        className="h-7 rounded-md border border-line bg-transparent px-1.5 text-[11px] font-semibold text-[var(--ink)]"
      >
        {modes.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <div role="radiogroup" aria-label={copy.permissions} className="grid gap-1.5">
      {modes.map(([id, label, hint]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={state.mode === id}
          onClick={() => set(id)}
          className={`rounded-lg border px-2.5 py-2 text-start transition-colors ${
            state.mode === id ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-line hover:surface-tint-soft-hover"
          }`}
        >
          <span className="block text-xs font-semibold text-[var(--ink)]">{label}</span>
          <span className="block text-[11px] text-[var(--ink-muted)]">{hint}</span>
        </button>
      ))}
    </div>
  );
}

function RulesEditor({
  bridge,
  copy,
  folderId,
}: {
  bridge: NonNullable<DesktopBridge["permissions"]>;
  copy: Copy;
  folderId: string | null;
}) {
  const [rules, setRules] = useState<DesktopPermissionRule[]>([]);
  const [kind, setKind] = useState<DesktopPermissionRule["kind"]>("command");
  const [effect, setEffect] = useState<DesktopPermissionRule["effect"]>("allow");
  const [pattern, setPattern] = useState("");
  const [scoped, setScoped] = useState(Boolean(folderId));

  useEffect(() => {
    void bridge.get().then((s) => setRules(s.rules));
    return bridge.onState((s) => setRules(s.rules));
  }, [bridge]);

  const kindLabel: Record<DesktopPermissionRule["kind"], string> = {
    command: copy.ruleCommand,
    domain: copy.ruleDomain,
    write: copy.ruleWrite,
    mcp: copy.ruleMcp,
  };

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!pattern.trim()) return;
    const next = await bridge.addRule({ kind, effect, pattern: pattern.trim(), folderId: scoped ? folderId : null });
    setRules(next.rules);
    setPattern("");
  }

  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[11px] font-semibold text-[var(--ink-muted)]">{copy.rules}</p>
      {rules.length === 0 ? (
        <p className="text-xs text-[var(--ink-faint)]">{copy.rulesEmpty}</p>
      ) : (
        <ul className="mb-2 space-y-1">
          {rules.map((r) => (
            <li key={r.id} className="flex items-center gap-2 rounded-md surface-tint-soft px-2 py-1 text-xs">
              <span className={`shrink-0 font-semibold ${r.effect === "deny" ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}`}>
                {r.effect === "deny" ? copy.deny : copy.allow}
              </span>
              <span className="shrink-0 text-[var(--ink-muted)]">{kindLabel[r.kind]}</span>
              <code className="min-w-0 flex-1 truncate text-[var(--ink)]">{r.pattern}</code>
              <span className="shrink-0 text-[10px] text-[var(--ink-faint)]">{r.folderId ? copy.thisProject : copy.everywhere}</span>
              <button
                type="button"
                onClick={() => void bridge.removeRule(r.id).then((s) => setRules(s.rules))}
                aria-label={copy.remove}
                title={copy.remove}
                className={iconBtn}
              >
                <Trash2 size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="flex flex-wrap gap-1.5">
        <select value={effect} onChange={(e) => setEffect(e.target.value as "allow" | "deny")} aria-label={copy.rules} className={input}>
          <option value="allow">{copy.allow}</option>
          <option value="deny">{copy.deny}</option>
        </select>
        <select value={kind} onChange={(e) => setKind(e.target.value as DesktopPermissionRule["kind"])} aria-label={copy.ruleCommand} className={input}>
          {(Object.keys(kindLabel) as DesktopPermissionRule["kind"][]).map((k) => (
            <option key={k} value={k}>
              {kindLabel[k]}
            </option>
          ))}
        </select>
        <input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder={copy.rulePattern} aria-label={copy.rulePattern} className={`${input} flex-1`} />
        {folderId && (
          <select value={scoped ? "p" : "g"} onChange={(e) => setScoped(e.target.value === "p")} aria-label={copy.thisProject} className={input}>
            <option value="p">{copy.thisProject}</option>
            <option value="g">{copy.everywhere}</option>
          </select>
        )}
        <button type="submit" disabled={!pattern.trim()} className={smallBtn}>
          {copy.add}
        </button>
      </form>
    </div>
  );
}

// ── Cartella e sandbox ──────────────────────────────────────────────────────

function FolderSection({
  folders,
  folder,
  copy,
}: {
  folders: NonNullable<DesktopBridge["folders"]>;
  folder: DesktopLinkedFolder;
  copy: Copy;
}) {
  const [ws, setWs] = useState<DesktopFolderWorkspace | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(() => {
    void folders.workspace?.(folder.id).then(setWs, () => setWs(null));
  }, [folders, folder.id]);
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [refresh]);

  if (!folders.workspace) return <p className="text-xs text-[var(--ink-muted)]">{folder.name}</p>;
  const setMode = async (mode: "direct" | "sandbox") => {
    setError("");
    try {
      await folders.setMode?.(folder.id, mode);
    } catch {
      setError(copy.sandboxNeedsGit);
    }
    refresh();
  };

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]">
        {folder.name}
        {folder.branch && <span className="rounded surface-tint-soft px-1.5 text-[10px] font-medium text-[var(--ink-muted)]">{folder.branch}</span>}
      </p>
      {ws && (
        <>
          <div role="radiogroup" aria-label={copy.folder} className="flex gap-1">
            {(["direct", "sandbox"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={ws.mode === m}
                disabled={m === "sandbox" && !ws.git}
                title={m === "sandbox" && !ws.git ? copy.sandboxNeedsGit : undefined}
                onClick={() => void setMode(m)}
                className={`h-7 rounded-md border px-2.5 text-xs font-semibold disabled:opacity-40 ${
                  ws.mode === m ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]" : "border-line text-[var(--ink-muted)]"
                }`}
              >
                {m === "direct" ? copy.modeDirect : copy.modeSandbox}
              </button>
            ))}
          </div>
          {ws.mode === "sandbox" && <p className="text-[11px] text-[var(--ink-muted)]">{copy.sandboxHint}</p>}
          {error && <p className="text-[11px] text-red-500">{error}</p>}
          {(ws.mode === "sandbox" || ws.changes.length > 0) && (
            <div className="rounded-lg surface-tint-soft p-2">
              <p className="text-xs font-semibold text-[var(--ink)]">
                {ws.changes.length ? copy.changes.replace("{n}", String(ws.changes.length)) : copy.noChanges}
              </p>
              {ws.changes.length > 0 && (
                <>
                  <pre className="mt-1 max-h-28 overflow-auto font-mono text-[11px] text-[var(--ink-muted)]">{ws.changes.join("\n")}</pre>
                  <div className="mt-1.5 flex gap-1.5">
                    <button type="button" className={smallBtn} onClick={() => void folders.apply?.(folder.id).then(refresh)}>
                      {copy.applyAll}
                    </button>
                    <button type="button" className={smallBtn} onClick={() => void folders.discard?.(folder.id).then(refresh)}>
                      {copy.discard}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
          <p className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
            <FileText size={11} aria-hidden="true" />
            {ws.instructions ? copy.instructions.replace("{file}", ws.instructions) : copy.noInstructions}
          </p>
        </>
      )}
    </div>
  );
}

// ── Variabili d'ambiente (vault cifrato) ────────────────────────────────────

function EnvSection({ env, scope, copy }: { env: NonNullable<DesktopBridge["env"]>; scope: string; copy: Copy }) {
  const [names, setNames] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const refresh = useCallback(() => void env.list(scope).then(setNames), [env, scope]);
  useEffect(refresh, [refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const result = await env.set(scope, name.trim(), value);
    if (!result.ok) {
      setError(result.error === "no_encryption" ? copy.envNoEncryption : copy.error);
      return;
    }
    setError("");
    setName("");
    setValue("");
    refresh();
  }

  return (
    <>
      <p className="mb-2 text-[11px] text-[var(--ink-muted)]">{copy.envHint}</p>
      {names.length === 0 ? (
        <p className="mb-2 text-xs text-[var(--ink-faint)]">{copy.envEmpty}</p>
      ) : (
        <ul className="mb-2 space-y-1">
          {names.map((n) => (
            <li key={n} className="flex items-center gap-2 rounded-md surface-tint-soft px-2 py-1 text-xs">
              <code className="flex-1 truncate text-[var(--ink)]">{n}</code>
              <span className="text-[var(--ink-faint)]">••••••</span>
              <button type="button" onClick={() => void env.remove(scope, n).then(refresh)} aria-label={copy.remove} title={copy.remove} className={iconBtn}>
                <Trash2 size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="flex gap-1.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value.replace(/[^A-Za-z0-9_]/g, "").toUpperCase())}
          placeholder={copy.envName}
          aria-label={copy.envName}
          className={`${input} w-32 font-mono`}
        />
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={copy.envValue}
          aria-label={copy.envValue}
          autoComplete="off"
          className={`${input} flex-1`}
        />
        <button type="submit" disabled={!name || !value} className={smallBtn}>
          {copy.add}
        </button>
      </form>
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </>
  );
}

// ── Connettori ──────────────────────────────────────────────────────────────

type RemoteServer = {
  id: string;
  name: string;
  connected: boolean;
  status: string | null;
  error: string | null;
  tools: Array<{ name: string; description: string; write: boolean; enabled: boolean }>;
};

function RemoteConnectors({ copy }: { copy: Copy }) {
  const [servers, setServers] = useState<RemoteServer[] | null>(null);
  const refresh = useCallback(() => {
    void fetch("/api/mcp/servers", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { servers?: RemoteServer[] }) => setServers((d.servers ?? []).filter((s) => s.connected || s.status)))
      .catch(() => setServers([]));
  }, []);
  useEffect(refresh, [refresh]);

  async function setTools(server: RemoteServer, enabledTools: string[]) {
    await fetch("/api/mcp/tools", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serverId: server.id, enabledTools }),
    });
    refresh();
  }

  if (!servers) return null;
  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between">
        <p className="text-[11px] font-semibold text-[var(--ink-muted)]">{copy.remote}</p>
        <Link href="/dashboard/connections" className="text-[11px] font-semibold text-[var(--brand)] hover:underline">
          {copy.manage}
        </Link>
      </div>
      {servers.length === 0 && <p className="text-xs text-[var(--ink-faint)]">{copy.noRemote}</p>}
      <ul className="space-y-1.5">
        {servers.map((s) => {
          const enabled = s.tools.filter((t) => t.enabled).map((t) => t.name);
          return (
            <li key={s.id} className="rounded-lg border border-line p-2">
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--ink)]">{s.name}</span>
                <StatusDot status={s.error ? "error" : s.connected ? "connected" : "disconnected"} copy={copy} />
                <input
                  type="checkbox"
                  checked={enabled.length > 0}
                  onChange={(e) => void setTools(s, e.target.checked ? s.tools.filter((t) => !t.write).map((t) => t.name) : [])}
                  aria-label={s.name}
                />
              </div>
              {s.tools.length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-[11px] text-[var(--ink-muted)]">{copy.tools.replace("{n}", String(s.tools.length))}</summary>
                  <ul className="mt-1 space-y-0.5">
                    {s.tools.map((t) => (
                      <li key={t.name}>
                        <label className="flex items-center gap-1.5 text-[11px] text-[var(--ink)]">
                          <input
                            type="checkbox"
                            checked={t.enabled}
                            onChange={(e) =>
                              void setTools(s, e.target.checked ? [...enabled, t.name] : enabled.filter((n) => n !== t.name))
                            }
                          />
                          <code className="truncate">{t.name}</code>
                          {t.write && <span className="text-amber-600">✎</span>}
                        </label>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LocalConnectors({ mcp, env, copy }: { mcp: NonNullable<DesktopBridge["mcp"]>; env: DesktopBridge["env"]; copy: Copy }) {
  const [servers, setServers] = useState<DesktopMcpServer[]>([]);
  const [name, setName] = useState("");
  const [command, setCommand] = useState("");
  useEffect(() => {
    void mcp.state().then(setServers);
    return mcp.onState(setServers);
  }, [mcp]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    // Comando e argomenti separati sugli spazi (le virgolette tengono insieme un argomento).
    const parts = command.match(/"[^"]*"|'[^']*'|\S+/g)?.map((p) => p.replace(/^["']|["']$/g, "")) ?? [];
    if (!name.trim() || parts.length === 0) return;
    const result = await mcp.add({ name: name.trim(), command: parts[0], args: parts.slice(1) });
    if (result.ok) {
      setName("");
      setCommand("");
    }
  }

  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold text-[var(--ink-muted)]">{copy.localServers}</p>
      <p className="mb-1.5 text-[11px] text-[var(--ink-faint)]">{copy.localHint}</p>
      <ul className="mb-2 space-y-1.5">
        {servers.map((s) => (
          <li key={s.id} className="rounded-lg border border-line p-2">
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--ink)]" title={s.command}>
                {s.name}
              </span>
              <StatusDot status={s.status} copy={copy} />
              <button type="button" onClick={() => void mcp.reconnect(s.id)} aria-label={copy.reconnect} title={copy.reconnect} className={iconBtn}>
                <RefreshCw size={12} />
              </button>
              <input type="checkbox" checked={s.enabled} onChange={(e) => void mcp.setEnabled(s.id, e.target.checked)} aria-label={s.name} />
              <button type="button" onClick={() => void mcp.remove(s.id)} aria-label={copy.remove} title={copy.remove} className={iconBtn}>
                <Trash2 size={12} />
              </button>
            </div>
            <code className="block truncate text-[10px] text-[var(--ink-faint)]">{s.command}</code>
            {s.error && <p className="text-[11px] text-red-500">{s.error}</p>}
            {s.tools.length > 0 && (
              <details className="mt-1">
                <summary className="cursor-pointer text-[11px] text-[var(--ink-muted)]">{copy.tools.replace("{n}", String(s.tools.length))}</summary>
                <ul className="mt-1 space-y-0.5">
                  {s.tools.map((t) => (
                    <li key={t.name}>
                      <label className="flex items-center gap-1.5 text-[11px] text-[var(--ink)]" title={t.description}>
                        <input type="checkbox" checked={t.enabled} onChange={(e) => void mcp.setToolEnabled(s.id, t.name, e.target.checked)} />
                        <code className="truncate">{t.name}</code>
                      </label>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {env && (
              <details className="mt-1">
                <summary className="cursor-pointer text-[11px] text-[var(--ink-muted)]">{copy.envVars}</summary>
                <div className="mt-1">
                  <EnvSection env={env} scope={`mcp:${s.id}`} copy={copy} />
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex flex-wrap gap-1.5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={copy.serverName} aria-label={copy.serverName} className={`${input} w-28`} />
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder={copy.serverCommand}
          aria-label={copy.serverCommand}
          className={`${input} flex-1 font-mono`}
        />
        <button type="submit" disabled={!name.trim() || !command.trim()} className={smallBtn}>
          {copy.addServer}
        </button>
      </form>
    </div>
  );
}

/**
 * Scheda "Ambiente & Connettori": permessi (modalità e regole), cartella di
 * lavoro (diretta o sandbox), variabili cifrate e connettori MCP (remoti
 * del web app e locali dell'app desktop).
 */
export default function EnvironmentView({
  desktop,
  folder,
  isAuthenticated,
  copy,
}: {
  desktop: DesktopBridge | null;
  folder: DesktopLinkedFolder | null;
  isAuthenticated: boolean;
  copy: Copy;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {desktop?.permissions && (
        <Section icon={ShieldCheck} title={copy.permissions}>
          <PermissionModeSelect bridge={desktop.permissions} copy={copy} />
          <RulesEditor bridge={desktop.permissions} copy={copy} folderId={folder?.id ?? null} />
        </Section>
      )}
      <Section icon={FolderGit2} title={copy.folder}>
        {desktop?.folders && folder ? (
          <FolderSection folders={desktop.folders} folder={folder} copy={copy} />
        ) : (
          <p className="text-xs text-[var(--ink-muted)]">{copy.noFolder}</p>
        )}
      </Section>
      {desktop?.env && (
        <Section icon={KeyRound} title={copy.envVars}>
          <EnvSection env={desktop.env} scope={folder?.id ?? "global"} copy={copy} />
        </Section>
      )}
      <Section icon={Plug} title={copy.connectors}>
        {isAuthenticated && <RemoteConnectors copy={copy} />}
        {desktop?.mcp ? (
          <LocalConnectors mcp={desktop.mcp} env={desktop.env} copy={copy} />
        ) : (
          <p className="text-[11px] text-[var(--ink-faint)]">
            {copy.localServers}: {copy.desktopOnly}
          </p>
        )}
      </Section>
    </div>
  );
}
