/**
 * Server di sviluppo della cartella collegata, per la pagina iniziale del
 * browser: da dove si leggono, il comando per la shell e l'indirizzo da aprire.
 */
import type { DesktopTerminalBridge } from "@/types/desktop";

export type DevServer = {
  name: string;
  /** Eseguibile e argomenti; vuoto se c'è solo un indirizzo da aprire. */
  argv: string[];
  port: number | null;
  url: string | null;
};

type Json = Record<string, unknown>;
const asObject = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});
// Un carattere di controllo (a capo, Ctrl+C) nel terminale sarebbe un tasto premuto.
const isText = (value: unknown): value is string => typeof value === "string" && value.length < 500 && !/[\x00-\x1f\x7f]/.test(value);
const asPort = (value: unknown) => (Number.isInteger(value) && Number(value) > 0 && Number(value) < 65536 ? Number(value) : null);

function parse(text: string | null): Json {
  try {
    return asObject(JSON.parse(text ?? ""));
  } catch {
    return {};
  }
}

/** Elenco scritto dall'utente in `.claude/launch.json`. */
export function serversFromLaunch(text: string | null): DevServer[] {
  const list = parse(text).configurations;
  if (!Array.isArray(list)) return [];
  return list.slice(0, 20).flatMap((raw): DevServer[] => {
    const c = asObject(raw);
    const args = c.runtimeArgs ?? [];
    const url = isText(c.url) && /^https?:\/\//i.test(c.url) ? c.url : null;
    if (!isText(c.name) || !c.name || !Array.isArray(args) || !args.every(isText)) return [];
    const argv = isText(c.runtimeExecutable) && c.runtimeExecutable ? [c.runtimeExecutable, ...(args as string[])] : [];
    return argv.length || url ? [{ name: c.name, argv, port: asPort(c.port), url }] : [];
  });
}

const LOCKS: [file: string, manager: string][] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
];
const DEFAULT_PORTS: [tool: RegExp, port: number][] = [
  [/\b(next|react-scripts|nuxt)\b/, 3000],
  [/\bvite\b/, 5173],
  [/\bastro\b/, 4321],
  [/\bng serve\b/, 4200],
];

/** Senza elenco: lo script `dev` (o `start`) del progetto. */
export function serverFromPackage(text: string | null, rootFiles: string[]): DevServer[] {
  const pkg = parse(text);
  const scripts = asObject(pkg.scripts);
  const script = ["dev", "start"].find((s) => isText(scripts[s]) && scripts[s]);
  if (!script) return [];
  const line = String(scripts[script]);
  const flag = /(?:--port|-p|\bPORT)[ =](\d{2,5})\b/.exec(line);
  const port = flag ? asPort(Number(flag[1])) : (DEFAULT_PORTS.find(([tool]) => tool.test(line))?.[1] ?? null);
  const manager = LOCKS.find(([file]) => rootFiles.includes(file))?.[1] ?? "npm";
  return [{ name: isText(pkg.name) && pkg.name ? pkg.name : script, argv: [manager, "run", script], port, url: null }];
}

/** Riga per la shell del programma: PowerShell su Windows, altrimenti sh. */
export function commandLine(argv: string[], windows: boolean): string {
  const quote = (word: string) =>
    /^(--?)?\w[\w-]*$|^\w[\w./:\\-]*$/.test(word) ? word : `'${word.replace(/'/g, windows ? "''" : "'\\''")}'`;
  const [file, ...args] = argv;
  // PowerShell di fabbrica blocca gli script: `npm` sarebbe npm.ps1, npm.cmd passa.
  const program = quote(windows && /^(npm|npx|pnpm|pnpx|yarn)$/i.test(file) ? `${file}.cmd` : file);
  return [windows && program.startsWith("'") ? `& ${program}` : program, ...args.map(quote)].join(" ");
}

const ANSI = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-?]*[ -/]*[@-~]/g;
export const plainOutput = (text: string) => text.replace(ANSI, "");

