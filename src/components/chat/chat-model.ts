/**
 * Modello dati e funzioni pure della chat (estratti da ChatInterface.tsx).
 *
 * Perché esiste: ChatInterface è un componente molto grande; tipi e helper
 * senza stato React vivono qui, così si possono testare da soli
 * (chat-model.test.ts) e riusare senza importare il componente.
 */
import type { ChatAttachment } from "@/lib/chat-attachments";
import type { AgentStep } from "@/lib/agent-activity";
import type { ChatFileRecord } from "@/lib/chat-files";
import type { AskUserQuestion } from "@/lib/agents/ask-user";
import type { PlanItem } from "@/lib/agents/plan-tool";
import type { GithubWork } from "@/lib/chat/github-work";
import type { ContextSnapshot } from "@/lib/llm/context-window";

export type LocalMessage = {
 id: string;
 role: "user" | "assistant" | "system";
 content: string;
 created_at: string;
 // True per le bolle dell'assistente che contengono un errore invece di una
 // risposta AI; la UI mostra allora un link di contatto sotto il messaggio.
 error?: boolean;
 attachments?: Pick<ChatAttachment, "id" | "name" | "kind" | "previewUrl">[];
 // File prodotti dal modello (blocco <agentcloud_file>): qui vivono le
 // versioni, così card e anteprima restano disponibili dopo il reload.
 files?: ChatFileRecord[];
 // Agente che ha prodotto la bolla (assente per l'assistente generico):
 // serve a mostrare avatar e nome corretti anche dopo un reload.
 // Per i divisori di sistema (systemKind "agent-switch") è l'agente di
 // destinazione (assente = assistente generico).
 agentSlug?: string;
 agentName?: string;
 // Divisore di sistema dentro la stessa conversazione (es. cambio agente):
 // non va mai inviato alle API, solo renderizzato come avviso visivo.
 systemKind?: "agent-switch" | "compact";
 // Divisore di compattazione: riepilogo dei messaggi sopra di lui, che da
 // qui in poi l'AI riceve al posto loro (vedi context-compaction.ts).
 summary?: string;
 // Quanti messaggi il riepilogo sostituisce.
 compactedCount?: number;
 // Cambio agente: da dove si proviene (per il testo "da X a Y").
 switchFromSlug?: string;
  // Connettore che richiede riautenticazione (token OAuth scaduto/revocato):
  // la UI mostra un banner con pulsante Ricollega.
  reauthProvider?: string;
 switchFromName?: string;
 // Divisore di ENTRATA in collaborazione ("+" nel selettore): cambia solo
 // la frase di accompagnamento, il layout resta quello del cambio.
 addedAgent?: boolean;
 // Traccia operativa dell'esecuzione (task, strumenti, approvazioni):
 // deriva dagli eventi SSE, mai dal ragionamento del modello.
 activity?: AgentStep[];
 // Domande dell'AI all'utente (strumento `ask_user`): la card vive qui, così
 // resta anche dopo un ricaricamento. `questionAnswers` = risposte inviate
 // dalla card, una lista per domanda.
 questions?: AskUserQuestion[];
 questionAnswers?: string[][];
 // Piano dell'agente (strumento `update_plan`), com'era all'ultimo aggiornamento.
 plan?: PlanItem[];
 // Durata e token della risposta, sull'ultima bolla del turno.
 stats?: MessageStats;
 // Messaggio scritto dall'agente di un'altra chat (strumento `sessions_send`).
 fromSession?: { id: string; title: string };
 // Messaggio partito da solo: auto-correzione della pull request della chat.
 autofix?: boolean;
 // Risposta fissata dall'utente: si ritrova in cima alla chat.
 pinned?: boolean;
};

/** Millisecondi di lavoro (senza l'attesa delle conferme) e token letti/scritti. */
export type MessageStats = { ms: number; input: number; output: number };

