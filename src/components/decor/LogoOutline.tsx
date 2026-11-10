/**
 * Sagoma del logo (nuvola + linee a circuito con nodi) ricostruita come
 * SVG a linea semplice.
 *
 * Perché non il PNG: al 4-6% di opacità serve solo la linea di
 * contorno, e un PNG a 54 KB (l'immagine trasparente) imposta un
 * decode che non serve. Qui il tracciato è geometria, quindi costa
 * quasi nulla e si può cambiare spessore e opacità da CSS.
 *
 * Il disegno riprende il logo ufficiale: profilo a nuvola in alto,
 * tre linee a circuito che salgono verso un nodo centrale e due nodi
 * laterali.
 *
 * Il colore viene dalla classe Tailwind in `toneClassName`.
 */
export default function LogoOutline({
  className = "",
  toneClassName = "text-brand-500/10",
}: {
  className?: string;
  toneClassName?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 420"
      preserveAspectRatio="xMidYMid meet"      className={`pointer-events-none absolute ${toneClassName} ${className}`}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Nuvola: un lobe a sinistra, uno grande in alto, uno a
            destra, uniti da un fondo quasi piatto — la silhouette del
            logo ufficiale. Un unico tracciato chiuso: due archi
            sovrapposti si vedrebbero come una cucitura. */}
        <path d="M140 188 A62 62 0 0 0 140 312 L240 300 C300 306 360 306 410 300 C470 306 540 280 545 225 C548 175 495 142 430 140 A130 130 0 0 0 220 118 C180 120 150 150 140 188 Z" />
        {/* Linee a circuito: dal basso salgono verso il nodo centrale. */}
        <path d="M118 348 L300 348 L372 254" />
        <path d="M300 348 L300 254" />
        <path d="M300 348 L470 348 L430 254" />
        <path d="M372 254 L430 254" />
      </g>
      <g fill="currentColor">
        {/* Nodi: due ai lati, uno centrale, uno di raccordo. */}
        <circle cx="118" cy="348" r="7" />
        <circle cx="470" cy="348" r="7" />
        <circle cx="300" cy="348" r="7" />
        <circle cx="300" cy="254" r="6" />
        <circle cx="372" cy="254" r="6" />
        <circle cx="430" cy="254" r="6" />
      </g>
    </svg>
  );
}
