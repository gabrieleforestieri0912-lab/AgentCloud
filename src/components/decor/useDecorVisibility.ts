"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Sospende le animazioni di una decorazione quando la sezione esce dal
 * viewport.
 *
 * Perché: un'animazione CSS che gira su una sezione lontana continua a
 * consumare frame senza che nessuno la veda. Il riscontro (IntersectionObserver)
 * congela l'animazione con `animation-play-state: paused` invece di
 * smontarla: così, al ritorno, l'animazione riprende esattamente da dove
 * era (niente "salto" visibile).
 *
 * Nota: non è un `whileInView` di framer-motion perché qui non c'è nessun
 * elemento animato da framer-motion: sono animazioni CSS pure, e questo
 * hook non deve quindi occuparsi del rendering.
 */
export function useDecorVisibility<T extends HTMLElement>(options?: {
  /** Margine in px attorno al viewport per anticipare l'accensione. */
  rootMargin?: string;
}) {
  const ref = useRef<T>(null);
  // Parte "visibile": l'IntersectionObserver segnala subito lo stato
  // reale appena viene osservato, e senza observer (SSR, test) la
  // decorazione resta animata — meglio così che sparita.
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.isIntersecting);
      },
      { rootMargin: options?.rootMargin ?? "120px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options?.rootMargin]);

  return { ref, visible };
}
