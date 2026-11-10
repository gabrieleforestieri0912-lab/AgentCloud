"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Dice se il contenitore è (quasi) in viewport.
 *
 * Le decorazioni animate lo usano per fermarsi quando la sezione esce dallo
 * schermo: un'animazione CSS infinita su una sezione lontana continua a
 * consumare compositing senza che nessuno la veda. `rootMargin` anticipa
 * l'accensione, così non si vede il "click" dello start.
 *
 * Se `IntersectionObserver` non esiste, l'animazione resta attiva: meglio
 * viva che bloccata.
 */
export function useDecorInView<T extends HTMLElement = HTMLDivElement>({
  rootMargin = "200px",
  threshold = 0,
}: {
  rootMargin?: string;
  threshold?: number;
} = {}) {
  const ref = useRef<T | null>(null);
  // Parte da `true`: se `IntersectionObserver` non esiste l'animazione resta
  // attiva, e comunque il primo callback dell'observer corregge lo stato.
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return { ref, inView };
}
