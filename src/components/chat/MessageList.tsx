"use client";

import InlineCartCard from "@/components/InlineCartCard";
import InlineConnectCard from "@/components/InlineConnectCard";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import AskUserCard from "./AskUserCard";
import PlanCard from "./PlanCard";
import { type Agent } from "@/lib/agents";
import {
parseChatFiles,
type ChatFileRecord
} from "@/lib/chat-files";
import { PUBLIC_SUPPORT_EMAIL } from "@/lib/email-config";
import { sessionWorkCopy } from "@/lib/i18n/session-work";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { t } from "@/lib/i18n/interpolate";
import {
extractConnectMarkers,
requestedConnectProviders,
stripConnectMarkers,
} from "@/lib/integrations";
import {
Check,
Copy,
GitFork,
Pin,
Plug,
RotateCcw,
Square,
ThumbsDown,
ThumbsUp,
MessagesSquare,
Volume2,
Wrench
} from "@/components/icons";
import Cloudy from "@/components/Cloudy";
import { formatDuration } from "@/lib/format-duration";
import { formatTokens } from "@/lib/format-tokens";
import LiveSeconds from "./LiveSeconds";
import { ActivityFeed,AgentErrorCard } from "../agent/AgentActivity";
import AgentAvatar from "../AgentAvatar";
import ConnectorReauthBanner from "../ConnectorReauthBanner";
import FileCard from "../FileCard";
import MarkdownText,{ type CodeCommentPayload } from "../MarkdownText";
import TypingDots from "../TypingDots";
import {
extractCartSlugs,
extractDisconnectedProviders,
formatRelativeTime,
formatTime,
stripCartMarkers,
stripDisconnectedMarkers,
type LocalMessage
} from "./chat-model";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";

const ACTION_BUTTON =
 "flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]";

export type MessageListProps = {
 activeId: string | null;
 /** Apre la chat da cui è arrivato un messaggio. */
 onOpenSession: (id: string) => void;
 agentForMessage: (msg: LocalMessage) => Agent | null;
 copiedMsgId: string | null;
 copyMessageContent: (msg: LocalMessage) => Promise<void>;
 dict: Dictionary;
 filesOfMessage: (msg: LocalMessage, isLive: boolean) => ChatFileRecord[];
 handleCodeComment: ({ line, code, note }: CodeCommentPayload) => void;
 handleReplyToPhrase: (phrase: string) => void;
 /** Chat secondaria sul passaggio selezionato (testo completo del messaggio + passaggio). */
 handleAskAside?: (source: string, phrase: string) => void;
 selectionLabels?: { reply: string; askAside: string };
 isStreamingActive: boolean;
 isTyping: boolean;
 justSentId: string | null;
 locale: "it" | "en" | "es" | "de" | "fr" | "zh" | "ja" | "ru" | "fi" | "ro" | "hu" | "ar" | "sk" | "pl" | "el";
 messages: LocalMessage[];
 msgFeedback: Record<string, "up" | "down">;
 regenerateMessage: (msg: LocalMessage) => void;
 retryFile: (record: ChatFileRecord) => void;
 setPreviewSlug: (slug: string | null) => void;
 streamingMsgIds: string[];
 toggleMessageFeedback: (id: string, value: "up" | "down") => void;
 /** Testi della card delle domande dell'AI (`ask_user`). */
 askUserCopy: ChatToolsCopy["askUser"];
 planCopy: ChatToolsCopy["plan"];
 queueCopy: ChatToolsCopy["queue"];
 /** Messaggi scritti mentre l'agente risponde, non ancora inviati. */
 queuedMsgs: Record<string, "waiting" | "merging">;
 statsCopy: ChatToolsCopy["stats"];
 actionsCopy: ChatToolsCopy["messageActions"];
 /** Assente in modalità Ghost: la chat nuova verrebbe salvata. */
 forkMessage?: (msg: LocalMessage) => void;
 toggleMessagePin: (id: string) => void;
 readingMsgId: string | null;
 readMessageAloud: (msg: LocalMessage) => void;
 /** Inizio della risposta in corso, per i secondi in diretta. */
 liveSince: number | null;
 /** Risposte inviate dalla card delle domande di un messaggio. */
 answerQuestions: (msg: LocalMessage, answers: string[][]) => void;
 /** Artefatti installabili come app: solo con un account e fuori dalla modalità Ghost. */
 canInstallApps: boolean;
};

