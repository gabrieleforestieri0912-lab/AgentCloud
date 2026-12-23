/**
 * Classificazione dei comandi che l'agente chiede di eseguire nel terminale.
 *
 * Allowlist, non blocklist: passa senza chiedere solo ciò che è riconosciuto
 * come sola lettura (ls, cat, git status…). Tutto il resto chiede
 * l'approvazione dell'utente; per i comandi pericolosi noti il motivo è
 * esplicito (cancella file, gira come amministratore, pubblica sul remoto…).
 * Puro, senza Electron: testato in src/lib/terminal-policy.test.ts.
 */

export type CommandVerdict = { safe: true } | { safe: false; reason: string };

const READ_ONLY = new Set([
  "ls", "dir", "pwd", "cat", "head", "tail", "wc", "echo", "grep", "rg", "egrep", "fgrep",
  "which", "where", "whoami", "date", "tree", "du", "df", "stat", "file", "sort", "uniq",
  "cut", "jq", "basename", "dirname", "realpath", "uname", "hostname", "nl", "diff", "cmp",
  "get-childitem", "get-content", "get-location", "select-string", "test-path",
]);

const GIT_READ_ONLY = new Set([
  "status", "log", "diff", "show", "rev-parse", "ls-files", "blame", "describe", "shortlog", "grep",
]);

/**
 * Comandi che stampano solo la versione o l'elenco dei pacchetti. Senza yarn e
 * pnpm: la cartella può indicare quale loro versione scaricare o eseguire.
 */
const TOOL_INFO = /^(node|npm|npx|bun|deno|python3?|pip3?|go|cargo|rustc|java|ruby|php|dotnet|git)\s+(-v|--version|version)$/;
const PACKAGE_READ_ONLY = /^npm\s+(ls|list|view|outdated|why|config\s+get)\b/;

const DANGEROUS: Array<[RegExp, string]> = [
  [/(^|\s)(sudo|su|doas|runas)(\s|$)/, "runs with administrator rights"],
  [/(^|\s)(rm|rmdir|del|erase|rd|unlink|shred|remove-item)(\s|$)/i, "deletes files"],
  [/\bgit\s+(push|reset|clean|rebase|checkout\s+--|restore|branch\s+-[dDmM]|stash\s+(drop|clear)|filter-branch|commit\s+--amend)/, "changes the git history or the remote repository"],
  [/(curl|wget|iwr|invoke-webrequest)[^|]*\|\s*(sudo\s+)?(sh|bash|zsh|iex|invoke-expression|python3?|node)\b/i, "downloads and runs a script from the internet"],
  [/\b(npm|pnpm|yarn)\s+(i|install|add)\s+.*(-g|--global)\b|\b(brew|apt|apt-get|dnf|yum|pacman|choco|winget|scoop)\s+(install|remove|uninstall|upgrade)\b|\bpip3?\s+install\b/, "installs or removes software on the system"],
  [/(^|\s)(chmod|chown|chgrp|icacls|takeown)(\s|$)/, "changes file permissions"],
  [/(^|\s)(mkfs|fdisk|diskpart|format|dd)(\s|$)/, "can overwrite a whole disk"],
  [/(^|\s)(shutdown|reboot|halt|poweroff|stop-computer|restart-computer)(\s|$)/i, "shuts down or restarts the computer"],
  [/(^|\s)(kill|killall|pkill|taskkill|stop-process)(\s|$)/i, "stops running programs"],
  [/(^|\s)(crontab|launchctl|systemctl|schtasks|reg)(\s|$)/, "changes system services or settings"],
];

/** Opzioni con cui un comando di sola lettura scrive un file o ne esegue un altro. */
const UNSAFE_OPTIONS: Record<string, RegExp> = {
  sort: /^-(?!-)\S*o|^--(o|co)/,
  rg: /^--(pre|hostname-bin)/,
  tree: /^-(?!-)\S*[oR]|^--output/,
  date: /^-(?!-)\S*s|^--s|^\d/,
  file: /^-(?!-)\S*C|^--c/,
  hostname: /./,
  // git accetta le opzioni abbreviate: --outp, --ext, --textc, --open.
  git: /^--(ou|op|ext|te)/,
  find: /^-(delete|exec|execdir|ok|okdir|fprint\w*|fls)$/,
};

/** Divide su ; & | e a capo (anche fra virgolette: approssimato ma prudente). */
function segments(command: string): string[] {
  return command.split(/[;&|\n]+/).map((s) => s.trim()).filter(Boolean);
}

