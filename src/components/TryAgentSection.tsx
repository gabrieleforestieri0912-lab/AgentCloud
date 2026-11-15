"use client";

/**
 * Sezione "provalo adesso": un secondo accesso alla chat, funzionante come
 * quello della hero, dentro un contenitore azzurro con bordi arrotondati.
 *
 * Sta subito prima del footer ed è il punto in cui il visitatore prova il
 * prodotto: scrive una richiesta, l'agente risponde in streaming (backend AI
 * reale, come nella hero).
 *
 * Il composer è lo stesso della hero, pezzo per pezzo: stessa scatola di
 * vetro, stesso campo, stesso bottone di invio, stessi
 * allegati. Cambia solo il colore del pannello che lo contiene.
 *
 * Lo sfondo è il cielo azzurro del brand con la costellazione di nodi del
 * logo: niente nuvole, solo il motivo del logo.
 */
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLanguage } from "./LanguageProvider";
import { useAccountSession } from "@/lib/use-account-session";
import DemoLimitModal from "./DemoLimitModal";
import MarkdownText from "./MarkdownText";
import LinkAwareTextarea from "./LinkAwareTextarea";
import {
 AttachmentChips,
 DropHint,
 chatAttachLabels,
 useChatAttachments,
} from "@/components/ChatAttachments";
import {
 buildVisionText,
 composeUserContent,
 toVisionBlocks,
} from "@/lib/chat-attachments";
import { NodeConstellation } from "@/components/decor";
import { landingChatUrl } from "@/lib/landing-chat";