export type LocalConversation = {
 id: string;
 title: string;
 messages: LocalMessage[];
 created_at: string;
 agentSlugs?: string[];
 archived_at?: string;
 deleted_at?: string;
 // Token del link di condivisione in sola lettura (se creato): vive qui così
 // sopravvive al reload e la revoca resta a un click dal menu conversazione.
 shareToken?: string;
 // Progetto di appartenenza (organizzazione locale, come i Projects di Claude).
 projectId?: string;
 // Chat fissata in cima all'elenco della sidebar: persistente insieme alla
 // conversazione, le fissate precedono sempre le altre a parità di ordine.
 pinned?: boolean;
 // Chat fantasma (modalità incognito): questa conversazione vive solo in
 // memoria. NON viene mai scritta in localStorage, non viene inviata al
 // backend per essere conservata e non genera notifiche né log.
 ephemeral?: boolean;
 // Ultima misura del contesto fisso mandata dal server (finestra del
 // modello, prompt di sistema, strumenti): serve alla stima del contesto.
 context?: ContextSnapshot;
 // Repository, branch e pull request su cui la chat sta lavorando.
 github?: GithubWork;
 // L'agente ha finito e l'utente non ha ancora riaperto la chat (pallino verde).
 finished?: boolean;
};

/**
 * Ultimo agente usato in una conversazione: quello dell'ultima bolla prodotta
 * (o dell'ultimo divisore di cambio agente). Le bolle utente e quelle
 * dell'assistente generico non hanno `agentSlug`, quindi il ciclo parte dalla
 * fine e prende il primo che ne ha uno. In una chat ancora vuota torna
 * l'agente selezionato, che è comunque quello che risponderà per primo.
 */
export function lastAgentSlugFor(conv: LocalConversation): string | undefined {
 for (let i = conv.messages.length - 1; i >= 0; i--) {
 const slug = conv.messages[i]?.agentSlug;
 if (slug) return slug;
 }
 return conv.agentSlugs?.[0];
}

/** I totali del turno stanno solo sull'ultima delle sue bolle (`ids`, in ordine). */
export function withTurnStats(messages: LocalMessage[], ids: string[], stats: MessageStats): LocalMessage[] {
 const last = ids[ids.length - 1];
 return messages.map((m) => {
 if (m.id === last) return { ...m, stats };
 return m.stats && ids.includes(m.id) ? { ...m, stats: undefined } : m;
 });
}

export function formatTime(dateStr: string) {
 return new Date(dateStr).toLocaleTimeString([], {
 hour: "2-digit",
 minute: "2-digit",
 });
}

/**
 * Tempo relativo per il piè di pagina dei messaggi AI ("30 minuti fa").
 * Dopo una settimana torna all'ora esatta: "12 giorni fa" non dice nulla di
 * utile. Intl.RelativeTimeFormat usa la lingua dell'interfaccia, quindi le
 * stesse parole dell'esempio ("30 minuti fa") senza dizionari ad hoc.
 */
export function formatRelativeTime(dateStr: string, loc: string) {
 const then = new Date(dateStr).getTime();
 if (!Number.isFinite(then)) return formatTime(dateStr);
 const minutes = Math.floor((Date.now() - then) / 60000);
 try {
 const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
 if (minutes < 1) return rtf.format(0, "minute");
 if (minutes < 60) return rtf.format(-minutes, "minute");
 const hours = Math.floor(minutes / 60);
 if (hours < 24) return rtf.format(-hours, "hour");
 const days = Math.floor(hours / 24);
 if (days < 7) return rtf.format(-days, "day");
 } catch {
 // Locale non supportato dal runtime: sotto si ricade sull'ora esatta.
 }
 return formatTime(dateStr);
}

export function extractCartSlugs(text: string): string[] {
 const slugs: string[] = [];
 const markerRe = /\[\[CART:([a-zA-Z0-9_\-]+)\]\]/g;
 let m: RegExpExecArray | null;
 while ((m = markerRe.exec(text)) !== null) {
 if (m[1] && !slugs.includes(m[1].toLowerCase())) slugs.push(m[1].toLowerCase());
 }
 const jsonRe = /"type"\s*:\s*"cart_added"[^}]*"agent_slug"\s*:\s*"([^"]+)"/g;
 while ((m = jsonRe.exec(text)) !== null) {
 if (m[1] && !slugs.includes(m[1].toLowerCase())) slugs.push(m[1].toLowerCase());
 }
 return slugs;
}

