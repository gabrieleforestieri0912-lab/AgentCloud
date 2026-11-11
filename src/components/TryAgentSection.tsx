"use client";

/**
 * Sezione "provalo adesso": un secondo accesso alla chat, funzionante come
 * quello della hero, dentro un contenitore azzurro con bordi arrotondati.
 *
 * Sta subito prima del footer ed è il punto in cui il visitatore prova il
 * prodotto senza registrarsi: scrive una richiesta, l'agente risponde in
 * streaming (backend AI reale, come nella hero).
 *
 * Lo sfondo è il cielo azzurro del brand con la costellazione di nodi del
 * logo: niente nuvole, solo il motivo del logo.
 */
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageProvider";
import { useAccountSession } from "@/lib/use-account-session";
import DemoLimitModal from "./DemoLimitModal";
import MarkdownText from "./MarkdownText";
import { NodeConstellation } from "@/components/decor";

export default function TryAgentSection() {
 const { dict } = useLanguage();
 const ta = dict.tryAgent;
 const { isAuthed } = useAccountSession();
 const [input, setInput] = useState("");
 const [answer, setAnswer] = useState("");
 const [isBusy, setIsBusy] = useState(false);
 const [failed, setFailed] = useState(false);
 const [showAuth, setShowAuth] = useState(false);
 const [showLimit, setShowLimit] = useState(false);
 const textareaRef = useRef<HTMLTextAreaElement>(null);

 async function send() {
  const text = input.trim();
  if (!text || isBusy) return;
  // Gli ospiti possono scrivere, ma l'invio chiede l'accesso: la finestra
  // si apre qui (invio), non al focus del campo.
  if (!isAuthed) {
   setShowAuth(true);
   return;
  }
  setInput("");
  setAnswer("");
  setFailed(false);
  setIsBusy(true);
  const controller = new AbortController();
  try {
   const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
     provider: "xt",
     surface: "demo",
     messages: [{ role: "user", content: text }],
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
   setFailed((prev) => prev);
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
  <section id="prova" className="relative py-16 sm:py-20">
   <div className="mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
    {/* Contenitore arrotondato con il cielo del brand: la costellazione di
        nodi sta dietro, sopra il gradiente e sotto il testo. */}
    <div className="relative isolate overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-brand-400 via-brand-500 to-brand-700 px-5 py-12 sm:px-10 sm:py-16 lg:px-16">
     <NodeConstellation className="-z-10 inset-x-0 top-0 h-[240px] w-full opacity-70" />

     <motion.div
      className="relative mx-auto max-w-3xl text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
     >
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
       {ta.title}
      </h2>
      {/* La frase sopra l'input: cosa succede se scrivi. */}
      <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
       {ta.phrase}
      </p>

      {/* Campo: stessa forma e stesso comportamento della hero. */}
      <div className="mt-8 overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-xl shadow-brand-900/20">
       <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        aria-label={ta.placeholder}
        placeholder={ta.placeholder}
        className="block w-full resize-none bg-transparent px-5 pb-2 pt-4 text-left text-[15px] font-medium text-neutral-900 outline-none placeholder:text-neutral-400 sm:px-6 sm:text-base"
        style={{ minHeight: "72px", maxHeight: "180px" }}
       />
       <div className="flex justify-end px-3 pb-3">
        <button
         type="button"
         onClick={send}
         disabled={!input.trim() || isBusy}
         aria-label={ta.send}
         title={ta.send}
         className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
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

      {/* Risposta: la bolla appare sotto il campo mentre lo streaming
          arriva, senza spostare niente sopra. */}
      {(answer || failed) && (
       <div className="mt-6 rounded-2xl border border-white/25 bg-white/10 p-4 text-left backdrop-blur-sm sm:p-5">
        {failed ? (
         <p className="text-sm text-white/90">{dict.hero.aiError}</p>
        ) : (
         <div className="prose-sm text-sm leading-6 text-white [&_a]:text-white [&_code]:text-white [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:text-white">
          <MarkdownText text={answer} />
         </div>
        )}
       </div>
      )}

      <p className="mt-4 text-center text-xs font-semibold text-white/70">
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
