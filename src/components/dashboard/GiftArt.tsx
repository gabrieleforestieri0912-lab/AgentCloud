/**
 * Il regalo di AgentCloud: la nuvola del logo fa da fiocco e il nastro è il
 * suo circuito. Piccolo per il pulsante, grande per il popup dell'invito.
 */

/** Linea centrale della nuvola del logo (riquadro 512). */
const CLOUD =
  "M88 348C45 345 18 312 18 272C18 222 60 178 134 177C148 120 195 78 255 78C315 78 358 115 370 167C440 160 491 208 491 270C491 315 455 347 415 347C390 347 378 335 368 322L285 195C268 168 240 168 222 195L135 322C122 340 108 348 88 348Z";

export function GiftIcon({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={CLOUD} transform="translate(5.1 -.3) scale(.027)" strokeWidth="58" />
      <path d="M3 9.6h18v3.6H3zM4.6 13.2v6.6c0 .8.6 1.4 1.4 1.4h12c.8 0 1.4-.6 1.4-1.4v-6.6M12 9.6v5.2" />
      <circle cx="12" cy="16.4" r="1.5" />
    </svg>
  );
}

export function GiftScene() {
  return (
    <svg viewBox="0 0 320 168" className="block w-full" aria-hidden>
      <defs>
        <linearGradient id="gift-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1f7a" />
          <stop offset="1" stopColor="#0f6fd6" />
        </linearGradient>
        <linearGradient id="gift-line" gradientUnits="userSpaceOnUse" x1="18" y1="300" x2="491" y2="120">
          <stop offset="0" stopColor="#5aa2ff" />
          <stop offset="1" stopColor="#7df0ff" />
        </linearGradient>
        <linearGradient id="gift-box" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0a37c9" />
          <stop offset="1" stopColor="#1fb8f5" />
        </linearGradient>
      </defs>
      <rect width="320" height="168" fill="url(#gift-sky)" />
      {/* Il circuito del logo, che dal pacco arriva ai bordi. */}
      <g className="gift-wires" stroke="#7df0ff" strokeWidth="2" fill="none" opacity=".55">
        <path pathLength="1" d="M112 128H66L44 106H0" />
        <path pathLength="1" d="M112 144H50L34 168" />
        <path pathLength="1" d="M208 128H254L276 106H320" />
        <path pathLength="1" d="M208 144H270L286 168" />
      </g>
      <g className="gift-cloud">
        <path d={CLOUD} transform="translate(109 -2) scale(.2)" stroke="url(#gift-line)" strokeWidth="30" strokeLinejoin="round" fill="none" />
        <circle cx="160" cy="55" r="5.5" fill="none" stroke="#bff6ff" strokeWidth="3.5" />
        <path d="M160 61v36" stroke="#bff6ff" strokeWidth="2.5" />
      </g>
      <rect x="112" y="98" width="96" height="58" rx="9" fill="url(#gift-box)" />
      <path d="M160 98v26M156 131l-14 14h-14M164 131l14 14h14" stroke="#d9fbff" strokeWidth="2.5" fill="none" />
      <circle cx="160" cy="128" r="5" fill="#0c6fe0" stroke="#d9fbff" strokeWidth="3" />
      <circle cx="126" cy="145" r="3" fill="#d9fbff" />
      <circle cx="194" cy="145" r="3" fill="#d9fbff" />
      <g className="gift-lid">
        <rect x="105" y="84" width="110" height="19" rx="7" fill="url(#gift-box)" stroke="#0b2a94" strokeOpacity=".35" />
        <path d="M160 84v19" stroke="#d9fbff" strokeWidth="2.5" />
      </g>
    </svg>
  );
}
