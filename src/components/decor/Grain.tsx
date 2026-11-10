/**
 * Grana (rumore) sugli sfondi.
 *
 * È un rumore monocromatico generato in SVG inline (`feTurbulence`), non
 * un'immagine raster e non un colore di palette: l'opacità bassa (2-3%)
 * lo rende una texture appena percettibile. Serve a togliere l'effetto
 * "plastica" dei gradienti lisci.
 *
 * Il tono si decide con la classe di opacità passata dal chiamante.
 */
export default function Grain({
  className = "",
  /** Opacità della grana. */
  opacity = 0.025,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`decor-grain pointer-events-none absolute inset-0 ${className}`}
      style={{ opacity }}
    />
  );
}
