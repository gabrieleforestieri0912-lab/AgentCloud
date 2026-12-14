"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Foto profilo sopra le iniziali: se non carica sparisce e restano quelle.
 * Il controllo al mount serve perché un errore arrivato prima
 * dell'idratazione non fa scattare onError e lascerebbe un'immagine rotta.
 */
export default function AvatarImg({ src, className, alt = "" }: { src: string; className: string; alt?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
  }, [src]);
  if (failedSrc === src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt={alt} referrerPolicy="no-referrer" className={className} onError={() => setFailedSrc(src)} />
  );
}
