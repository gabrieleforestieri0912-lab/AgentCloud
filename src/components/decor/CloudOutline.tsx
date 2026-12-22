/**
 * Sagoma della nuvola del logo, ricostruita a linea (non è il PNG): un
 * contorno sottile con qualche nodo, da mettere dietro la fila di card del
 * marketplace al 4-6% di opacità.
 *
 * Colore solo da token (`--decor-cloud`): bianco al 6% in scuro, inchiostro
 * al 5% in chiaro.
 */
/** Sagoma della nuvola, usata anche come serbatoio dei crediti in chat. */
export const CLOUD_PATH = "M108 168h186a54 54 0 0 0 8-107 74 74 0 0 0-139-22 52 52 0 0 0-55 129Z";

export default function CloudOutline({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 220"
      fill="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <path
        d={CLOUD_PATH}
        stroke="var(--decor-cloud)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <g stroke="var(--decor-cloud)" strokeWidth="1" strokeDasharray="2 6">
        <path d="M124 104h44l22 22h48" />
        <path d="M124 132h26l18 18h60" />
        <path d="M262 168V96l18-18h34" />
      </g>
      <g fill="var(--decor-cloud)">
        <circle cx="124" cy="104" r="3" />
        <circle cx="124" cy="132" r="3" />
        <circle cx="238" cy="126" r="3" />
        <circle cx="314" cy="78" r="3" />
        <circle cx="262" cy="168" r="3" />
      </g>
    </svg>
  );
}