/** Il testo fuori dalle virgolette (tutto, se ci sono virgolette protette da \). */
function unquoted(text: string): string {
  return /\\["']/.test(text) ? text : text.replace(/"[^"]*"|'[^']*'/g, "");
}

function segmentIsReadOnly(segment: string): boolean {
  // Una variabile davanti (GIT_EXTERNAL_DIFF=x git diff) può far eseguire altro:
  // non è nell'elenco, quindi chiede.
  const cmd = segment.split(/\s+/)[0].toLowerCase();
  // Le virgolette non nascondono un'opzione: "-o" è -o.
  const args = segment.split(/\s+/).slice(1).map((w) => w.replace(/["'\\]/g, ""));
  const unsafe = UNSAFE_OPTIONS[cmd];
  if (unsafe) {
    if (args.some((a) => unsafe.test(a))) return false;
    // La shell può ricavare un'opzione da $VAR o da un file che si chiama "-o".
    if (/\$/.test(segment) || /[*?[]/.test(unquoted(segment))) return false;
  }
  if (cmd === "uniq" && args.filter((a) => !a.startsWith("-")).length > 1) return false;
  if (READ_ONLY.has(cmd) || cmd === "find") return true;
  if (cmd === "git") {
    // Il sottocomando deve venire subito: -c, -C e --git-dir cambiano la configurazione.
    const [sub = "", ...rest] = args[0] === "--no-pager" ? args.slice(1) : args;
    if (sub === "grep" && rest.some((a) => /^-(?!-)\S*O/.test(a))) return false;
    if (GIT_READ_ONLY.has(sub)) return true;
    if (sub === "branch") return rest.every((a) => /^(-[arv]+|--(all|remotes|verbose|list|show-current))$/.test(a));
    if (sub === "remote") return /^(|-v|--verbose|(show|get-url)\b.*)$/.test(rest.join(" "));
    if (sub === "stash") return rest[0] === "list" || rest[0] === "show";
  }
  return TOOL_INFO.test(segment.trim()) || PACKAGE_READ_ONLY.test(segment.trim());
}

/** Motivo se il comando è distruttivo o di sistema (rm, sudo, git push…), altrimenti null. */
export function dangerousReason(raw: string): string | null {
  const command = raw.trim();
  for (const [pattern, reason] of DANGEROUS) {
    if (pattern.test(command)) return reason;
  }
  return null;
}

export function classifyCommand(raw: string): CommandVerdict {
  const command = raw.trim();
  if (!command) return { safe: false, reason: "empty command" };
  for (const [pattern, reason] of DANGEROUS) {
    if (pattern.test(command)) return { safe: false, reason };
  }
  // Scrittura su file, sostituzioni di comando, esecuzione in background:
  // non sono più "sola lettura", qualunque sia il comando.
  const withoutSafeRedirects = command.replace(/(\d?>&\d|\d?>\s*\/dev\/null|\d?>\s*\$null|2>\s*nul)(?=\s|[;&|]|$)/gi, "");
  // Parentesi e graffe fuori dalle virgolette eseguono altro (PowerShell, zsh)
  // o costruiscono opzioni; i caratteri di controllo pilotano il terminale.
  if (/>|`|\$\(|<\(|&\s*$/.test(withoutSafeRedirects) || /\(|(?<!@)\{/.test(unquoted(command)) || /[^\P{Cc}\n]/u.test(command)) {
    return { safe: false, reason: "writes to files or runs nested commands" };
  }
  return segments(withoutSafeRedirects).every(segmentIsReadOnly)
    ? { safe: true }
    : { safe: false, reason: "may change files, run programs or reach the network" };
}

/** Riga che segnala la fine del comando con il suo exit code, per shell POSIX o PowerShell. */
export function completionMarker(nonce: string, powershell: boolean): string {
  return powershell
    ? `; Write-Output "__AC_${nonce}_$(if ($?) {0} else {1})__"`
    : `; printf '\\n__AC_${nonce}_%s__\\n' "$?"`;
}

/** Exit code se l'output contiene il marcatore (l'eco del comando non ha cifre al suo posto). */
export function findCompletion(output: string, nonce: string): number | null {
  const m = output.match(new RegExp(`__AC_${nonce}_(\\d+)__`));
  return m ? Number(m[1]) : null;
}

/** Output leggibile per il modello: senza colori ANSI, ritorni carrello e marcatori. */
export function cleanOutput(raw: string): string {
  return raw
    // eslint-disable-next-line no-control-regex
    .replace(/\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(\x07|\x1b\\)|\x1b[()][0-9A-B]|\x1b[=>78]/g, "")
    .replace(/\r+\n/g, "\n")
    .replace(/^.*\r(?!$)/gm, "")
    .replace(/\r/g, "")
    .replace(/.*__AC_[A-Za-z0-9]+_(\d+|%s|\$\(if.*?)__.*\n?/g, "");
}