export default function MessageList({
 onOpenSession,
 activeId,
 agentForMessage,
 copiedMsgId,
 copyMessageContent,
 dict,
 filesOfMessage,
 handleCodeComment,
 handleReplyToPhrase,
 handleAskAside,
 selectionLabels,
 isStreamingActive,
 isTyping,
 justSentId,
 locale,
 messages,
 msgFeedback,
 regenerateMessage,
 retryFile,
 setPreviewSlug,
 streamingMsgIds,
 toggleMessageFeedback,
 askUserCopy,
 planCopy,
 queueCopy,
 queuedMsgs,
 statsCopy,
 actionsCopy,
 forkMessage,
 toggleMessagePin,
 readingMsgId,
 readMessageAloud,
 liveSince,
 answerQuestions,
 canInstallApps,
}: MessageListProps) {
 // Le bolle in coda stanno sotto la risposta che cresce: l'ultimo messaggio
 // della conversazione è quello prima di loro.
 const forkButton = (msg: LocalMessage) =>
 forkMessage && (
 <button
 type="button"
 onClick={() => forkMessage(msg)}
 aria-label={actionsCopy.fork}
 title={actionsCopy.fork}
 className={ACTION_BUTTON}
 >
 <GitFork size={14} />
 </button>
 );
 const lastSentIndex = messages.findLastIndex((m) => !queuedMsgs[m.id]);
 return (
 messages.map((msg, msgIndex) => {
 // Divisore di compattazione: i messaggi sopra sono riassunti e l'AI
 // riceve il riepilogo al loro posto. Il riepilogo si apre in sola lettura.
 if (msg.role === "system" && msg.systemKind === "compact") {
 const contextCopy = chatToolsCopy(locale).context;
 const count = contextCopy.compactedCount.replace("{count}", String(msg.compactedCount ?? 0));
 return (
 <div key={msg.id} className="py-1">
 <details className="group/compact">
 <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
 <span className="h-px flex-1 surface-tint-soft" aria-hidden="true" />
 <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-line surface-tint-hair px-3 py-1.5 text-xs">
 <span className="font-bold text-[var(--ink)]">{contextCopy.compacted}</span>
 <span className="text-[11px] font-medium text-[var(--ink-faint)]">{count}</span>
 <span className="text-[11px] font-medium text-[var(--ink-muted)] underline-offset-2 group-open/compact:hidden hover:underline">{contextCopy.showSummary}</span>
 <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] underline-offset-2 group-open/compact:inline hover:underline">{contextCopy.hideSummary}</span>
 </span>
 <span className="h-px flex-1 surface-tint-soft" aria-hidden="true" />
 </summary>
 <p className="mx-auto mt-2 max-w-2xl whitespace-pre-wrap rounded-xl border border-line surface-tint-hair px-4 py-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
 {msg.summary}
 </p>
 </details>
 </div>
 );
 }
 // Divisore di cambio agente: avviso visivo nella stessa chat,
 // mai inviato alle API. Mostra da quale agente a quale si passa.
 if (msg.role === "system" && msg.systemKind === "agent-switch") {
 const target = msg.agentSlug ? agentForMessage(msg) : null;
 const toName = target?.name ?? msg.agentName ?? dict.chat.assistantName;
 return (
 <div key={msg.id} className="flex items-center gap-3 py-1" role="separator" aria-label={msg.addedAgent ? t(dict.chat.agentJoinedTitle, { name: toName }) : t(dict.chat.nowChattingWith, { name: toName })}>
 <span className="h-px flex-1 surface-tint-soft" />
 <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-line surface-tint-hair px-3 py-1.5 text-xs">
 {target ? (
 <AgentAvatar agent={target} size="sm" />
 ) : (
 <Cloudy size={24} />
 )}
 <span className="min-w-0 text-start">
 <span className="block truncate font-bold text-[var(--ink)]">
 {msg.addedAgent
 ? t(dict.chat.agentJoinedTitle, { name: toName })
 : t(dict.chat.nowChattingWith, { name: toName })}
 </span>
 <span className="block text-[11px] font-medium text-[var(--ink-faint)]">
 {msg.addedAgent
 ? dict.chat.collaborationHint
 : dict.chat.agentSwitchHint}
 </span>
 </span>
 </span>
 <span className="h-px flex-1 surface-tint-soft" />
 </div>
 );
 }
 return (
 <div
 key={msg.id}
 id={`msg-${msg.id}`}
 className={`flex items-start gap-3 ${
 msg.role === "user" ? "justify-end" : "justify-start"
 }${msg.role === "user" && msg.id === justSentId ? " animate-msg-send" : ""}`}
 >
 {/* Durante lo streaming l'avatar è sostituito dai tre
 puntini (stesso ingombro): l'avatar dell'agente torna
 visibile quando il messaggio è completo. */}
 {msg.role === "assistant" &&
 (streamingMsgIds.includes(msg.id) ? (
 <div className={`${msg.agentName ? "mt-0.5" : "mt-1.5"} shrink-0`}>
 {agentForMessage(msg) ? <TypingDots size="sm" /> : <Cloudy busy />}
 </div>
 ) : agentForMessage(msg) ? (
 <div className={`${msg.agentName ? "mt-0.5" : "mt-1.5"} shrink-0`}>
 <AgentAvatar agent={agentForMessage(msg)!} size="sm" />
 </div>
 ) : (
 <Cloudy className={msg.agentName ? "mt-0.5" : "mt-1.5"} />
 ))}
 <div
 className={`${
 msg.role === "user"
 // La bolla utente abbraccia il contenuto (senza w-full):
 // i messaggi corti non si allargano per tutta la riga.
 ? "order-1 max-w-[80%] sm:max-w-[55%]"
 : "max-w-[88%] sm:max-w-[90%] w-full"
 }`}
 >
 {/* Chi sta parlando: nome dell'agente sopra la bolla */}
 {msg.role === "assistant" && msg.agentName && (
 <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-faint)]">
 <span className={`h-1.5 w-1.5 rounded-full ${agentForMessage(msg)?.accent ?? "bg-brand-400"}`} />
 {agentForMessage(msg)?.name ?? msg.agentName}
 </p>
 )}
 <div
 className={`px-3.5 py-2.5 text-sm leading-relaxed ${
 msg.role === "user"
 ? "whitespace-pre-wrap surface-tint text-white rounded-2xl rounded-br-md border border-line backdrop-blur-md"
 : "text-[var(--ink)]"
 }`}
 >
 {msg.role === "assistant" ? (
 (() => {
 const providers = extractConnectMarkers(msg.content);
 const cartSlugs = extractCartSlugs(msg.content);
 const disconnected = extractDisconnectedProviders(msg.content);
 const cleanText = stripDisconnectedMarkers(stripCartMarkers(stripConnectMarkers(msg.content)));
 // I blocchi <agentcloud_file> non si vedono mai come testo:
 // il parser li estrae e al loro posto finisce la card.
 const isLiveFileMessage =
 isStreamingActive && msgIndex === lastSentIndex;
 // I blocchi <agentcloud_file> vanno estratti SEMPRE, anche
 // dopo lo streaming: altrimenti il contenuto del file resta
 // sparso nel testo della bolla.
 const parsedFiles = parseChatFiles(cleanText);
 const msgFiles = filesOfMessage(msg, isLiveFileMessage);
 // La card "Connetti" compare SOLO se l'utente l'ha chiesta
 // esplicitamente nel messaggio che precede questa risposta
 // ("collega Gmail"). Se il modello scrive il marker di sua
 // iniziativa, il marker resta invisibile e nessuna card
 // spinge alla connessione.
 const prevUserText = [...messages.slice(0, msgIndex)]
 .reverse()
 .find((m) => m.role === "user")?.content;
 const requested =
 typeof prevUserText === "string"
 ? new Set(requestedConnectProviders(prevUserText))
 : new Set<string>();
 const cardProvider = providers.find((p) => requested.has(p));
 // Errore di generazione: card azionabile invece del testo tecnico.
 if (msg.error) {
 return (
 <AgentErrorCard
 message={cleanText || dict.common.aiUnavailable}
 supportEmail={PUBLIC_SUPPORT_EMAIL}
 />
 );
 }
 const steps = msg.activity ?? [];
 return (
 <>
  {msg.reauthProvider && <ConnectorReauthBanner provider={msg.reauthProvider} />}
 {msg.plan && (
 <PlanCard items={msg.plan} live={isStreamingActive && msgIndex === lastSentIndex} copy={planCopy} />
 )}
 {steps.length > 0 && <ActivityFeed steps={steps} />}
 {parsedFiles.text && <MarkdownText text={parsedFiles.text} animate={msg.role === "assistant" && streamingMsgIds.includes(msg.id)} onReply={handleReplyToPhrase} onAskAside={handleAskAside ? (phrase) => handleAskAside(parsedFiles.text, phrase) : undefined} selectionLabels={selectionLabels} onCodeComment={handleCodeComment} />}
 {msg.questions && msg.questions.length > 0 && (
 <AskUserCard
 questions={msg.questions}
 answers={msg.questionAnswers}
 // Si risponde solo all'ultima card, a generazione finita: dopo
 // un altro messaggio le domande sono superate.
 interactive={
 !isTyping &&
 !messages.slice(msgIndex + 1).some((m) => m.role !== "system")
 }
 copy={askUserCopy}
 onSubmit={(answers) => answerQuestions(msg, answers)}
 />
 )}
 {cardProvider && (
 <InlineConnectCard provider={cardProvider} />
 )}
 {cartSlugs.map((slug) => (
 <InlineCartCard key={slug} slug={slug} />
 ))}
 {disconnected.map((prov) => (
 <p key={prov} className="my-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
 <Plug size={12} aria-hidden className="text-[var(--ink-faint)]" />
 {prov} disconnesso — l&apos;agente non vi accede più.
 </p>
 ))}
 {msgFiles.map((record) => (
 <FileCard
 key={record.slug}
 record={record}
 streaming={isLiveFileMessage && record.versions[record.versions.length - 1]?.content !== parsedFiles.files.find((f) => f.id === record.slug)?.content}
 onOpen={setPreviewSlug}
 onRetry={retryFile}
 disabled={isTyping && !isLiveFileMessage}
 // Solo sull'ultima versione: una card vecchia installerebbe contenuto superato.
 appKey={
 canInstallApps &&
 !messages.slice(msgIndex + 1).some((m) => m.files?.some((f) => f.slug === record.slug))
 ? `${activeId}:${record.slug}`
 : undefined
 }
 />
 ))}
 </>
 );
 })()
 ) : (
 <>
 {msg.fromSession && (
 <button
 type="button"
 onClick={() => onOpenSession(msg.fromSession!.id)}
 className="mb-1.5 flex max-w-full items-center gap-1.5 text-xs opacity-75 hover:underline hover:opacity-100"
 >
 <MessagesSquare size={13} className="shrink-0" aria-hidden />
 <span className="truncate">{sessionWorkCopy(locale).fromChat} “{msg.fromSession.title}”</span>
 </button>
 )}
 {msg.autofix && (
 <span className="mb-1.5 flex items-center gap-1.5 text-xs opacity-75">
 <Wrench size={13} aria-hidden /> {sessionWorkCopy(locale).autofix}
 </span>
 )}
 {msg.content}
 {msg.attachments && msg.attachments.length > 0 && (
 <div className="mt-2 flex flex-wrap gap-2">
 {msg.attachments.map((file) =>
 file.kind === "image" && file.previewUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img
 key={file.id}
 src={file.previewUrl}
 alt={file.name || dict.common.imageAttached}
 className="max-h-36 max-w-[180px] rounded-lg object-cover border border-line"
 loading="lazy"
 />
 ) : (
 <span
 key={file.id}
 className="inline-flex items-center rounded-lg surface-tint-strong px-2 py-1 text-[11px]"
 >
 {file.name}
 </span>
 ),
 )}
 </div>
 )}
 </>
 )}
 </div>
 {msg.role === "assistant" && !msg.error ? (
 (() => {
 // Mentre il messaggio sta ancora crescendo niente azioni:
 // copiare/rigenerare un testo a metà non ha senso.
 const msgIsStreaming =
 isTyping && msgIndex === lastSentIndex;
 const canRegenerate =
 !msgIsStreaming &&
 !messages.slice(msgIndex + 1).some((m) => m.role !== "system");
 const feedback = msgFeedback[msg.id];
 if (msgIsStreaming) {
 return (
 <p className="mt-1 text-[10px] text-[var(--ink-faint)] text-start">
 {formatTime(msg.created_at)}
 {liveSince && <> · <LiveSeconds since={liveSince} /></>}
 </p>
 );
 }
 return (
 <div className="mt-1 flex flex-wrap items-center gap-0.5 text-[var(--ink-faint)]">
 <button
 type="button"
 onClick={() => void copyMessageContent(msg)}
 title={copiedMsgId === msg.id ? dict.chat.copied : dict.chat.copyMessage}
 aria-label={dict.chat.copyMessage}
 className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 {copiedMsgId === msg.id ? (
 <Check size={14} className="text-emerald-400" />
 ) : (
 <Copy size={14} />
 )}
 </button>
 <button
 type="button"
 onClick={() => toggleMessageFeedback(msg.id, "up")}
 aria-pressed={feedback === "up"}
 aria-label={dict.chat.goodAnswer}
 title={dict.chat.goodAnswer}
 className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] ${
 feedback === "up" ? "text-emerald-400" : ""
 }`}
 >
 <ThumbsUp size={14} />
 </button>
 <button
 type="button"
 onClick={() => toggleMessageFeedback(msg.id, "down")}
 aria-pressed={feedback === "down"}
 aria-label={dict.chat.badAnswer}
 title={dict.chat.badAnswer}
 className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] ${
 feedback === "down" ? "text-amber-400" : ""
 }`}
 >
 <ThumbsDown size={14} />
 </button>
 {canRegenerate && (
 <button
 type="button"
 onClick={() => regenerateMessage(msg)}
 aria-label={dict.chat.regenerate}
 title={dict.chat.regenerate}
 className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <RotateCcw size={14} />
 </button>
 )}
 {forkButton(msg)}
 <button
 type="button"
 onClick={() => toggleMessagePin(msg.id)}
 aria-pressed={Boolean(msg.pinned)}
 aria-label={actionsCopy.pin}
 title={msg.pinned ? actionsCopy.unpin : actionsCopy.pin}
 className={`${ACTION_BUTTON} ${msg.pinned ? "text-[var(--ink)]" : ""}`}
 >
 <Pin size={14} fill={msg.pinned ? "currentColor" : "none"} />
 </button>
 {"speechSynthesis" in window && (
 <button
 type="button"
 onClick={() => readMessageAloud(msg)}
 aria-label={readingMsgId === msg.id ? actionsCopy.stopReading : actionsCopy.readAloud}
 title={readingMsgId === msg.id ? actionsCopy.stopReading : actionsCopy.readAloud}
 className={`${ACTION_BUTTON} ${readingMsgId === msg.id ? "text-[var(--ink)]" : ""}`}
 >
 {readingMsgId === msg.id ? <Square size={14} /> : <Volume2 size={14} />}
 </button>
 )}
 <span className="ms-1.5 text-[10px] text-neutral-600">
 {formatRelativeTime(msg.created_at, locale)}
 </span>
 {msg.stats && (
 <span
 className="ms-1 text-[10px] tabular-nums text-neutral-600"
 title={t(statsCopy.detail, { input: formatTokens(msg.stats.input), output: formatTokens(msg.stats.output) })}
 >
 · {formatDuration(msg.stats.ms)}
 {msg.stats.input + msg.stats.output > 0 &&
 ` · ${t(statsCopy.tokens, { n: formatTokens(msg.stats.input + msg.stats.output) })}`}
 </span>
 )}
 </div>
 );
 })()
 ) : (
 <div
 className={`mt-1 flex items-center gap-1 text-[var(--ink-faint)] ${
 msg.role === "user" ? "justify-end" : "justify-start"
 }`}
 >
 {msg.role === "user" && !queuedMsgs[msg.id] && forkButton(msg)}
 <span className="text-[10px] text-neutral-600">
 {queuedMsgs[msg.id] ? queueCopy[queuedMsgs[msg.id]] : formatTime(msg.created_at)}
 </span>
 </div>
 )}
 </div>
 </div>
 );
 })
 );
}
