"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Folder, Play, Square } from "@/components/icons";

import type { Locale } from "@/lib/i18n/constants";
import { commandLine, serverFromPackage, serverRuns, serversFromLaunch, startServer, stopServer, type DevServer } from "@/lib/workspace/dev-servers";
import { listFolder, readFolderFile } from "@/lib/workspace/folder-files";
import type { DesktopFoldersBridge, DesktopLinkedFolder, DesktopTerminalBridge } from "@/types/desktop";
import { DEV_SERVERS_COPY } from "./dev-servers-copy";
import { iconBtn } from "./shared";

const LIST_FILE = ".claude/launch.json";
const NO_RUNS = {};

async function findServers(folders: DesktopFoldersBridge, id: string): Promise<DevServer[]> {
  const listed = serversFromLaunch((await readFolderFile(folders, id, LIST_FILE)).content);
  if (listed.length) return listed;
  const [pkg, root] = await Promise.all([readFolderFile(folders, id, "package.json"), listFolder(folders, id, "")]);
  return serverFromPackage(pkg.content, root.entries.map((e) => e.name));
}

/** Pagina iniziale del browser: i server del progetto collegato, da avviare con un clic. */
export default function DevServers({
  folders,
  terminal,
  windows,
  folder,
  folderLabel,
  onPickFolder,
  locale,
  stopLabel,
  onOpenUrl,
}: {
  folders: DesktopFoldersBridge;
  terminal: DesktopTerminalBridge;
  windows: boolean;
  folder: DesktopLinkedFolder | null;
  folderLabel: string;
  onPickFolder: () => void;
  locale: Locale;
  stopLabel: string;
  onOpenUrl: (url: string) => void;
}) {
  const copy = DEV_SERVERS_COPY[locale];
  const folderId = folder?.id ?? null;
  const [servers, setServers] = useState<DevServer[] | null>(null);
  const runs = useSyncExternalStore(serverRuns.subscribe, serverRuns.get, () => NO_RUNS as ReturnType<typeof serverRuns.get>);

  useEffect(() => {
    if (!folderId) return;
    let alive = true;
    findServers(folders, folderId)
      .catch(() => [])
      .then((found) => alive && setServers(found));
    return () => {
      alive = false;
    };
  }, [folders, folderId]);

  const text = !folder
    ? copy.noFolder
    : servers?.length === 0
      ? copy.noServer.replace("{folder}", folder.name).replace("{file}", LIST_FILE)
      : `${copy.intro} ${copy.edit.replace("{file}", LIST_FILE)}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-6 py-10">
      {!folder && (
        <button type="button" onClick={onPickFolder} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium text-[var(--ink)] transition-colors hover:surface-tint-soft-hover">
          <Folder size={15} aria-hidden="true" />
          {folderLabel}
        </button>
      )}
      {folder && servers && servers.length > 0 && (
        <ul className="flex w-full max-w-sm flex-col gap-2">
          {servers.map((server) => {
            const key = `${folder.id}:${server.name}`;
            const run = runs[key];
            const on = run && run.status !== "failed";
            const command = server.argv.length ? commandLine(server.argv, windows) : server.url;
            const port = run?.url ? new URL(run.url).port : server.port;
            const open = () => {
              if (run?.url) onOpenUrl(run.url);
              else if (!server.argv.length) onOpenUrl(server.url!);
              else if (!on) void startServer(key, server, terminal, folder.id, windows, onOpenUrl);
            };
            return (
              <li key={key} className="rounded-lg border border-line">
                <div className="flex items-center gap-1 p-1.5">
                  <button
                    type="button"
                    onClick={open}
                    disabled={run?.status === "starting"}
                    aria-label={run?.url ? run.url : copy.start.replace("{name}", server.name)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-1.5 text-start transition-colors hover:surface-tint-soft-hover"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="truncate text-sm font-medium text-[var(--ink)]">{server.name}</span>
                        {port && <span className="shrink-0 text-xs tabular-nums text-[var(--ink-muted)]">:{port}</span>}
                      </span>
                      <span className="block truncate font-mono text-[11px] text-[var(--ink-muted)]" title={command ?? undefined}>
                        {run?.status === "starting" ? copy.starting : command}
                      </span>
                    </span>
                    {run?.url ? <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" /> : !on && <Play size={15} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />}
                  </button>
                  {on && run.sessionId && (
                    <button type="button" onClick={() => stopServer(key)} aria-label={`${stopLabel} ${server.name}`} title={stopLabel} className={iconBtn}>
                      <Square size={12} />
                    </button>
                  )}
                </div>
                {run?.status === "failed" && (
                  <div role="alert" className="border-t border-line px-3.5 py-2 text-xs text-[var(--ink)]">
                    {copy.failed}
                    {run.output && <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-[var(--ink-muted)]">{run.output}</pre>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {(!folder || servers) && <p className="max-w-sm text-center text-xs leading-relaxed text-[var(--ink-muted)]">{text}</p>}
    </div>
  );
}