/** Indirizzo locale stampato dal server; quello con la porta attesa ha la precedenza. */
export function localUrl(output: string, port: number | null): string | null {
  const found = [...plainOutput(output).matchAll(/(https?):\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\]):(\d{2,5})(?=\D)/g)];
  const best = found.find((m) => Number(m[2]) === port) ?? found[0];
  return best ? `${best[1]}://localhost:${best[2]}/` : null;
}

/** Quello che l'utente scrive nella barra: un indirizzo, o parole da cercare. */
export function addressToUrl(typed: string): string {
  const value = typed.trim();
  if (!value) return "";
  if (/^(localhost|127\.0\.0\.1)([:/]|$)/i.test(value)) return `http://${value}`;
  if (/\s/.test(value) || !/[.:]/.test(value)) return `https://duckduckgo.com/?q=${encodeURIComponent(value)}`;
  return value;
}

export type ServerRun = { sessionId: string | null; url: string | null; status: "starting" | "running" | "failed"; output: string };

// Fuori dai componenti: il server resta acceso anche se il pannello si chiude.
let runs: Readonly<Record<string, ServerRun>> = {};
const listeners = new Set<() => void>();
const stops = new Map<string, () => void>();

export const serverRuns = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => runs,
};

function setRun(key: string, run: ServerRun | null) {
  const next = { ...runs };
  if (run) next[key] = run;
  else delete next[key];
  runs = next;
  for (const l of listeners) l();
}

/** Ultime righe del server, senza il prompt e il comando riscritti dalla shell. */
const lastLines = (output: string) =>
  plainOutput(output)
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.includes("; exit"))
    .slice(-8)
    .join("\n");

/** Server che non stampano l'indirizzo: dopo questa attesa si apre la porta dichiarata. */
const SILENT_MS = 20_000;

/** Avvia il server in un terminale del programma; `onReady` riceve l'indirizzo una volta sola. */
export async function startServer(
  key: string,
  server: DevServer,
  bridge: DesktopTerminalBridge,
  folderId: string,
  windows: boolean,
  onReady: (url: string) => void,
): Promise<void> {
  if (runs[key] && runs[key].status !== "failed") return;
  let run: ServerRun = { sessionId: null, url: null, status: "starting", output: "" };
  setRun(key, run);
  let id: string;
  try {
    id = await bridge.create(folderId);
  } catch (error) {
    setRun(key, { ...run, status: "failed", output: error instanceof Error ? error.message : "" });
    return;
  }
  run = { ...run, sessionId: id };
  setRun(key, run);

  let output = "";
  const ready = (url: string) => {
    clearTimeout(timer);
    if (run.url) return;
    run = { ...run, url, status: "running" };
    setRun(key, run);
    onReady(url);
  };
  const timer = setTimeout(() => {
    if (server.url || server.port) ready(server.url ?? `http://localhost:${server.port}/`);
  }, SILENT_MS);
  const offData = bridge.onData((session, data) => {
    if (session !== id) return;
    output = (output + data).slice(-20_000);
    const url = localUrl(output, server.port);
    if (url) ready(server.url ?? url);
  });
  const end = (failed: boolean) => {
    clearTimeout(timer);
    offData();
    offState();
    stops.delete(key);
    setRun(key, failed ? { ...run, status: "failed", output: lastLines(output) } : null);
  };
  const offState = bridge.onState(({ sessions }) => {
    const session = sessions.find((s) => s.id === id);
    // Chiuso dall'utente dal terminale: spento. Finito da solo: qualcosa non va.
    if (!session) end(false);
    else if (session.exited) end(true);
  });
  stops.set(key, () => {
    end(false);
    void bridge.close(id);
  });
  // `exit`: quando il server si ferma finisce anche il terminale, e qui si vede.
  void bridge.write(id, `${commandLine(server.argv, windows)}; exit\r`);
}

export const stopServer = (key: string) => stops.get(key)?.();