export function stripCartMarkers(text: string): string {
 return text
 .replace(/\[\[CART:[a-zA-Z0-9_\-]+\]\]/g, "")
 .replace(/\{"type":"cart_added"[^}]+\}/g, "")
 .trim();
}

export function extractDisconnectedProviders(text: string): string[] {
 const providers: string[] = [];
 const markerRe = /\[\[DISCONNECTED:([a-zA-Z0-9_\-]+)\]\]/g;
 let m: RegExpExecArray | null;
 while ((m = markerRe.exec(text)) !== null) {
 if (m[1] && !providers.includes(m[1].toLowerCase())) providers.push(m[1].toLowerCase());
 }
 const jsonRe = /"type"\s*:\s*"integration_disconnected"[^}]*"provider"\s*:\s*"([^"]+)"/g;
 while ((m = jsonRe.exec(text)) !== null) {
 if (m[1] && !providers.includes(m[1].toLowerCase())) providers.push(m[1].toLowerCase());
 }
 return providers;
}

export function stripDisconnectedMarkers(text: string): string {
 return text
 .replace(/\[\[DISCONNECTED:[a-zA-Z0-9_\-]+\]\]/g, "")
 .replace(/\{"type":"integration_disconnected"[^}]+\}/g, "")
 .trim();
}

export function getConvTitle(messages: LocalMessage[], fallback: string): string {
 const first = messages.find((m) => m.role === "user");
 if (!first) return fallback;
 return first.content.length > 36
 ? first.content.substring(0, 36) + "..."
 : first.content;
}

/** Il titolo è ancora quello provvisorio, cioè né generato né scelto dall'utente. */
export function hasAutoTitle(conv: Pick<LocalConversation, "title" | "messages">, fallback: string): boolean {
 return conv.title === fallback || conv.title === getConvTitle(conv.messages, fallback);
}

/** Aggiunge un messaggio sopra le bolle ancora in coda, che restano sempre in fondo. */
export function insertBeforeQueued(
 messages: LocalMessage[],
 message: LocalMessage,
 queuedIds: ReadonlySet<string>,
): LocalMessage[] {
 const at = messages.findIndex((m) => queuedIds.has(m.id));
 return at < 0 ? [...messages, message] : [...messages.slice(0, at), message, ...messages.slice(at)];
}

/** Unisce al messaggio iniziale quelli che l'agente ha preso in carico: le loro bolle spariscono. */
export function mergeIntoMessage(messages: LocalMessage[], targetId: string, mergedIds: readonly string[]): LocalMessage[] {
 const added = messages.filter((m) => mergedIds.includes(m.id)).map((m) => m.content);
 return messages
 .filter((m) => !mergedIds.includes(m.id))
 .map((m) => (m.id === targetId ? { ...m, content: [m.content, ...added].join("\n\n") } : m));
}

export function generateId() {
 return Math.random().toString(36).substring(2, 15);
}

/**
 * Biforcazione: una chat nuova con la storia fino a `messageId`. Da una risposta
 * la comprende; da un messaggio dell'utente si ferma prima, perché quel testo
 * torna nel campo di scrittura per essere cambiato e rimandato.
 */
export function forkConversation(
 conv: LocalConversation,
 messageId: string,
 newChatTitle: string,
 takenTitles: readonly string[],
): LocalConversation | null {
 const index = conv.messages.findIndex((m) => m.id === messageId);
 if (index < 0) return null;
 const kept = conv.messages.slice(0, conv.messages[index].role === "user" ? index : index + 1);
 const base = conv.title.replace(/ \(\d+\)$/, "");
 let n = 2;
 while (takenTitles.includes(`${base} (${n})`)) n++;
 // Niente link condiviso né pull request: due chat sulla stessa la correggerebbero due volte.
 return {
 id: generateId(),
 title: kept.length > 0 ? `${base} (${n})` : newChatTitle,
 messages: kept.map((m) => ({ ...m, id: generateId() })),
 created_at: new Date().toISOString(),
 agentSlugs: conv.agentSlugs,
 projectId: conv.projectId,
 context: conv.context,
 };
}

/** Da dove arriva un messaggio che l'utente non ha scritto a mano. */
export type MessageOrigin = Pick<LocalMessage, "fromSession" | "autofix"> & { id?: string };
