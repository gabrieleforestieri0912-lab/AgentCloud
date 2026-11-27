"use client";

/**
 * Hero della landing con mini-chat demo dal vivo.
 *
 * Come funziona: il visitatore può chattare subito (back-end AI reale, niente
 * risposte finte). La conversazione corrente e quelle "salvate" col reset
 * vengono archiviate in localStorage con chiavi dedicate (vedi sotto) e
 * importate da /chat alla prima apertura, così la demo prosegue nella chat
 * completa.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import IntegrationLogoStrip from "./IntegrationLogoStrip";
import { t } from "@/lib/i18n/dictionaries";
import MarkdownText from "./MarkdownText";
import DemoLimitModal from "./DemoLimitModal";
import { useAccountSession, accountTooltipLabel } from "@/lib/use-account-session";
import { PUBLIC_SUPPORT_EMAIL } from "@/lib/email-config";
import {
 AttachmentChips,
 DropHint,
 chatAttachLabels,
 useChatAttachments,
} from "@/components/ChatAttachments";
import { buildVisionText, composeUserContent, toVisionBlocks } from "@/lib/chat-attachments";
import type { ChatAttachment } from "@/lib/chat-attachments";
import LinkAwareTextarea from "@/components/LinkAwareTextarea";
import { useKeyboardViewport } from "@/hooks/useKeyboardViewport";
import { landingChatUrl } from "@/lib/landing-chat";

// La conversazione dell'hero viene salvata qui così la pagina chat completa
// (/chat) la riprende in automatico come conversazione salvata.
export const HERO_CONVERSATION_STORAGE_KEY = "agentcloud_hero_conv";

// Le conversazioni archiviate dal bottone reset dell'hero si accumulano qui
// (lista di array di messaggi); /chat le importa insieme alla bozza live qui
// sopra.
export const HERO_CONVERSATION_HISTORY_KEY = "agentcloud_hero_conv_history";

type HeroMessage = {
 id: string;
 role: "user" | "assistant";
 content: string;
 created_at: string;
 // Bolla di errore: mostra il testo del fallimento più un link di contatto.
 error?: boolean;
 attachments?: Pick<ChatAttachment, "id" | "name" | "kind" | "previewUrl">[];
};

function heroId() {
 return Math.random().toString(36).substring(2, 11);
}

// ─── Component ────────────────────────────────────────────────────────────
// Quanti messaggi gratuiti restano al giorno. Il numero è il PIANO GRATUITO
// (5 al giorno, in totale su demo e agenti): la demo non è un piano a sé, è
// il piano gratis visto da fuori. Il server è l'autorità (contatore unico,
// enforced lato server): questo valore è solo la stima iniziale, aggiornata
// dal server a ogni risposta.
const DEMO_LIMIT = 5;

export default function HeroSection() {
 const { dict } = useLanguage();
 const router = useRouter();
 const attachLabels = chatAttachLabels(dict);
 const attach = useChatAttachments();
 const [input, setInput] = useState("");
 const [animatedPlaceholder, setAnimatedPlaceholder] = useState(
 dict.hero.placeholderEmpty,
 );
 const [messages, setMessages] = useState<HeroMessage[]>([]);
 const [isTyping, setIsTyping] = useState(false);
 // Sessione/avatar dell'account: gli ospiti possono scrivere nell'input, ma
 // l'invio apre il popup di accesso; l'avatar compare nei messaggi utente.
 const {
 avatarUrl: accountAvatarUrl,
 name: accountName,
 email: accountEmail,
 isAuthed,
 } = useAccountSession();
 // Tooltip dell'avatar nei messaggi utente: nome e email quando disponibili.
 const accountTooltip = accountTooltipLabel(accountName, accountEmail);
 const [showLimitModal, setShowLimitModal] = useState(false);
 const [showAuthModal, setShowAuthModal] = useState(false);
 const textareaRef = useRef<HTMLTextAreaElement>(null);
 // Compenso tastiera iOS: in stato "chat" l'hero è h-dvh e la tastiera di
 // Safari non ridimensiona il layout — senza l'altezza reale della viewport
 // visibile il composer resterebbe coperto (stesso hook della chat).
 const { keyboardOpen, visualViewportHeight } = useKeyboardViewport();
 const messagesEndRef = useRef<HTMLDivElement>(null);
 const heroColumnRef = useRef<HTMLDivElement>(null);
 // Stream in corso, interrotto quando l'utente fa reset a metà risposta.
 const streamAbortRef = useRef<AbortController | null>(null);
 // True mentre un reset ha scartato lo stream attivo: i chunk tardivi e il
 // catch handler non devono ripopolare la conversazione azzerata.
 const discardStreamRef = useRef(false);
 // Accumulo progressivo del testo della risposta in streaming. Un ref invece
 // di una `let` locale: il testo viene letto dentro gli updater di
 // setMessages e react-hooks/immutability vieta di mutare valori catturati
 // da una closure; la mutazione di un ref è invece consentita.
 const aiTextRef = useRef("");
 // Streaming in corso anche come ref: i controlli dentro sendText (async) non
 // vedono lo stato React aggiornato di questo render.
 const typingRef = useRef(false);
 // Messaggi premuti con Enter durante la generazione: bolla già visibile,
 // invio automatico appena la risposta in corso finisce.
 const queueRef = useRef<{ text: string; pending: ChatAttachment[] }[]>([]);

 const hasMessages = messages.length > 0 || isTyping;
 const userCount = messages.filter((m) => m.role === "user").length;
 // Quota gratuita residua, come la conosce il SERVER (l'unico contatore
 // valido). Finché non arriva la prima risposta si usa la stima locale.
 const [demoQuota, setDemoQuota] = useState<{
 remaining: number;
 limit: number;
 } | null>(null);
 const limit = demoQuota?.limit ?? DEMO_LIMIT;
 const remaining = demoQuota
 ? demoQuota.remaining
 : Math.max(0, DEMO_LIMIT - userCount);

 // Auto-resize della textarea
 useEffect(() => {
 const ta = textareaRef.current;
 if (!ta) return;
 ta.style.height = "auto";
 const minH = 80; const maxH = 180; ta.style.height = `${Math.max(minH, Math.min(ta.scrollHeight, maxH))}px`;
 }, [input]);

 // Alterna esempi di richieste per avviare un business online, simulando la
 // digitazione e la cancellazione con un cursore in coda al testo.
 useEffect(() => {
 if (hasMessages || input) return;

 const prompts = dict.hero.placeholderPrompts;
 const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
 if (reducedMotion.matches) {
 // Init in microtask: niente setState sincrono dentro l'effetto.
 queueMicrotask(() => {
 setAnimatedPlaceholder(prompts[0] ?? dict.hero.placeholderEmpty);
 });
 return;
 }

 const characters = (text: string) => Array.from(text);
 let promptIndex = Math.floor(Math.random() * prompts.length);
 let characterIndex = 0;
 let phase: "typing" | "pause" | "deleting" = "typing";
 let pauseTicks = 0;
 let cursorVisible = true;
 let timer: ReturnType<typeof setTimeout>;

 const tick = () => {
 const prompt = characters(prompts[promptIndex] ?? dict.hero.placeholderEmpty);

 if (phase === "typing") {
 characterIndex += 1;
 setAnimatedPlaceholder(`${prompt.slice(0, characterIndex).join("")}▏`);
 if (characterIndex === prompt.length) {
 phase = "pause";
 pauseTicks = 0;
 }
 timer = setTimeout(tick, phase === "pause" ? 450 : 65);
 return;
 }

 if (phase === "pause") {
 cursorVisible = !cursorVisible;
 setAnimatedPlaceholder(
 `${prompt.join("")}${cursorVisible ? "▏" : ""}`,
 );
 pauseTicks += 1;
 if (pauseTicks >= 5) phase = "deleting";
 timer = setTimeout(tick, 450);
 return;
 }

 if (characterIndex > 0) {
 characterIndex -= 1;
 setAnimatedPlaceholder(`${prompt.slice(0, characterIndex).join("")}▏`);
 timer = setTimeout(tick, 32);
 return;
 }

 if (prompts.length > 1) {
 const nextPromptIndex = Math.floor(Math.random() * (prompts.length - 1));
 promptIndex =
 nextPromptIndex >= promptIndex ? nextPromptIndex + 1 : nextPromptIndex;
 }
 phase = "typing";
 timer = setTimeout(tick, 300);
 };

 // Init in microtask: niente setState sincrono dentro l'effetto.
 queueMicrotask(() => {
 setAnimatedPlaceholder("");
 });
 timer = setTimeout(tick, 300);
 return () => clearTimeout(timer);
 }, [
 dict.hero.placeholderEmpty,
 dict.hero.placeholderPrompts,
 hasMessages,
 input,
 ]);

 // Tiene in vista il messaggio più recente. Scorre la COLONNA centrale
 // dell'hero, che è l'unico contenitore scrollabile della sezione: l'area
 // messaggi cresce con la conversazione e non ha una scrollbar propria,
 // altrimenti in sezione comparivano due scrollbar.
 const scrollToBottom = useCallback(() => {
 const column = heroColumnRef.current;
 if (column) {
 column.scrollTop = column.scrollHeight;
 }
 }, []);

 useEffect(() => {
 scrollToBottom();
 }, [messages, isTyping, scrollToBottom]);

 // Salva la conversazione dell'hero in locale così la pagina chat completa
 // (/chat) la importa in automatico come conversazione salvata.
 useEffect(() => {
 if (messages.length === 0) return;
 try {
 localStorage.setItem(
 HERO_CONVERSATION_STORAGE_KEY,
 JSON.stringify(messages),
 );
 } catch {
 // Storage non disponibile — la chat completa riparte semplicemente da zero.
 }
 }, [messages]);

 // Quando una conversazione lunga supera un viewport basso la sezione resta
 // ancorata allo schermo: a scorrere è la colonna centrale, fissata in
 // basso così l'input resta visibile.

 // Mostra subito la bolla utente della demo (riusata da invio immediato e
 // coda, così il messaggio premuto durante la generazione è visibile subito).
 function appendHeroUserMsg(text: string, pending: ChatAttachment[]) {
 const trimmed = text.trim();
 const hasImages = toVisionBlocks(pending).length > 0;
 const userMsg: HeroMessage = {
 id: heroId(),
 role: "user",
 content: trimmed || (hasImages ? dict.common.imageAttached : pending.map((a) => a.name).join(", ") || dict.common.fileAttached),
 created_at: new Date().toISOString(),
 attachments: pending.map((a) => ({
 id: a.id,
 name: a.name,
 kind: a.kind,
 previewUrl: a.previewUrl,
 })),
 };
 setMessages((prev) => [...prev, userMsg]);
 }

 async function sendText(text: string, pending: ChatAttachment[] = [], preAdded = false) {
 const trimmed = text.trim();
 const hasAttachments = pending.length > 0;
 if ((!trimmed && !hasAttachments) || typingRef.current) return;
 // Limite demo: scorciatoia per i visitatori (conta i messaggi di questa
 // sessione). L'autorità è il SERVER: il contatore dei messaggi gratuiti
 // al giorno è unico e vale per demo e agenti insieme. Saltato per i
 // messaggi in coda (già accettati con Enter).
 if (!preAdded && !isAuthed && userCount >= DEMO_LIMIT) {
 setShowLimitModal(true);
 return;
 } if (!preAdded) {
 setInput("");
 if (textareaRef.current) textareaRef.current.style.height = "auto";
 }

 const apiText = composeUserContent(trimmed, pending);
 const visionBlocks = toVisionBlocks(pending);
 const hasImages = visionBlocks.length > 0;
 const visionText = buildVisionText(apiText, hasImages);
 const apiContent: unknown = hasImages ? ([{ type: "text" as const, text: visionText }, ...visionBlocks] as unknown) : apiText;

 if (!preAdded) appendHeroUserMsg(trimmed, pending);
 typingRef.current = true;
 setIsTyping(true);

 const aiMsgId = heroId();

 // Prova prima l'endpoint chat basato su Claude, senza risposte locali di ripiego.
 discardStreamRef.current = false;
 try {
 const controller = new AbortController();
 streamAbortRef.current = controller;
 // Guardia generosa: l'endpoint invia subito gli header, ma il primo token
 // può tardare sui cold start (compilazione route, boot serverless, query
 // live sui dati piattaforma). 45s copre questi casi senza restare appesi
 // per sempre a un backend davvero morto.
 const timeout = setTimeout(() => controller.abort(), 45000);
 const res = await fetch("/api/chat", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 // La demo hero usa SEMPRE la chiave economica xKiro, mai Claude.
 provider: "xt",
 // Superficie "demo": il server applica il contatore unico dei
 // messaggi gratuiti al giorno (lo stesso degli agenti) e non tocca
 // il pool di token dei piani.
 surface: "demo",
 messages: [{ role: "user", content: apiContent as unknown }],
 }),
 signal: controller.signal,
 });
 clearTimeout(timeout);

 if (!res.ok) {
 // Il piano gratuito è finito: lo decide il server (402). Si mostra la
 // finestra di accesso, che è la risposta giusta per un visitatore.
 if (res.status === 402) {
 setDemoQuota({ remaining: 0, limit: DEMO_LIMIT });
 setShowLimitModal(true);
 return;
 }
 throw new Error("AI backend unavailable");
 }
 if (!res.body) throw new Error("AI backend unavailable");

 const reader = res.body.getReader();
 const decoder = new TextDecoder();
 let buffer = "";
 let assistantAppended = false;
 aiTextRef.current = "";

 while (true) {
 const { done, value } = await reader.read();
 if (done) break;

 buffer += decoder.decode(value, { stream: true });
 const lines = buffer.split("\n");
 buffer = lines.pop() || "";

 for (const line of lines) {
 if (!line.startsWith("data: ")) continue;
 let json: {
 type?: string;
 content?: string;
 quota?: { remaining?: number; limit?: number } | null;
 };
 try {
 json = JSON.parse(line.slice(6));
 } catch {
 continue;
 }

 if (json.type === "text" && typeof json.content === "string") {
 aiTextRef.current += json.content;
 const assistantText = aiTextRef.current;
 if (!assistantAppended) {
 assistantAppended = true;
 setMessages((prev) => [
 ...prev,
 {
 id: aiMsgId,
 role: "assistant",
 content: assistantText,
 created_at: new Date().toISOString(),
 },
 ]);
 } else {
 setMessages((prev) =>
 prev.map((msg) =>
 msg.id === aiMsgId
 ? { ...msg, content: assistantText }
 : msg,
 ),
 );
 }
 }

 if (json.type === "done") {
 // Il server rimanda quanti messaggi gratuiti restano oggi: è
 // l'unico contatore valido (demo + agenti insieme).
 const quota = json.quota;
 if (quota && typeof quota.remaining === "number") {
 setDemoQuota({
 remaining: quota.remaining,
 limit:
 typeof quota.limit === "number" ? quota.limit : DEMO_LIMIT,
 });
 }
 break;
 }
 }
 }

 // Stream terminato senza contenuto — trattalo come errore del backend.
 if (!aiTextRef.current.trim()) throw new Error("Empty response");
 } catch {
 if (discardStreamRef.current) return;
 // Niente risposte preimpostate: la chat dell'hero usa il backend AI live.
 // Quando il backend AI non è raggiungibile (timeout, API key mancante,
 // errore del provider), mostra un errore onesto invece di una risposta
 // preconfezionata.
 setMessages((prev) => [
 ...prev,
 {
 id: aiMsgId,
 role: "assistant",
 content: dict.hero.aiError,
 created_at: new Date().toISOString(),
 error: true,
 },
 ]);
 } finally {
 streamAbortRef.current = null;
 }

 if (discardStreamRef.current) return;
 typingRef.current = false;
 setIsTyping(false);
 textareaRef.current?.focus();

 // Coda: messaggi premuti con Enter mentre la demo generava. La bolla è già
 // visibile, ora che la risposta è completa partono davvero.
 const next = queueRef.current.shift();
 if (next) await sendText(next.text, next.pending, true);
 }

 async function handleSend() {
 const text = input;
 // Guard PRIMA di take(): se l'invio verrà rifiutato (limite demo raggiunto)
 // gli allegati restano nei chip invece di essere consumati e persi
 // silenziosamente.
 if (!text.trim() && attach.attachments.length === 0) return;
 // Il prompt accompagna l'utente in chat, dove l'accesso precede l'invio.
 if (!isAuthed) {
 if (text.trim()) router.push(landingChatUrl(text.trim()));
 else setShowAuthModal(true);
 return;
 }
 if (userCount >= DEMO_LIMIT) {
 setShowLimitModal(true);
 return;
 }
 const pending = attach.take();
 // Stream in corso: messaggio in coda, bolla subito visibile.
 if (typingRef.current) {
 appendHeroUserMsg(text, pending);
 setInput("");
 queueRef.current.push({ text, pending });
 return;
 }
 await sendText(text, pending);
 }

 function handleKeyDown(e: React.KeyboardEvent) {
 if (e.key === "Enter" && !e.shiftKey) {
 e.preventDefault();
 handleSend();
 }
 }

 // Salva una conversazione demo conclusa nella lista cronologia importata da /chat.
 function saveToChatHistory(conversation: HeroMessage[]) {
 if (conversation.length === 0) return;
 try {
 const raw = localStorage.getItem(HERO_CONVERSATION_HISTORY_KEY);
 let list: HeroMessage[][] = [];
 if (raw) {
 const parsed = JSON.parse(raw);
 if (Array.isArray(parsed)) list = parsed as HeroMessage[][];
 }
 list.push(conversation);
 // Conserva solo le più recenti per evitare una crescita illimitata.
 if (list.length > 30) list = list.slice(list.length - 30);
 localStorage.setItem(
 HERO_CONVERSATION_HISTORY_KEY,
 JSON.stringify(list),
 );
 } catch {
 // Storage non disponibile — la conversazione semplicemente non viene archiviata.
 }
 }

 // Reset della chat demo: salva la conversazione corrente nella cronologia
 // della chat reale, poi svuota la casella così si può fare una nuova domanda.
 function handleReset() {
 saveToChatHistory(messages);
 discardStreamRef.current = true;
 streamAbortRef.current?.abort();
 attach.clear();
 // I messaggi in coda appartengono alla conversazione appena azzerata.
 queueRef.current = [];
 typingRef.current = false;
 setIsTyping(false);
 setMessages([]);
 setInput("");
 try {
 // La conversazione è ora in cronologia; elimina la bozza live così /chat
 // non la importa due volte.
 localStorage.removeItem(HERO_CONVERSATION_STORAGE_KEY);
 } catch {
 // ignora
 }
 textareaRef.current?.focus();
 }

 const hasStreamedContent = messages.some(
 (m) => m.role === "assistant" && m.content.length > 0,
 );

 // L'hero resta ancorato al viewport (`h-dvh`) in entrambi gli stati così la
 // colonna centrale non si sposta quando la chat demo cresce. A
 // riposo il contenuto è centrato verticalmente; in chat, la colonna centrale
 // scorre internamente sugli schermi bassi invece di allungare la sezione.
 return (
 <section
 className={`hero-section relative overflow-hidden px-4 sm:px-6 flex items-center justify-center ${
 hasMessages
 ? "h-dvh py-6 sm:py-10 lg:py-12"
 // A riposo la sezione può superare il viewport: con un'altezza
 // fissa il contenuto veniva tagliato da un bordo netto e non
 // raggiungibile con lo scroll.
 : "min-h-dvh pt-24 sm:pt-32 lg:pt-40 pb-12 sm:pb-20 lg:pb-28"
 }`}
 // Stato chat + tastiera aperta: altezza esplicita alla parte visibile
 // reale, così composer e messaggi stanno sopra la tastiera (solo qui:
 // a riposo forzare un'altezza taglierebbe il contenuto centrato).
 style={
 hasMessages && keyboardOpen && visualViewportHeight
 ? { height: `${visualViewportHeight}px` }
 : undefined
 }
 >
 {/* I keyframe di float vivono in globals.css (condivisi con la waitlist). */}
 <style>{`
 @keyframes fade-in-up {
 from { opacity: 0; transform: translateY(8px); }
 to { opacity: 1; transform: translateY(0); }
 }
 .animate-fade-in {
 animation: fade-in-up 0.5s ease-out both;
 }
 `}</style>

 {/* Wrapper flessibile esterno per schermi larghi */}
 <div
 className={`w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] mx-auto relative ${
 hasMessages ? "h-full min-h-0 flex items-center justify-center" : ""
 }`}
 >
 {/* CONTENUTO HERO */}
 <motion.div
 ref={heroColumnRef}
 className={`no-scrollbar relative z-content w-full px-2 sm:px-4 ${
 hasMessages
 ? "mx-auto max-w-3xl text-center max-h-full min-h-0 overflow-y-auto overscroll-contain"
 : ""
 }`}
 initial="hidden"
 animate="visible"
 variants={{
 hidden: { opacity: 0 },
 visible: {
 opacity: 1,
 transition: {
 staggerChildren: 0.08,
 },
 },
 }}
 >
 <div
 className={
 hasMessages
 ? "w-full"
 : "grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
 }
 >
 {!hasMessages && (
 <div className="text-center lg:col-span-6 lg:text-start">
 <motion.h1
 className="relative z-content text-[clamp(2rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
 variants={{
 hidden: { opacity: 0, y: 20 },
 visible: {
 opacity: 1,
 y: 0,
 transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
 },
 }}
 >
 {dict.hero.shopifyH1}
 </motion.h1>

 <motion.p
 className="mx-auto mt-5 max-w-xl text-base sm:text-lg font-medium leading-relaxed text-[var(--ink-muted)] lg:mx-0"
 variants={{
 hidden: { opacity: 0, y: 20 },
 visible: {
 opacity: 1,
 y: 0,
 transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
 },
 }}
 >
 {dict.hero.shopifySubtitle}
 </motion.p>

 <motion.div
 className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
 variants={{
 hidden: { opacity: 0, y: 20 },
 visible: {
 opacity: 1,
 y: 0,
 transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
 },
 }}
 >
 <Link
 href="/signup"
 className="o3d-button inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-colors hover:bg-brand-600 active:scale-[0.98]"
 >
 {dict.hero.ctaStartFree}
 <ArrowRight size={16} />
 </Link>
 <a
 href="#how-it-works"
 className="inline-flex items-center gap-2 rounded-full border border-line surface-base px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-brand-500/40"
 >
 <Play size={14} className="text-brand-400" />
 {dict.hero.ctaWatchDemo}
 </a>
 </motion.div>

 <motion.p
 className="mt-4 text-xs font-medium text-[var(--ink-faint)]"
 variants={{
 hidden: { opacity: 0 },
 visible: {
 opacity: 1,
 transition: { duration: 0.6, delay: 0.15 },
 },
 }}
 >
 {dict.hero.noCardNote}
 </motion.p>
 </div>
 )}

 {/* ── Browser Frame con Live Chat Demo ── */}
 <motion.div
 className={`relative ${
 hasMessages ? "mx-auto max-w-2xl" : "lg:col-span-6"
 }`}
 variants={{
 hidden: { opacity: 0, y: 24 },
 visible: {
 opacity: 1,
 y: 0,
 transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
 },
 }}
 >
 <div
 className="o3d-panel rounded-2xl border border-line flex flex-col relative overflow-hidden"
 onDragEnter={attach.onDragEnter}
 onDragOver={attach.onDragOver}
 onDragLeave={attach.onDragLeave}
 onDrop={attach.makeDrop(attachLabels)}
 >
 {/* Browser Frame Header */}
 <div className="flex items-center justify-between border-b border-line/70 px-4 py-2.5 surface-sunken/50">
 <div className="flex items-center gap-1.5" aria-hidden="true">
 <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
 <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
 <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
 </div>
 <div className="rounded-md border border-line/60 surface-base/80 px-3 py-0.5 text-[11px] font-medium text-[var(--ink-faint)]">
 app.agentcloud.agency/chat
 </div>
 <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400">
 <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
 Live
 </span>
 </div>
 {/* Trascinamento file: copre l'intera casella, messaggi compresi. */}
 <DropHint visible={attach.dragOver} text={attachLabels.dropHint} />
 {/* ── Messages area ── */}
 {hasMessages && (
 <div className="px-5 pt-5 pb-2 space-y-3 text-start">
 {messages.map((msg) => (
 <div
 key={msg.id}
 className={`flex items-end gap-2.5 ${
 msg.role === "user" ? "justify-end" : "justify-start"
 }`}
 >
 {msg.role === "assistant" && (
 <Image
 src="/agentcloud.png"
 alt="AgentCloud"
 width={28}
 height={28}
 className="w-7 h-7 shrink-0"
 />
 )}
 <div
 className={`max-w-[80%] text-sm leading-relaxed ${
 msg.role === "user"
 ? "text-white font-medium whitespace-pre-wrap"
 : "text-[var(--ink)]"
 }`}
 >
 {msg.role === "assistant" ? (
 <>
 <MarkdownText text={msg.content} />
 {msg.error && (
 <a
 href={`mailto:${PUBLIC_SUPPORT_EMAIL}`}
 className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-400 underline decoration-brand-400/40 underline-offset-2 hover:text-brand-300 transition-colors"
 >
 {dict.common.contactSupport}
 </a>
 )}
 </>
 ) : (
 <>
 {msg.content}
 {msg.attachments && msg.attachments.length > 0 && (
 <span className="mt-1.5 flex flex-wrap gap-1.5">
 {msg.attachments.map((file) =>
 file.kind === "image" && file.previewUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img
 key={file.id}
 src={file.previewUrl}
 alt={file.name || dict.common.imageAttached}
 className="max-h-20 max-w-30 rounded-lg object-cover border border-line"
 loading="lazy"
 />
 ) : (
 <span
 key={file.id}
 className="inline-flex items-center rounded-lg surface-tint-soft px-2 py-1 text-[11px] text-[var(--ink)]/80"
 >
 {file.name}
 </span>
 ),
 )}
 </span>
 )}
 </>
 )}
 </div>
 {msg.role === "user" && (
 <div
 className="relative w-7 h-7 rounded-full chip flex items-center justify-center shrink-0 overflow-hidden"
 title={accountTooltip ?? undefined}
 aria-label={accountTooltip ?? undefined}
 >
 {/* Fallback iniziale: icona persona, resta visibile se l'avatar non carica. */}
 <svg
 width="14"
 height="14"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 strokeLinecap="round"
 strokeLinejoin="round"
 className="text-[var(--ink-quiet)]"
 aria-hidden="true"
 >
 <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
 <circle cx="12" cy="7" r="4" />
 </svg>
 </div>
 )}
 </div>
 ))}

 {/* Indicatore di digitazione */}
 {isTyping && !hasStreamedContent && (
 <div className="flex items-end gap-2.5 justify-start">
 <Image
 src="/agentcloud.png"
 alt="AgentCloud"
 width={28}
 height={28}
 className="w-7 h-7 shrink-0"
 />
 <div className="surface-sunken-60 backdrop-blur-xl border border-line rounded-2xl rounded-bl-md px-4 py-3">
 <div className="flex gap-1 items-center">
 <span
 className="w-1.5 h-1.5 dot-bright rounded-full animate-bounce"
 style={{ animationDelay: "0ms" }}
 />
 <span
 className="w-1.5 h-1.5 dot-bright rounded-full animate-bounce"
 style={{ animationDelay: "150ms" }}
 />
 <span
 className="w-1.5 h-1.5 dot-bright rounded-full animate-bounce"
 style={{ animationDelay: "300ms" }}
 />
 </div>
 </div>
 </div>
 )}
 <div ref={messagesEndRef} />
 </div>
 )}

 {/* ── Composer ───────────────────────────────────────────────
 Forma a pillola grande: tutte le altre opzioni stanno in
 cima, il testo occupa il corpo della casella e l'invio è in
 basso a destra (stessa grammatica della chat completa).
 Cliccare il box mette a fuoco l'input e, per gli ospiti,
 apre la finestra di accesso. */}
 <div
 className={`relative px-5 sm:px-6 pb-4 ${hasMessages ? "border-t border-line pt-4" : "pt-4"}`}
 onClick={(e) => {
 // I pulsanti gestiscono il click da soli: senza questa
 // guardia il focus ruberebbe il tasto a chi sta cliccando.
 if ((e.target as HTMLElement).closest("button")) return;
 textareaRef.current?.focus();
 }}
 >
 {attach.attachments.length > 0 && (
 <AttachmentChips
 items={attach.attachments}
 onRemove={attach.remove}
 removeLabel={(name) =>
 dict.chat.removeAttachment.replace("{name}", name)
 }
 imageAlt={dict.common.imageAttached}
 />
 )}
 {attach.notice && (
 <p className="pb-2 text-xs text-brand-400 text-start">{attach.notice}</p>
 )}

 {/* Pulsante reset chat (solo quando ci sono messaggi) */}
 {hasMessages && (
 <div className="flex items-center justify-end pb-1">
 <button
 id="hero-reset-btn"
 type="button"
 onClick={handleReset}
 aria-label={dict.hero.resetChat}
 title={dict.hero.resetChat}
 className="touch-target shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:surface-tint-soft-hover transition-colors"
 >
 <svg
 width="15"
 height="15"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 strokeLinecap="round"
 strokeLinejoin="round"
 >
 <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
 <path d="M3 3v5h5" />
 </svg>
 </button>
 </div>
 )}

 <LinkAwareTextarea
 inputRef={textareaRef}
 value={input}
 onChange={setInput}
 onFocus={() => {
 // Solo su puntatore touch: l'offset serve a tener il campo sopra la
 // tastiera iOS/Safari. Su desktop non c'è tastiera e lo scroll
 // sposterebbe la pagina a ogni click sull'input.
 if (!window.matchMedia("(pointer: coarse)").matches) return;
 // A riposo la sezione resta alta come il documento e la
 // tastiera iOS si apre SOPRA il layout: riportare il
 // campo nel terzo centrale della parte visibile lo
 // tiene sopra la tastiera finché l'utente scrive.
 const el = textareaRef.current;
 if (!el) return;
 window.setTimeout(() => {
 el.scrollIntoView({ block: "center", behavior: "smooth" });
 }, 350);
 }}
 onKeyDown={handleKeyDown}
 onPaste={attach.makePaste(attachLabels)}
 placeholder={
 hasMessages
 ? dict.hero.placeholderContinued
 : animatedPlaceholder
 }
 rows={1}
 wrapperClassName="w-full"
 className="no-focus-ring leading-[26px] font-medium pt-1 pb-2 text-[15px] sm:text-[16px]"
 style={{ minHeight: "80px", maxHeight: "180px" }}
 />

 {/* Invio in basso a destra */}
 <div className="flex justify-end pt-1 pe-0.5">
 <button
 id="hero-send-btn"
 onClick={handleSend}
 disabled={(!input.trim() && attach.attachments.length === 0) || isTyping}
 aria-label={dict.hero.sendMessage}
 title={dict.hero.sendMessage}
 className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 disabled:cursor-not-allowed ${
 (!input.trim() && attach.attachments.length === 0) || isTyping
 ? "surface-sunken text-neutral-600 shadow-none"
 : "bg-brand-500 text-white hover:bg-brand-600 active:scale-[0.98]"
 }`}
 >
 {isTyping ? (
 <svg
 width="18"
 height="18"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2.5"
 strokeLinecap="round"
 className="animate-spin"
 aria-hidden="true"
 >
 <path d="M21 12a9 9 0 1 1-6.2-8.56" />
 </svg>
 ) : (
 <svg
 width="18"
 height="18"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2.5"
 strokeLinecap="round"
 strokeLinejoin="round"
 aria-hidden="true"
 >
 <path d="M12 19V5M5 12l7-7 7 7" />
 </svg>
 )}
 </button>
 </div>
 </div>
 </div>

 {/* ── CTA apri chat completa ── */}
 {hasMessages && (
 <div className="mt-3 text-center">
 <Link
 href="/chat"
 className="text-xs font-semibold text-[var(--ink-faint)] hover:text-brand-400 transition-colors inline-flex items-center gap-1.5"
 >
 {dict.hero.openFullChat}
 <svg
 width="12"
 height="12"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2.5"
 strokeLinecap="round"
 strokeLinejoin="round"
 >
 <path d="M7 17 17 7M17 7H7M17 7v10" />
 </svg>
 </Link>
 </div>
 )}
 </motion.div>

 {hasMessages && !isAuthed && (
 <p className="mt-3 text-center text-xs font-semibold text-[var(--ink-faint)]">
 {remaining > 0
 ? t(dict.hero.demoRemaining, { remaining, limit })
 : dict.hero.demoLimitReached}
 </p>
 )}
 </div>
 {!hasMessages && <IntegrationLogoStrip />}
 </motion.div>
 </div>

 <DemoLimitModal open={showLimitModal} onClose={() => setShowLimitModal(false)} />
 <DemoLimitModal
 open={showAuthModal}
 onClose={() => setShowAuthModal(false)}
 description={dict.demoLimitModal.signInToSend}
 showGuestOption={false}
 showRedirectNote={false}
 />
 </section>
 );
}