export default function TryAgentSection() {
 const { dict } = useLanguage();
 const router = useRouter();
 const ta = dict.tryAgent;
 const { isAuthed } = useAccountSession();
 const attachLabels = chatAttachLabels(dict);
 const attach = useChatAttachments();
 const [input, setInput] = useState("");
 const [answer, setAnswer] = useState("");
 const [isBusy, setIsBusy] = useState(false);
 const [failed, setFailed] = useState(false);
 const [showAuth, setShowAuth] = useState(false);
 const [showLimit, setShowLimit] = useState(false);
 const textareaRef = useRef<HTMLTextAreaElement>(null);

 async function send() {
  const text = input;
  // Il prompt accompagna l'utente in chat, dove l'accesso precede l'invio.
  if (!text.trim() && attach.attachments.length === 0) return;
  if (!isAuthed) {
   if (text.trim()) router.push(landingChatUrl(text.trim()));
   else setShowAuth(true);
   return;
  }
  const pending = attach.take();
  setInput("");
  setAnswer("");
  setFailed(false);
  setIsBusy(true);
  const controller = new AbortController();
  try {
   const apiText = composeUserContent(text, pending);
   const visionBlocks = toVisionBlocks(pending);
   const hasImages = visionBlocks.length > 0;
   const visionText = buildVisionText(apiText, hasImages);
   const apiContent: unknown = hasImages
    ? ([{ type: "text" as const, text: visionText }, ...visionBlocks] as unknown)
    : apiText;
   const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
     provider: "xt",
     surface: "demo",
     messages: [{ role: "user", content: apiContent as unknown }],
    }),
    signal: controller.signal,
   });
   // Quota gratuita esaurita: lo decide il server (402).
   if (res.status === 402) {
    setShowLimit(true);
    return;
   }
   if (!res.ok || !res.body) throw new Error("chat unavailable");
   const reader = res.body.getReader();
   const decoder = new TextDecoder();
   let buffer = "";
   while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
     if (!line.startsWith("data: ")) continue;
     let json: { type?: string; content?: string };
     try {
      json = JSON.parse(line.slice(6));
     } catch {
      continue;
     }
     if (json.type === "text" && typeof json.content === "string") {
      setAnswer((prev) => prev + json.content);
     }
     if (json.type === "done") break;
    }
   }
  } catch {
   // Errore onesto: niente risposte preconfezionate al posto dell'agente.
   setFailed(true);
  } finally {
   setIsBusy(false);
   textareaRef.current?.focus();
  }
 }

 function handleKeyDown(e: React.KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
   e.preventDefault();
   send();
  }
 }

 return (
  <section id="try-agent" className="relative py-16 sm:py-20">
   <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
    {/* Contenitore arrotondato con il cielo del brand: la costellazione di
        nodi sta dietro, sopra il gradiente e sotto il testo. */}
    <div className="try-sky relative isolate overflow-hidden rounded-[32px] border border-line-soft px-5 py-12 sm:px-10 sm:py-16 lg:px-16">
     <NodeConstellation className="-z-10 inset-x-0 top-0 h-[240px] w-full opacity-70" />

     <motion.div
      className="relative mx-auto max-w-3xl text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
     >
      <h2 className="try-ink text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
       {ta.title}
      </h2>
      {/* La frase sopra l'input: cosa succede se scrivi. */}
      <p className="try-ink mx-auto mt-3 max-w-xl text-base leading-7 sm:text-lg">
       {ta.phrase}
      </p>

      {/* Composer: stessa grammatica della hero, pezzo per pezzo. */}
      <div
       onDragEnter={attach.onDragEnter}
       onDragOver={attach.onDragOver}
       onDragLeave={attach.onDragLeave}
       onDrop={attach.makeDrop(attachLabels)}
       className="surface-glass-60 backdrop-blur-2xl rounded-[32px] border border-line transition-colors duration-500 ease-out flex flex-col relative focus-within:border-brand-500/40 mt-8 text-start shadow-lg shadow-black/25"
      >
       <DropHint visible={attach.dragOver} text={attachLabels.dropHint} />
       <div
        className="relative px-5 sm:px-6 pb-4 pt-4"
        onClick={(e) => {
         // I pulsanti gestiscono il click da soli: senza questa guardia
         // il focus ruberebbe il tasto a chi sta cliccando.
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

        <LinkAwareTextarea
         inputRef={textareaRef}
         value={input}
         onChange={setInput}
         onKeyDown={handleKeyDown}
         onPaste={attach.makePaste(attachLabels)}
         placeholder={ta.placeholder}
         rows={1}
         wrapperClassName="w-full"
         className="leading-[26px] font-medium pt-1 pb-2 text-[15px] sm:text-[16px]"
         style={{ minHeight: "80px", maxHeight: "180px" }}
        />

        {/* Invio in basso a destra */}
        <div className="flex justify-end pt-1 pe-0.5">
         <button
          type="button"
          onClick={send}
          disabled={
           (!input.trim() && attach.attachments.length === 0) || isBusy
          }
          aria-label={ta.send}
          title={ta.send}
          className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 disabled:cursor-not-allowed ${
           (!input.trim() && attach.attachments.length === 0) || isBusy
            ? "surface-sunken text-neutral-600 shadow-none"
            : "bg-brand-500 text-white hover:bg-brand-600 active:scale-[0.98]"
          }`}
         >
          {isBusy ? (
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

      {/* Risposta: la bolla appare sotto il campo mentre lo streaming
          arriva, senza spostare niente sopra. */}
      {(answer || failed) && (
       <div className="mt-6 rounded-2xl border border-line-strong surface-tint-soft p-4 text-start backdrop-blur-sm sm:p-5">
        {failed ? (
         <p className="try-ink text-sm">{dict.hero.aiError}</p>
        ) : (
         <div className="prose-sm try-ink text-sm leading-6 [&_a]:try-ink [&_code]:try-ink [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:try-ink">
          <MarkdownText text={answer} />
         </div>
        )}
       </div>
      )}

      <p className="try-ink mt-4 text-center text-xs font-semibold">
       {ta.disclaimer}
      </p>
     </motion.div>
    </div>
   </div>

   <DemoLimitModal open={showLimit} onClose={() => setShowLimit(false)} />
   <DemoLimitModal
    open={showAuth}
    onClose={() => setShowAuth(false)}
    description={dict.demoLimitModal.signInToSend}
    showGuestOption={false}
    showRedirectNote={false}
   />
  </section>
 );
}
