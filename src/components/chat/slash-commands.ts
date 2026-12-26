/**
 * Comandi "/" della chat: riconoscimento del testo digitato.
 *
 * Logica pura (nessun React), così è testabile: il menu dei suggerimenti e
 * l'esecuzione vivono nella chat. Ogni comando si scrive con il nome nella
 * lingua dell'utente o con quello inglese (/pianifica e /schedule fanno la
 * stessa cosa), così chi cambia lingua non deve reimparare i comandi.
 */

import {
  SLASH_COMMAND_ENGLISH_NAMES,
  type ChatToolsCopy,
  type SlashCommandId as ChatCommandId,
} from "@/lib/i18n/chat-tools";
import type { SessionWorkCopy } from "@/lib/i18n/session-work";

/** Comandi git: nomi uguali in ogni lingua, come nel terminale. Il primo è quello mostrato. */
export const GIT_COMMANDS = {
  commit: ["commit"],
  ship: ["commit-push-pr", "ship"],
  review: ["code-review"],
  steward: ["autofix-pr", "steward"],
  clean: ["clean_gone"],
} as const;
export type GitCommandId = keyof typeof GIT_COMMANDS;
export type SlashCommandId = ChatCommandId | GitCommandId;

export function isGitCommand(id: SlashCommandId): id is GitCommandId {
  return Object.hasOwn(GIT_COMMANDS, id);
}

export const SLASH_COMMAND_ORDER: ChatCommandId[] = [
  "plan",
  "agent",
  "connect",
  "brain",
  "approvals",
  "compact",
  "stop",
];

export type SlashCommand = {
  id: SlashCommandId;
  /** Nome mostrato, nella lingua dell'utente. */
  name: string;
  /** Tutti i nomi accettati (locale + inglese), minuscoli. */
  names: string[];
  description: string;
  arg?: string;
};

export function slashCommands(copy: ChatToolsCopy["slash"], work: SessionWorkCopy): SlashCommand[] {
  const chat = SLASH_COMMAND_ORDER.map((id) => {
    const local = copy.names[id].toLowerCase();
    const english = SLASH_COMMAND_ENGLISH_NAMES[id].toLowerCase();
    return {
      id,
      name: local,
      names: local === english ? [local] : [local, english],
      description: copy.descriptions[id],
      arg: copy.args[id],
    };
  });
  const git = (Object.keys(GIT_COMMANDS) as GitCommandId[]).map((id) => ({
    id,
    name: GIT_COMMANDS[id][0],
    names: [...GIT_COMMANDS[id]],
    description: work[id],
  }));
  return [...chat, ...git];
}

/** Stato del testo digitato rispetto ai comandi. */
export type SlashState =
  | { kind: "none" }
  /** Si sta scrivendo il nome: `query` è quello che c'è dopo "/". */
  | { kind: "name"; query: string }
  /** Nome completo seguito da spazio: si sta scrivendo l'argomento. */
  | { kind: "arg"; command: SlashCommand; arg: string };

/**
 * Legge l'input. Conta solo un "/" all'inizio e un testo su una riga: un
 * messaggio che contiene "/" a metà (un URL, "e/o") non apre il menu.
 */
export function readSlashInput(input: string, commands: SlashCommand[]): SlashState {
  if (!input.startsWith("/") || input.includes("\n")) return { kind: "none" };
  const body = input.slice(1);
  const space = body.indexOf(" ");
  if (space === -1) {
    if (/[^\p{L}\p{N}_-]/u.test(body)) return { kind: "none" };
    return { kind: "name", query: body.toLowerCase() };
  }
  const name = body.slice(0, space).toLowerCase();
  const command = commands.find((c) => c.names.includes(name));
  if (!command) return { kind: "none" };
  return { kind: "arg", command, arg: body.slice(space + 1) };
}

/** Comandi il cui nome (locale o inglese) inizia con la query, nell'ordine fisso. */
export function filterSlashCommands(query: string, commands: SlashCommand[]): SlashCommand[] {
  const q = query.toLowerCase();
  if (!q) return commands;
  return commands.filter((c) => c.names.some((n) => n.startsWith(q)));
}

/**
 * Comando completo da eseguire all'invio, se il testo è un comando.
 * "/pianifica report vendite" → { id: "plan", arg: "report vendite" }.
 */
export function parseSlashCommand(
  input: string,
  commands: SlashCommand[],
): { id: SlashCommandId; arg: string } | null {
  const text = input.trim();
  const state = readSlashInput(text, commands);
  if (state.kind === "arg") return { id: state.command.id, arg: state.arg.trim() };
  if (state.kind === "name") {
    const exact = commands.find((c) => c.names.includes(state.query));
    if (exact) return { id: exact.id, arg: "" };
  }
  return null;
}

/**
 * Agente scelto con /agente <nome>: corrispondenza sul nome o sullo slug,
 * prima esatta, poi per inizio parola, poi per contenimento.
 */
export function matchAgent<T extends { slug: string; name: string }>(
  query: string,
  agents: T[],
): T | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const exact = agents.find((a) => a.slug.toLowerCase() === q || a.name.toLowerCase() === q);
  if (exact) return exact;
  const prefix = agents.find((a) =>
    a.name.toLowerCase().split(/\s+/).some((word) => word.startsWith(q)) || a.slug.toLowerCase().startsWith(q),
  );
  if (prefix) return prefix;
  return agents.find((a) => a.name.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q)) ?? null;
}
