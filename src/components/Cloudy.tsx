import { useId } from "react";

/**
 * Cloudy, la mascotte dell'assistente personale (quello che risponde quando
 * non è scelto un agente). `busy` = sta scrivendo: si muove di più.
 * Le animazioni (globals.css) si fermano con prefers-reduced-motion.
 */
export default function Cloudy({
  size = 28,
  busy = false,
  className = "",
}: {
  size?: number;
  busy?: boolean;
  className?: string;
}) {
  const fill = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`cloudy shrink-0 ${busy ? "cloudy--busy" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfdcf7" />
        </linearGradient>
      </defs>
      <g className="cloudy-body">
        {/* Il bordo la stacca dallo sfondo anche nel tema chiaro. */}
        <path
          d="M16 53C8 53 2.5 47.6 2.5 40.8c0-6.4 4.6-11.4 10.8-12.1C14 18.6 21.6 11 31 11c7.2 0 13.4 4.4 16 10.8C55.2 22.2 61.5 28.7 61.5 37c0 9-6.6 16-15.5 16Z"
          fill={`url(#${fill})`}
          stroke="#a9bde6"
          strokeWidth="1.5"
        />
        <g className="mascot-eyes" fill="none" stroke="#1e2a4a" strokeWidth="3.2" strokeLinecap="round">
          <path d="M20 34.5q3.5-5 7 0" />
          <path d="M37 34.5q3.5-5 7 0" />
        </g>
        <path d="M28 40q4 4.5 8 0" fill="none" stroke="#1e2a4a" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="16.5" cy="40.5" r="3" fill="#ffb3c7" />
        <circle cx="47.5" cy="40.5" r="3" fill="#ffb3c7" />
      </g>
    </svg>
  );
}
