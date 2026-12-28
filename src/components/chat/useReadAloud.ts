"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { dictationLanguage } from "@/lib/dictation";
import { speechChunks } from "@/lib/read-aloud";

/** Legge un messaggio alla volta con la voce del sistema; si ferma cambiando chat. */
export function useReadAloud(locale: string, chatId: string | null) {
  const [readingMsgId, setReadingMsgId] = useState<string | null>(null);
  // Fermare una lettura fa arrivare in ritardo i suoi eventi: contano solo quelli dell'ultima.
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setReadingMsgId(null);
  }, []);

  useEffect(() => stop, [chatId, stop]);

  function toggle(id: string, text: string) {
    const wasReading = readingMsgId === id;
    stop();
    const chunks = speechChunks(text);
    if (wasReading || chunks.length === 0) return;
    const current = run.current;
    setReadingMsgId(id);
    chunks.forEach((chunk, i) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = dictationLanguage(locale, navigator.language);
      const finish = () => {
        if (run.current === current) stop();
      };
      utterance.onerror = finish;
      if (i === chunks.length - 1) utterance.onend = finish;
      window.speechSynthesis.speak(utterance);
    });
  }

  return { readingMsgId, toggleReadAloud: toggle };
}
