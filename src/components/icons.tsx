/**
 * Icone di AgentCloud, disegnate con la stessa mano di Cloudy: forme morbide,
 * un contorno nel colore del testo e un corpo pieno più chiaro.
 *
 * Griglia 24×24. Ogni icona ha due tracciati: `body` (riempito e contornato) e
 * `lines` (solo contorno). Il riempimento è `--icon-fill` (globals.css): i menu
 * lo cambiano per accendere l'icona al passaggio del mouse.
 *
 * I nomi sono quelli del concetto (Trash2, Search…): chi le usa passa `size` o
 * `className`. Nessuna libreria esterna: per un'icona nuova si aggiunge qui.
 */
import type { CSSProperties, ReactNode, SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  /** Lo spessore è uno solo per tutto il set: accettato ma non usato. */
  strokeWidth?: number | string;
};
export type LucideIcon = ((props: IconProps) => ReactNode) & { displayName?: string };

const c = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const box = (x: number, y: number, w: number, h: number, r = 3) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const dot = (x: number, y: number) => `M${x} ${y}h.01`;

function icon(name: string, body: string, lines = ""): LucideIcon {
  function Icon({ size = 24, strokeWidth: _weight, fill, style, className, ...props }: IconProps) {
    void _weight;
    const labelled = props["aria-label"] || props["aria-labelledby"] || props.role;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={body ? 1.8 : 2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={labelled ? undefined : true}
        focusable="false"
        {...props}
        className={className ? `icon ${className}` : "icon"}
        style={fill && fill !== "none" ? ({ "--icon-fill": fill, ...style } as CSSProperties) : style}
      >
        {body && <path className="icon-body" d={body} />}
        {lines && <path d={lines} />}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

const CIRCLE = c(12, 12, 8.75);
const CLOUD = "M7 18.6a4.1 4.1 0 0 1-.6-8.1A5.7 5.7 0 0 1 17.2 9.3a4.7 4.7 0 0 1-.2 9.3Z";
const PAGE = "M8 3h5.6a2 2 0 0 1 1.4.6L18.4 7a2 2 0 0 1 .6 1.4V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z";
const FOLD = "M14 3.4V6a2 2 0 0 0 2 2h2.6";
const FOLDER = "M3 8a3 3 0 0 1 3-3h2.7a3 3 0 0 1 2.2 1L12.3 7.5H18a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z";
const CAL = box(3.5, 5, 17, 15.5, 4);
const CAL_TOP = "M3.8 10h16.4M8 3v3.5M16 3v3.5";
const BUBBLE = "M7 4h10a4 4 0 0 1 4 4v5.5a4 4 0 0 1-4 4h-4.5L8 21v-3.5H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z";
const ROUND_BUBBLE = "M12 3.5a8.5 8.5 0 1 1-3.9 16L4 20.5l1.1-3.9A8.5 8.5 0 0 1 12 3.5Z";
const SHIELD = "M10.9 3.4a3 3 0 0 1 2.2 0l4.9 1.9a2 2 0 0 1 1.3 1.9v4c0 4.3-2.6 7.7-6.3 9.5a2.3 2.3 0 0 1-2 0C7.3 18.9 4.7 15.5 4.7 11.2v-4A2 2 0 0 1 6 5.3Z";
const WARN = "M9.6 4.7a2.8 2.8 0 0 1 4.8 0l6 10.5a2.8 2.8 0 0 1-2.4 4.3H6a2.8 2.8 0 0 1-2.4-4.3Z";
const SCREEN = box(3, 4, 18, 12.5, 3.5);
const PANEL = box(3.5, 4, 17, 16, 4);
const TILE = box(4, 4, 16, 16, 4.5);
const PR = `${c(6, 5.5, 2.3)}${c(6, 18.5, 2.3)}`;
const GLOBE_LINES = "M3.5 12h17M12 3.3c2.5 2.5 3.6 5.4 3.6 8.7s-1.1 6.2-3.6 8.7c-2.5-2.5-3.6-5.4-3.6-8.7S9.5 5.8 12 3.3Z";
const EYE = "M2.8 13a2 2 0 0 1 0-2C4.8 7.7 8 5.5 12 5.5s7.2 2.2 9.2 5.5a2 2 0 0 1 0 2c-2 3.3-5.2 5.5-9.2 5.5S4.8 16.3 2.8 13Z";
const BELL = "M12 3.2a6 6 0 0 1 6 6c0 3.3.8 4.8 1.8 6a1.2 1.2 0 0 1-.9 2H5.1a1.2 1.2 0 0 1-.9-2c1-1.2 1.8-2.7 1.8-6a6 6 0 0 1 6-6Z";
const PERSON = `${c(12, 7.8, 4)}M4.8 19.2c.6-3.2 3.5-5 7.2-5s6.6 1.8 7.2 5a1.3 1.3 0 0 1-1.3 1.5H6.1a1.3 1.3 0 0 1-1.3-1.5Z`;
const PERSON_LEFT = `${c(9.5, 8, 3.7)}M3 18.8c.5-3 3-4.6 6.5-4.6s6 1.6 6.5 4.6a1.3 1.3 0 0 1-1.3 1.5H4.3A1.3 1.3 0 0 1 3 18.8Z`;
const PIN = "M8.5 3.5h7a1.2 1.2 0 0 1 .8 2.1L15 6.8v4l2.6 2.3a1.3 1.3 0 0 1-.9 2.2H7.3a1.3 1.3 0 0 1-.9-2.2L9 10.8v-4L7.7 5.6a1.2 1.2 0 0 1 .8-2.1Z";
const PENCIL = "M14.6 4.7a2.7 2.7 0 0 1 3.8 0l.9.9a2.7 2.7 0 0 1 0 3.8l-9.6 9.6a3 3 0 0 1-1.4.8l-3.4.8a.9.9 0 0 1-1.1-1.1l.8-3.4a3 3 0 0 1 .8-1.4Z";
const LOCK = box(4.5, 10, 15, 10.5, 3.5);
const SEND = "M4.9 4.2 20 10.7a1.4 1.4 0 0 1 0 2.6L4.9 19.8a1.3 1.3 0 0 1-1.7-1.7L5.5 12 3.2 5.9a1.3 1.3 0 0 1 1.7-1.7Z";
const TAG = "M5 3.5h6a3 3 0 0 1 2.1.9l6.5 6.5a2.6 2.6 0 0 1 0 3.7l-5 5a2.6 2.6 0 0 1-3.7 0l-6.5-6.5a3 3 0 0 1-.9-2.1V5A1.5 1.5 0 0 1 5 3.5Z";
const COG = "M12 2.9c1.2 0 1.9.8 2.2 1.9.9.3 1 .3 1.8.8 1-.6 2.1-.6 2.9.2s.8 1.9.2 2.9c.4.8.5.9.8 1.8 1.1.3 1.2.9 1.2 1.5s-.1 1.2-1.2 1.5c-.3.9-.4 1-.8 1.8.6 1 .6 2.1-.2 2.9s-1.9.8-2.9.2c-.8.5-.9.5-1.8.8-.3 1.1-1 1.9-2.2 1.9s-1.9-.8-2.2-1.9c-.9-.3-1-.3-1.8-.8-1 .6-2.1.6-2.9-.2s-.8-1.9-.2-2.9c-.4-.8-.5-.9-.8-1.8-1.1-.3-1.2-.9-1.2-1.5s.1-1.2 1.2-1.5c.3-.9.4-1 .8-1.8-.6-1-.6-2.1.2-2.9s1.9-.8 2.9-.2c.8-.5.9-.5 1.8-.8.3-1.1 1-1.9 2.2-1.9Z";
const PLUG = "M7 8.5h10a1 1 0 0 1 1 1V11a6 6 0 0 1-12 0V9.5a1 1 0 0 1 1-1Z";
const PLUG_LINES = "M9 3.5v5M15 3.5v5M12 17v3.8";
const STORE = "M5 11.5V17a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5.5ZM5.6 4h12.8a1.5 1.5 0 0 1 1.4 1l1.2 3.4a2.7 2.7 0 0 1-5.2 1.3 2.7 2.7 0 0 1-3.8 1.2 2.7 2.7 0 0 1-3.8-1.2A2.7 2.7 0 0 1 3 8.4L4.2 5a1.5 1.5 0 0 1 1.4-1Z";
const HEAD = "M3.5 13.5a2 2 0 0 1 2-2H7a1.5 1.5 0 0 1 1.5 1.5v4.5A1.5 1.5 0 0 1 7 19H5.5a2 2 0 0 1-2-2ZM15.5 13a1.5 1.5 0 0 1 1.5-1.5h1.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H17a1.5 1.5 0 0 1-1.5-1.5Z";
const THUMB = "M7.5 11 11 4.3a2 2 0 0 1 3.3 2L13.7 9H18a2.5 2.5 0 0 1 2.4 3.1l-1.5 5.6a3 3 0 0 1-2.9 2.3H7.5Z";
const THUMB_DOWN = "M16.5 13 13 19.7a2 2 0 0 1-3.3-2l.6-2.7H6a2.5 2.5 0 0 1-2.4-3.1l1.5-5.6A3 3 0 0 1 8 4h8.5Z";
const BOOK = "M12 6.5c-2-1.7-4.6-2.2-7.2-2A1.5 1.5 0 0 0 3.5 6v10.5A1.5 1.5 0 0 0 5 18c2.6-.1 5 .5 7 2.2 2-1.7 4.4-2.3 7-2.2a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.3-1.5c-2.6-.2-5.2.3-7.2 2Z";
const CURVE_LEFT = "M4 4.5V9h4.5M4.6 9a8.3 8.3 0 1 1-.8 4.5";
const CURVE_RIGHT = "M20 4.5V9h-4.5M19.4 9a8.3 8.3 0 1 0 .8 4.5";
const CYCLE = "M20 5v4.5h-4.5M4 19v-4.5h4.5M4.5 9.5a8 8 0 0 1 14.5-1l1 1M19.5 14.5a8 8 0 0 1-14.5 1l-1-1";

// ── Azioni e frecce: solo tratto ──
export const Check = /*#__PURE__*/ icon("Check", "", "m5 12.5 4.5 4.5L19 7.5");
export const CheckCheck = /*#__PURE__*/ icon("CheckCheck", "", "m2.5 12.5 4 4L14 8.5M11.5 15.5l1 1L21.5 7.5");
export const X = /*#__PURE__*/ icon("X", "", "m6.5 6.5 11 11M17.5 6.5l-11 11");
export const Plus = /*#__PURE__*/ icon("Plus", "", "M12 5v14M5 12h14");
export const Minus = /*#__PURE__*/ icon("Minus", "", "M5 12h14");
export const Menu = /*#__PURE__*/ icon("Menu", "", "M4 8h16M4 16h11");
export const ArrowLeft = /*#__PURE__*/ icon("ArrowLeft", "", "M19.5 12h-15M10.5 6l-6 6 6 6");
export const ArrowRight = /*#__PURE__*/ icon("ArrowRight", "", "M4.5 12h15M13.5 6l6 6-6 6");
export const ArrowUp = /*#__PURE__*/ icon("ArrowUp", "", "M12 19.5v-15M6 10.5l6-6 6 6");
export const ArrowDown = /*#__PURE__*/ icon("ArrowDown", "", "M12 4.5v15M6 13.5l6 6 6-6");
export const ArrowUpRight = /*#__PURE__*/ icon("ArrowUpRight", "", "M7 17 17 7M8.5 7H17v8.5");
export const ArrowDownUp = /*#__PURE__*/ icon("ArrowDownUp", "", "M8 4.5v15M4 15.5l4 4 4-4M16 19.5v-15M12 8.5l4-4 4 4");
export const MoveHorizontal = /*#__PURE__*/ icon("MoveHorizontal", "", "M3.5 12h17M7 8l-4 4 4 4M17 8l4 4-4 4");
export const ChevronDown = /*#__PURE__*/ icon("ChevronDown", "", "m6.5 9.5 5.5 5.5 5.5-5.5");
export const ChevronUp = /*#__PURE__*/ icon("ChevronUp", "", "m6.5 14.5 5.5-5.5 5.5 5.5");
export const ChevronLeft = /*#__PURE__*/ icon("ChevronLeft", "", "M14.5 6.5 9 12l5.5 5.5");
export const ChevronRight = /*#__PURE__*/ icon("ChevronRight", "", "M9.5 6.5 15 12l-5.5 5.5");
export const ChevronsUpDown = /*#__PURE__*/ icon("ChevronsUpDown", "", "m8 9.5 4-4 4 4M8 14.5l4 4 4-4");
export const CornerDownLeft = /*#__PURE__*/ icon("CornerDownLeft", "", "M19.5 5v5a4 4 0 0 1-4 4H5M9.5 9.5 5 14l4.5 4.5");
export const Undo2 = /*#__PURE__*/ icon("Undo2", "", "M9 5 4.5 9.5 9 14M4.5 9.5h9.5a5 5 0 0 1 0 10h-3");
export const Redo2 = /*#__PURE__*/ icon("Redo2", "", "m15 5 4.5 4.5L15 14M19.5 9.5H10a5 5 0 0 0 0 10h3");
export const RotateCcw = /*#__PURE__*/ icon("RotateCcw", "", CURVE_LEFT);
export const RotateCw = /*#__PURE__*/ icon("RotateCw", "", CURVE_RIGHT);
export const RefreshCw = /*#__PURE__*/ icon("RefreshCw", "", CYCLE);
export const Repeat = /*#__PURE__*/ icon("Repeat", "", "m17 3 3.5 3.5L17 10M3.5 11.5v-1a4 4 0 0 1 4-4h13M7 21l-3.5-3.5L7 14M20.5 12.5v1a4 4 0 0 1-4 4h-13");
export const Maximize2 = /*#__PURE__*/ icon("Maximize2", "", "M14 4.5h5.5V10M10 19.5H4.5V14M19 5l-6 6M5 19l6-6");
export const Minimize2 = /*#__PURE__*/ icon("Minimize2", "", "M19 10h-5V5M5 14h5v5M14 10l6-6M10 14l-6 6");
export const Loader2 = /*#__PURE__*/ icon("Loader2", "", "M20.5 12A8.5 8.5 0 1 1 15 4");
export const Power = /*#__PURE__*/ icon("Power", "", "M12 3.5v8M7 6.7a8 8 0 1 0 10 0");
export const Code = /*#__PURE__*/ icon("Code", "", "m8 7-5 5 5 5M16 7l5 5-5 5");
export const Terminal = /*#__PURE__*/ icon("Terminal", "", "m5 7 5 5-5 5M12.5 17.5H19");
export const List = /*#__PURE__*/ icon("List", "", `M9 6.5h11M9 12h11M9 17.5h11${dot(4.5, 6.5)}${dot(4.5, 12)}${dot(4.5, 17.5)}`);
export const ListOrdered = /*#__PURE__*/ icon("ListOrdered", "", "M10.5 6.5H20M10.5 12H20M10.5 17.5H20M4 5l1.5-.7V9M4 14.7c.2-1 2.5-1 2.5.2 0 1-2.5 1.8-2.5 3.1h2.7");
export const ListChecks = /*#__PURE__*/ icon("ListChecks", "", "M12.5 6.5H20M12.5 12H20M12.5 17.5H20M3.5 7l1.7 1.7L8.5 5M3.5 16l1.7 1.7L8.5 14");
export const ListTree = /*#__PURE__*/ icon("ListTree", "", "M4.5 5v9.5a3 3 0 0 0 3 3H10M4.5 9.5H10M14 5.5h6M14 9.5h6M14 17.5h6");
export const WrapText = /*#__PURE__*/ icon("WrapText", "", "M4 6h16M4 12h12.5a3 3 0 0 1 0 6H12M4 18h3.5M14.5 15.5 12 18l2.5 2.5");
export const Type = /*#__PURE__*/ icon("Type", "", "M5 7.5V5h14v2.5M12 5v14M9 19h6");
export const Rss = /*#__PURE__*/ icon("Rss", c(6.5, 17.5, 1.8), "M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14");
export const Link = /*#__PURE__*/ icon("Link", "", "M10 14a4.3 4.3 0 0 0 6.3.3l2.7-2.7a4.3 4.3 0 0 0-6.1-6.1l-1.3 1.3M14 10a4.3 4.3 0 0 0-6.3-.3L5 12.4a4.3 4.3 0 0 0 6.1 6.1l1.3-1.3");
export const Link2 = Link;
export const Unlink = /*#__PURE__*/ icon("Unlink", "", "m16.5 14 2.5-2.4a4.3 4.3 0 0 0-6.1-6.1L10.5 8M7.5 10 5 12.4a4.3 4.3 0 0 0 6.1 6.1l2.4-2.5M4 4l16 16");
export const Link2Off = Unlink;
export const Activity = /*#__PURE__*/ icon("Activity", "", "M3 12.5h3.5L9.5 5l5 14 3-6.5H21");
export const TrendingUp = /*#__PURE__*/ icon("TrendingUp", "", "m3.5 17 6-6 4 4 7-7.5M15.5 7.5h5v5");
export const TrendingDown = /*#__PURE__*/ icon("TrendingDown", "", "m3.5 7.5 6 6 4-4 7 7.5M15.5 17h5v-5");
export const DollarSign = /*#__PURE__*/ icon("DollarSign", "", "M12 3v18M16.5 7.5C15.8 6 14.2 5.5 12 5.5c-2.6 0-4.5 1-4.5 3.2 0 4.6 9.3 2 9.3 6.6 0 2.2-2 3.2-4.8 3.2-2.4 0-4.2-.7-5-2.5");
export const Workflow = /*#__PURE__*/ icon("Workflow", `${box(3.5, 3.5, 7, 7, 2.5)}${box(13.5, 13.5, 7, 7, 2.5)}`, "M7 10.5V14a3 3 0 0 0 3 3h3.5");
export const Spline = /*#__PURE__*/ icon("Spline", `${c(5.5, 18.5, 2.3)}${c(18.5, 5.5, 2.3)}`, "M5.5 16.2C5.5 9.5 9.5 5.5 16.2 5.5");
export const DiffIcon = /*#__PURE__*/ icon("DiffIcon", TILE, "M12 7.5v5M9.5 10h5M9.5 16h5");
export const MoreHorizontal = /*#__PURE__*/ icon("MoreHorizontal", "", `${c(5, 12, 0.7)}${c(12, 12, 0.7)}${c(19, 12, 0.7)}`);
export const MoreVertical = /*#__PURE__*/ icon("MoreVertical", "", `${c(12, 5, 0.7)}${c(12, 12, 0.7)}${c(12, 19, 0.7)}`);
export const GripVertical = /*#__PURE__*/ icon("GripVertical", "", [6, 12, 18].map((y) => `${c(9, y, 0.5)}${c(15, y, 0.5)}`).join(""));

// ── Stato ──
export const Circle = /*#__PURE__*/ icon("Circle", CIRCLE);
export const CircleDot = /*#__PURE__*/ icon("CircleDot", CIRCLE, c(12, 12, 1.5));
export const CheckCircle2 = /*#__PURE__*/ icon("CheckCircle2", CIRCLE, "m8.2 12.4 2.7 2.6 5-5.5");
export const XCircle = /*#__PURE__*/ icon("XCircle", CIRCLE, "m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6");
export const CircleX = XCircle;
export const AlertCircle = /*#__PURE__*/ icon("AlertCircle", CIRCLE, `M12 7.5v5.2${dot(12, 16.3)}`);
export const CircleAlert = AlertCircle;
export const Info = /*#__PURE__*/ icon("Info", CIRCLE, `M12 16.5v-5.2${dot(12, 7.7)}`);
export const HelpCircle = /*#__PURE__*/ icon("HelpCircle", CIRCLE, `M9.6 9.3c.3-1.3 1.3-1.9 2.5-1.9 1.4 0 2.5.9 2.5 2.2 0 1.8-2.5 1.9-2.5 3.9${dot(12.1, 16.7)}`);
export const CircleHelp = HelpCircle;
export const AlertTriangle = /*#__PURE__*/ icon("AlertTriangle", WARN, `M12 8.5v4.2${dot(12, 16)}`);
export const Square = /*#__PURE__*/ icon("Square", TILE);
export const SquareCheck = /*#__PURE__*/ icon("SquareCheck", TILE, "m8.2 12.4 2.7 2.6 5-5.5");
export const CheckSquare = SquareCheck;
export const Pause = /*#__PURE__*/ icon("Pause", `${box(6, 5, 4, 14, 1.7)}${box(14, 5, 4, 14, 1.7)}`);
export const Play = /*#__PURE__*/ icon("Play", "M7 6.3a2 2 0 0 1 3-1.7l9 5.7a2 2 0 0 1 0 3.4l-9 5.7a2 2 0 0 1-3-1.7Z");
export const Clock = /*#__PURE__*/ icon("Clock", CIRCLE, "M12 7.2V12l3.2 2");
export const Clock3 = Clock;
export const Timer = /*#__PURE__*/ icon("Timer", c(12, 13.5, 7.3), "M9.5 3h5M12 9.8v3.7l2.3 1.5M18.5 6.5l1 1");
export const History = /*#__PURE__*/ icon("History", "", `${CURVE_LEFT}M12 7.8V12l3 1.8`);
export const Gauge = /*#__PURE__*/ icon("Gauge", "M5.6 18.5a8.8 8.8 0 1 1 12.8 0 1.5 1.5 0 0 1-1.1.5H6.7a1.5 1.5 0 0 1-1.1-.5Z", "m12 14 3.5-4.5M7 12.5h.01M12 7.5h.01");

// ── Cloudy e agenti: al posto di scintille, robot, razzi e cervelli ──
export const Cloud = /*#__PURE__*/ icon("Cloud", CLOUD);
/** Tutto ciò che fa l'AI: una nuvola che sorride. */
export const Sparkles = /*#__PURE__*/ icon("Sparkles", CLOUD, `M9.7 14.3c1.3 1.5 3.3 1.5 4.6 0M9 11.3v.4M15 11.3v.4`);
export const Bot = /*#__PURE__*/ icon("Bot", box(3.5, 3.5, 17, 17, 5.5), "M8.8 9.3v1.2M15.2 9.3v1.2M8.5 14.3c2 2 5 2 7 0");
/** Memoria e conoscenza: una nuvola che pensa. */
export const Brain = /*#__PURE__*/ icon("Brain", `M7.5 15a3.7 3.7 0 0 1-.5-7.3A5.3 5.3 0 0 1 17 6.5 4.3 4.3 0 0 1 17 15Z${c(7.5, 19, 1.4)}`, `${dot(9, 10.7)}${dot(12.3, 10.7)}${dot(15.6, 10.7)}`);
export const BrainCircuit = Gauge;
/** Partenza e pubblicazione: una bandierina. */
export const Rocket = /*#__PURE__*/ icon("Rocket", "M6 4.5c4-2 7 1.5 11.5.2a1.2 1.2 0 0 1 1.5 1.2v7a1.5 1.5 0 0 1-1 1.4C13.5 15.8 10 12.5 6 14.5Z", "M6 3.5v17.5");
/** Velocità e automatismi: avanti veloce. */
export const Zap = /*#__PURE__*/ icon("Zap", "M3.5 7.3a1.5 1.5 0 0 1 2.4-1.2l6.1 4.7V7.3a1.5 1.5 0 0 1 2.4-1.2l6 4.7a1.5 1.5 0 0 1 0 2.4l-6 4.7a1.5 1.5 0 0 1-2.4-1.2v-3.5l-6.1 4.7a1.5 1.5 0 0 1-2.4-1.2Z");
export const Ghost = /*#__PURE__*/ icon("Ghost", "M5 11a7 7 0 0 1 14 0v7.8a1.2 1.2 0 0 1-2 .9l-1.3-1.2a1 1 0 0 0-1.4 0l-1.6 1.5a1 1 0 0 1-1.4 0l-1.6-1.5a1 1 0 0 0-1.4 0L7 19.7a1.2 1.2 0 0 1-2-.9Z", "M9.5 10v1.2M14.5 10v1.2");
export const Star = /*#__PURE__*/ icon("Star", "M10.8 4.2a1.4 1.4 0 0 1 2.4 0l1.9 3.7 4.1.7a1.4 1.4 0 0 1 .8 2.3l-2.9 3 .6 4.1a1.4 1.4 0 0 1-2 1.5L12 17.7l-3.7 1.8a1.4 1.4 0 0 1-2-1.5l.6-4.1-2.9-3a1.4 1.4 0 0 1 .8-2.3l4.1-.7Z");
export const Lightbulb = /*#__PURE__*/ icon("Lightbulb", "M12 3.2a6.3 6.3 0 0 1 3.9 11.2c-.6.5-.9 1.1-.9 1.8v.3H9v-.3c0-.7-.3-1.3-.9-1.8A6.3 6.3 0 0 1 12 3.2Z", "M9.8 20.3h4.4");

// ── File e contenuti ──
export const File = /*#__PURE__*/ icon("File", PAGE, FOLD);
export const FileText = /*#__PURE__*/ icon("FileText", PAGE, `${FOLD}M8.8 12.5h6.4M8.8 16.3h4`);
export const FileCheck2 = /*#__PURE__*/ icon("FileCheck2", PAGE, `${FOLD}M8.8 14.5l2.2 2 4-4.2`);
export const FileCode2 = /*#__PURE__*/ icon("FileCode2", PAGE, `${FOLD}M10.3 12l-2 2.2 2 2.2M13.7 12l2 2.2-2 2.2`);
export const FileSpreadsheet = /*#__PURE__*/ icon("FileSpreadsheet", PAGE, `${FOLD}M8.5 12h7M8.5 16.5h7M12 12v4.5`);
export const StickyNote = /*#__PURE__*/ icon("StickyNote", "M7.5 4h9A3.5 3.5 0 0 1 20 7.5v6L13.5 20h-6A3.5 3.5 0 0 1 4 16.5v-9A3.5 3.5 0 0 1 7.5 4Z", "M13.5 19.5V16a2.5 2.5 0 0 1 2.5-2.5h3.5");
export const Folder = /*#__PURE__*/ icon("Folder", FOLDER);
export const FolderPlus = /*#__PURE__*/ icon("FolderPlus", FOLDER, "M12 10.7v5M9.5 13.2h5");
export const FolderInput = /*#__PURE__*/ icon("FolderInput", FOLDER, "M8 13.2h7M12.7 10.7l2.5 2.5-2.5 2.5");
export const FolderGit2 = /*#__PURE__*/ icon("FolderGit2", FOLDER, `${c(12, 13.2, 1.7)}M7 13.2h3.3M13.7 13.2H17`);
export const FolderOpen = /*#__PURE__*/ icon("FolderOpen", "M6.7 10.5h13a1.5 1.5 0 0 1 1.4 1.9l-1.3 4.8A2.5 2.5 0 0 1 17.4 19H5.3a1.5 1.5 0 0 1-1.5-1.9l1.5-5.5a1.5 1.5 0 0 1 1.4-1.1Z", "M3.3 15.5V8a3 3 0 0 1 3-3h2a3 3 0 0 1 2.2 1L12 7.5h4a2.5 2.5 0 0 1 2.5 2.5");
export const Copy = /*#__PURE__*/ icon("Copy", box(8.5, 8.5, 12, 12, 3.5), "M5.5 15.3A2.5 2.5 0 0 1 3.5 13V6.5a3 3 0 0 1 3-3H13a2.5 2.5 0 0 1 2.3 2");
export const Archive = /*#__PURE__*/ icon("Archive", `M5 9v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9Z${box(3, 4, 18, 5, 1.8)}`, "M10 13h4");
export const Inbox = /*#__PURE__*/ icon("Inbox", "M7.3 4.5h9.4a2.5 2.5 0 0 1 2.3 1.6l2 5.4V16a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 16v-4.5l2-5.4a2.5 2.5 0 0 1 2.3-1.6Z", "M3.3 12.5H8l1.2 2.3h5.6l1.2-2.3h4.7");
export const Trash2 = /*#__PURE__*/ icon("Trash2", "M5.8 7.5h12.4l-.8 10.3a3 3 0 0 1-3 2.7H9.6a3 3 0 0 1-3-2.7Z", "M4 7.2h16M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M10.2 11.5v5M13.8 11.5v5");
export const Pencil = /*#__PURE__*/ icon("Pencil", PENCIL, "m13 6.5 4.5 4.5");
export const PenLine = /*#__PURE__*/ icon("PenLine", PENCIL, "M14 20.5h6.5");
export const PenTool = /*#__PURE__*/ icon("PenTool", "M13.5 4 20 10.5 15.7 12 13 17.5 4.5 19.5 6.5 11 12 8.3Z", `M4.8 19.2 10 14${c(11, 13, 1.1)}`);
export const BookOpen = /*#__PURE__*/ icon("BookOpen", BOOK, "M12 6.5v13.5");
export const Layers = /*#__PURE__*/ icon("Layers", "M10.8 3.8a2.6 2.6 0 0 1 2.4 0l6.6 3.4a1 1 0 0 1 0 1.8l-6.6 3.4a2.6 2.6 0 0 1-2.4 0L4.2 9a1 1 0 0 1 0-1.8Z", "m3.8 12.5 7 3.6a2.6 2.6 0 0 0 2.4 0l7-3.6M3.8 16.5l7 3.6a2.6 2.6 0 0 0 2.4 0l7-3.6");
export const Table = /*#__PURE__*/ icon("Table", PANEL, "M3.8 9.7h16.4M3.8 14.7h16.4M12 9.7V20");
export const Table2 = Table;
export const Image = /*#__PURE__*/ icon("Image", PANEL, `${c(8.8, 9, 1.5)}M4 17l4-3.8a2 2 0 0 1 2.7 0l2.3 2.1 1.9-1.7a2 2 0 0 1 2.7 0l2.7 2.5`);
export const ImageIcon = Image;
export const ImagePlus = /*#__PURE__*/ icon("ImagePlus", "M13 4H7.5a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-4.5Z", "M18.5 2.5v6M15.5 5.5h6M4 17l4.2-4a2 2 0 0 1 2.7 0l6.5 6.5");
export const Clapperboard = /*#__PURE__*/ icon("Clapperboard", "M3.5 10.5h17V17a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17ZM3.3 9 2.9 7.6A2 2 0 0 1 4.3 5.2L17.2 2.9a2 2 0 0 1 2.3 1.6l.2 1.3Z", "m8 4.6 2 3.2M13 3.7l2 3.2");
export const Presentation = /*#__PURE__*/ icon("Presentation", box(4, 4, 16, 11.5, 3), "M2.8 4h18.4M12 15.5V18M8.5 21l3.5-3 3.5 3M9 11.5V10M12 11.5V8M15 11.5V9.5");
export const Quote = /*#__PURE__*/ icon("Quote", "M4 12.5V9.5A4 4 0 0 1 8 5.5h.5v3.2H10v5.8H6a2 2 0 0 1-2-2ZM13.5 12.5V9.5a4 4 0 0 1 4-4h.5v3.2h1.5v5.8h-4a2 2 0 0 1-2-2Z", "M10 14.5a4 4 0 0 1-3.5 4M19.5 14.5a4 4 0 0 1-3.5 4");
export const Palette = /*#__PURE__*/ icon("Palette", "M12 3.3c5 0 8.7 3.4 8.7 7.7 0 2.9-2.2 4.5-4.7 4.5h-1.6a1.5 1.5 0 0 0-1.2 2.4c.7 1 .3 2.8-1.4 2.8-4.9 0-8.5-3.9-8.5-8.7s3.8-8.7 8.7-8.7Z", `${c(8, 10.5, 0.5)}${c(11.5, 7.5, 0.5)}${c(15.8, 9, 0.5)}`);
export const Shapes = /*#__PURE__*/ icon("Shapes", `M10.8 4.5a1.4 1.4 0 0 1 2.4 0l2.5 4.3a1.3 1.3 0 0 1-1.2 2h-5a1.3 1.3 0 0 1-1.2-2Z${box(3.5, 13.5, 7, 7, 2)}${c(17, 17, 3.5)}`);
export const Camera = /*#__PURE__*/ icon("Camera", "M9.2 4.5h5.6a1.5 1.5 0 0 1 1.3.7l.9 1.6h1a3 3 0 0 1 3 3V16.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9.8a3 3 0 0 1 3-3h1l.9-1.6a1.5 1.5 0 0 1 1.3-.7Z", c(12, 13, 3.2));
export const Paperclip = /*#__PURE__*/ icon("Paperclip", "", "m19.5 11.5-7.6 7.6a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-7.9 7.9a1.7 1.7 0 0 1-2.4-2.4l7.1-7.1");

// ── Tempo ──
export const Calendar = /*#__PURE__*/ icon("Calendar", CAL, CAL_TOP);
export const CalendarDays = /*#__PURE__*/ icon("CalendarDays", CAL, `${CAL_TOP}${dot(8, 13.7)}${dot(12, 13.7)}${dot(16, 13.7)}${dot(8, 17)}${dot(12, 17)}`);
export const CalendarPlus = /*#__PURE__*/ icon("CalendarPlus", CAL, `${CAL_TOP}M12 12.7v5M9.5 15.2h5`);
export const CalendarClock = /*#__PURE__*/ icon("CalendarClock", CAL, `${CAL_TOP}M12 12.5v2.8l2 1.2`);
export const Bell = /*#__PURE__*/ icon("Bell", BELL, "M9.8 20.3c1.2.9 3.2.9 4.4 0");
export const Sun = /*#__PURE__*/ icon("Sun", c(12, 12, 4.3), "M12 2.5v1.8M12 19.7v1.8M2.5 12h1.8M19.7 12h1.8M5.3 5.3l1.3 1.3M17.4 17.4l1.3 1.3M5.3 18.7l1.3-1.3M17.4 6.6l1.3-1.3");
export const Moon = /*#__PURE__*/ icon("Moon", "M10.7 3.7a1 1 0 0 1 1 1.5 6.3 6.3 0 0 0 7.3 9.3 1 1 0 0 1 1.2 1.4A8.7 8.7 0 1 1 10.7 3.7Z");

// ── Persone e messaggi ──
export const User = /*#__PURE__*/ icon("User", PERSON);
export const Users = /*#__PURE__*/ icon("Users", PERSON_LEFT, "M15.5 4.6a3.7 3.7 0 0 1 0 6.8M18 14.7c1.7.7 2.8 1.9 3.1 4.1");
export const UserPlus = /*#__PURE__*/ icon("UserPlus", PERSON_LEFT, "M18.5 7.5v6M15.5 10.5h6");
export const Contact = /*#__PURE__*/ icon("Contact", PANEL, `${c(12, 10, 2.3)}M7.8 16.8c.6-1.8 2.2-2.6 4.2-2.6s3.6.8 4.2 2.6`);
export const MessageSquare = /*#__PURE__*/ icon("MessageSquare", BUBBLE);
export const MessageSquarePlus = /*#__PURE__*/ icon("MessageSquarePlus", BUBBLE, "M12 8.2v5M9.5 10.7h5");
export const MessageSquareQuote = /*#__PURE__*/ icon("MessageSquareQuote", BUBBLE, "M9 8.7v2.5M9 12.7h.01M14.5 8.7v2.5M14.5 12.7h.01");
export const MessagesSquare = /*#__PURE__*/ icon("MessagesSquare", "M6 3.5h7a3 3 0 0 1 3 3V10a3 3 0 0 1-3 3H9.5L6 16v-3a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3Z", "M19 9a2.8 2.8 0 0 1 2 2.7V15a3 3 0 0 1-3 3v2.8L14.7 18H12a3 3 0 0 1-2-.8");
export const MessageCircle = /*#__PURE__*/ icon("MessageCircle", ROUND_BUBBLE);
export const MessageCircleQuestion = /*#__PURE__*/ icon("MessageCircleQuestion", ROUND_BUBBLE, `M9.7 9.7c.3-1.2 1.2-1.8 2.4-1.8 1.3 0 2.3.9 2.3 2 0 1.7-2.3 1.7-2.3 3.4${dot(12.1, 16)}`);
export const MessageCircleWarning = /*#__PURE__*/ icon("MessageCircleWarning", ROUND_BUBBLE, `M12 8v4.2${dot(12, 15.5)}`);
export const Mail = /*#__PURE__*/ icon("Mail", box(3, 5, 18, 14, 4), "m4 7.8 6.2 4.8a3 3 0 0 0 3.6 0L20 7.8");
export const Send = /*#__PURE__*/ icon("Send", SEND, "M5.7 12H12");
export const Megaphone = /*#__PURE__*/ icon("Megaphone", "M17.3 4.8a1.2 1.2 0 0 1 1.7 1.1v10.2a1.2 1.2 0 0 1-1.7 1.1L11 14.5H6.5a3.5 3.5 0 0 1 0-7H11Z", "M7.5 14.7l.8 4a1.5 1.5 0 0 0 1.5 1.3h.4a1.5 1.5 0 0 0 1.4-1.8l-.6-3.5M21.5 9.8v2.4");
export const ThumbsUp = /*#__PURE__*/ icon("ThumbsUp", THUMB, "M4 11.5V20");
export const ThumbsDown = /*#__PURE__*/ icon("ThumbsDown", THUMB_DOWN, "M20 4v8.5");
export const Hand = /*#__PURE__*/ icon("Hand", "M7.5 12V6.7a1.4 1.4 0 0 1 2.8 0V5a1.4 1.4 0 0 1 2.8 0v1a1.4 1.4 0 0 1 2.8 0v2a1.4 1.4 0 0 1 2.8 0v6.2a6.8 6.8 0 0 1-6.8 6.8c-2.6 0-4.2-1.1-5.5-3.1l-2.7-4.3a1.4 1.4 0 0 1 2.2-1.7Z", "M10.3 6.7v4.3M13.1 6v5M15.9 8v3");
export const Headphones = /*#__PURE__*/ icon("Headphones", HEAD, "M4 12.5V12a8 8 0 0 1 16 0v.5");
export const Headset = /*#__PURE__*/ icon("Headset", HEAD, "M4 12.5V12a8 8 0 0 1 16 0v.5M18.5 19a3.5 3.5 0 0 1-3.5 2.2h-2");
export const Mic = /*#__PURE__*/ icon("Mic", box(8.5, 3, 7, 12, 3.5), "M5 11.5a7 7 0 0 0 14 0M12 18.5V21");
export const Volume2 = /*#__PURE__*/ icon("Volume2", "M11.5 5.2A1 1 0 0 1 13 6v12a1 1 0 0 1-1.6.8L7.5 15.5H5.5A2 2 0 0 1 3.5 13.5v-3a2 2 0 0 1 2-2h2Z", "M16 9.2a4 4 0 0 1 0 5.6M18.5 6.7a7.5 7.5 0 0 1 0 10.6");
export const LifeBuoy = /*#__PURE__*/ icon("LifeBuoy", CIRCLE, `${c(12, 12, 3.5)}M6 6l3.5 3.5M14.5 14.5 18 18M6 18l3.5-3.5M14.5 9.5 18 6`);
export const Languages = /*#__PURE__*/ icon("Languages", "", "M3.5 6h10M8.5 3.5V6M11.5 6c-.8 4-3.5 7-7.5 8.5M5.5 9c1 2.5 3.3 4.3 6 5M11.5 20.5l4.5-10 4.5 10M13 17.3h6");

// ── Oggetti e strumenti ──
export const Search = /*#__PURE__*/ icon("Search", c(10.8, 10.8, 6.8), "m16 16 4.5 4.5");
export const ScanSearch = /*#__PURE__*/ icon("ScanSearch", c(11.5, 11.5, 3.7), "m14.3 14.3 2.7 2.7M3.5 8V7A3.5 3.5 0 0 1 7 3.5h1M16 3.5h1A3.5 3.5 0 0 1 20.5 7v1M20.5 16v1a3.5 3.5 0 0 1-3.5 3.5h-1M8 20.5H7A3.5 3.5 0 0 1 3.5 17v-1");
export const Settings = /*#__PURE__*/ icon("Settings", COG, c(12, 12, 2.8));
export const Settings2 = /*#__PURE__*/ icon("Settings2", `${c(8, 7.5, 2.7)}${c(16, 16.5, 2.7)}`, "M10.7 7.5H20M4 7.5h1.3M4 16.5h9.3M18.7 16.5H20");
export const SlidersHorizontal = Settings2;
export const Filter = /*#__PURE__*/ icon("Filter", "M4.7 4.5h14.6a1.2 1.2 0 0 1 .9 2l-5.7 6.5v5.2a1.2 1.2 0 0 1-.7 1.1l-2.6 1.2a1.2 1.2 0 0 1-1.7-1.1V13L3.8 6.5a1.2 1.2 0 0 1 .9-2Z");
export const Wrench = /*#__PURE__*/ icon("Wrench", "M20.3 7.3a5.3 5.3 0 0 1-7 6.7l-5.6 5.6a2.3 2.3 0 0 1-3.3-3.3L10 10.7a5.3 5.3 0 0 1 6.7-7L13.8 6.6l.7 2.9 2.9.7Z");
export const Plug = /*#__PURE__*/ icon("Plug", PLUG, PLUG_LINES);
export const PlugZap = /*#__PURE__*/ icon("PlugZap", PLUG, `${PLUG_LINES}M10.2 12.5l1.4 1.3 2.5-2.6`);
export const Unplug = /*#__PURE__*/ icon("Unplug", PLUG, `${PLUG_LINES}M3.5 3.5l17 17`);
export const Puzzle = /*#__PURE__*/ icon("Puzzle", "M9.5 5.7a2.3 2.3 0 0 1 4.6 0v.8H17a2 2 0 0 1 2 2v2.7h-.8a2.3 2.3 0 0 0 0 4.6h.8v2.7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2h3.5Z");
export const Blocks = /*#__PURE__*/ icon("Blocks", `${box(3.5, 10, 10.5, 10.5, 3)}${box(14, 3.5, 6.5, 6.5, 2)}`);
export const Pin = /*#__PURE__*/ icon("Pin", PIN, "M12 15.5v5.5");
export const Eye = /*#__PURE__*/ icon("Eye", EYE, c(12, 12, 2.7));
export const EyeOff = /*#__PURE__*/ icon("EyeOff", EYE, "M4 4l16 16");
export const Lock = /*#__PURE__*/ icon("Lock", LOCK, "M8 10V7.5a4 4 0 0 1 8 0V10M12 14v2.5");
export const LockOpen = /*#__PURE__*/ icon("LockOpen", LOCK, "M8 10V7.5a4 4 0 0 1 7.7-1.5M12 14v2.5");
export const KeyRound = /*#__PURE__*/ icon("KeyRound", c(8.5, 15.5, 5), "m12 12 7.5-7.5M16.5 7.5l2.5 2.5M8.5 15.5h.01");
export const Key = KeyRound;
export const Shield = /*#__PURE__*/ icon("Shield", SHIELD);
export const ShieldCheck = /*#__PURE__*/ icon("ShieldCheck", SHIELD, "m8.8 12 2.3 2.2 4.2-4.6");
export const ShieldAlert = /*#__PURE__*/ icon("ShieldAlert", SHIELD, `M12 8v4.2${dot(12, 15.5)}`);
export const Tag = /*#__PURE__*/ icon("Tag", TAG, c(8, 8, 0.7));
export const Target = /*#__PURE__*/ icon("Target", CIRCLE, `${c(12, 12, 4.7)}${dot(12, 12)}`);
export const Compass = /*#__PURE__*/ icon("Compass", CIRCLE, "m15.8 8.2-2 5.6-5.6 2 2-5.6Z");
export const Bug = /*#__PURE__*/ icon("Bug", box(7, 8, 10, 12.5, 5), "M9 8a3 3 0 0 1 6 0M12 12v8M3.5 13.5H7M17 13.5h3.5M4.5 7.5 7.5 10M19.5 7.5l-3 2.5M4.5 20l3-2.5M19.5 20l-3-2.5");
export const MousePointer2 = /*#__PURE__*/ icon("MousePointer2", "M5.6 4.2 19 9.6a1 1 0 0 1-.1 1.9l-5.2 1.7a1 1 0 0 0-.6.6l-1.7 5.2a1 1 0 0 1-1.9.1L4.2 5.6a1.1 1.1 0 0 1 1.4-1.4Z");
export const Upload = /*#__PURE__*/ icon("Upload", "M4 14.5h16V17a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 17Z", "M12 11.5v-8M8 7l4-3.8L16 7");
export const Download = /*#__PURE__*/ icon("Download", "M4 14.5h16V17a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 17Z", "M12 3.5v7.7M8 7.5l4 3.8 4-3.8");
export const Share2 = /*#__PURE__*/ icon("Share2", `${c(6, 12, 2.7)}${c(17.5, 5.7, 2.7)}${c(17.5, 18.3, 2.7)}`, "m8.4 10.7 6.7-3.7M8.4 13.3l6.7 3.7");
export const ExternalLink = /*#__PURE__*/ icon("ExternalLink", "M11 5H7.5A3.5 3.5 0 0 0 4 8.5v8A3.5 3.5 0 0 0 7.5 20h8a3.5 3.5 0 0 0 3.5-3.5V13Z", "M14.5 3.5h6v6M20 4l-8 8");
export const LogOut = /*#__PURE__*/ icon("LogOut", "M12.5 4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h4.5Z", "M10.5 12h10M17 8.2l3.7 3.8-3.7 3.8");

// ── Luoghi, dispositivi e viste ──
export const Globe = /*#__PURE__*/ icon("Globe", CIRCLE, GLOBE_LINES);
export const Globe2 = Globe;
export const Earth = /*#__PURE__*/ icon("Earth", CIRCLE, "M4 9.5c2.5.2 4 .5 4.5 2s2.5 1 2.5 2.7-1 2-1 3.5.5 2 .8 2.7M14 3.6c-.8 1.4-1.8 2.2-1 3.4s3 .5 3.3 2.2 1.7 2 4.2 1.8");
export const Home = /*#__PURE__*/ icon("Home", "M10.3 4.2a2.7 2.7 0 0 1 3.4 0l5.5 4.5a2.5 2.5 0 0 1 .8 1.9V17a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 17v-6.4a2.5 2.5 0 0 1 .8-1.9Z", "M9.5 20v-4a2.5 2.5 0 0 1 5 0v4");
export const Building2 = /*#__PURE__*/ icon("Building2", box(5.5, 3.5, 13, 17, 3), `${dot(9.7, 8)}${dot(14.3, 8)}${dot(9.7, 12)}${dot(14.3, 12)}M10.5 20.3V17h3v3.3`);
export const Store = /*#__PURE__*/ icon("Store", STORE, "M10 20v-4a2 2 0 0 1 4 0v4");
export const LayoutGrid = /*#__PURE__*/ icon("LayoutGrid", `${box(3.5, 3.5, 7.2, 7.2, 2.5)}${box(13.3, 3.5, 7.2, 7.2, 2.5)}${box(3.5, 13.3, 7.2, 7.2, 2.5)}${box(13.3, 13.3, 7.2, 7.2, 2.5)}`);
export const LayoutDashboard = /*#__PURE__*/ icon("LayoutDashboard", `${box(3.5, 3.5, 7.2, 9.5, 2.5)}${box(13.3, 3.5, 7.2, 5.7, 2.5)}${box(3.5, 15.5, 7.2, 5, 2.2)}${box(13.3, 11.7, 7.2, 8.8, 2.5)}`);
export const PanelLeftClose = /*#__PURE__*/ icon("PanelLeftClose", PANEL, "M9.5 4v16M16 9.5 13.5 12l2.5 2.5");
export const PanelLeftOpen = /*#__PURE__*/ icon("PanelLeftOpen", PANEL, "M9.5 4v16M13.5 9.5 16 12l-2.5 2.5");
export const PanelRight = /*#__PURE__*/ icon("PanelRight", PANEL, "M14.5 4v16");
export const AppWindow = /*#__PURE__*/ icon("AppWindow", PANEL, `M3.8 9h16.4${dot(7, 6.6)}${dot(9.7, 6.6)}`);
export const TerminalSquare = /*#__PURE__*/ icon("TerminalSquare", PANEL, "m7.5 9 3 3-3 3M12.7 15h3.8");
export const SquareTerminal = TerminalSquare;
export const Monitor = /*#__PURE__*/ icon("Monitor", SCREEN, "M12 16.5v3.5M8 20.5h8");
export const MonitorDown = /*#__PURE__*/ icon("MonitorDown", SCREEN, "M12 16.5v3.5M8 20.5h8M12 7v5.5M9.5 10.2l2.5 2.5 2.5-2.5");
export const Laptop = /*#__PURE__*/ icon("Laptop", box(4.5, 4.5, 15, 11, 3), "M2.5 19h19");
export const Smartphone = /*#__PURE__*/ icon("Smartphone", box(6.5, 2.5, 11, 19, 3.5), "M10.8 18h2.4");
export const Server = /*#__PURE__*/ icon("Server", `${box(3.5, 4, 17, 7, 3)}${box(3.5, 13, 17, 7, 3)}`, `${dot(7.5, 7.5)}${dot(7.5, 16.5)}M12.5 7.5h4M12.5 16.5h4`);
export const Database = /*#__PURE__*/ icon("Database", "M4.5 6.5C4.5 4.7 7.9 3.5 12 3.5s7.5 1.2 7.5 3v11c0 1.8-3.4 3-7.5 3s-7.5-1.2-7.5-3Z", "M4.5 6.5c0 1.8 3.4 3 7.5 3s7.5-1.2 7.5-3M4.5 12c0 1.8 3.4 3 7.5 3s7.5-1.2 7.5-3");
export const Cpu = /*#__PURE__*/ icon("Cpu", box(6, 6, 12, 12, 3.5), "M10 10h4v4h-4ZM9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3");

// ── Lavoro e denaro ──
export const ShoppingCart = /*#__PURE__*/ icon("ShoppingCart", `M6 7h13.3a1.3 1.3 0 0 1 1.3 1.6l-1.2 5a2.5 2.5 0 0 1-2.4 1.9H9.4A2.5 2.5 0 0 1 7 13.6Z${c(9.5, 19.3, 1.4)}${c(16.5, 19.3, 1.4)}`, "M2.8 3.8h1.3A1.5 1.5 0 0 1 5.5 5L6 7");
export const ShoppingBag = /*#__PURE__*/ icon("ShoppingBag", "M7.2 7.5h9.6a2 2 0 0 1 2 1.8l.8 8a3 3 0 0 1-3 3.2H7.4a3 3 0 0 1-3-3.2l.8-8a2 2 0 0 1 2-1.8Z", "M8.5 11V7a3.5 3.5 0 0 1 7 0v4");
export const Package = /*#__PURE__*/ icon("Package", "M10.7 3.5a2.7 2.7 0 0 1 2.6 0l5.3 3A2.7 2.7 0 0 1 20 8.9v6.2a2.7 2.7 0 0 1-1.4 2.4l-5.3 3a2.7 2.7 0 0 1-2.6 0l-5.3-3A2.7 2.7 0 0 1 4 15.1V8.9a2.7 2.7 0 0 1 1.4-2.4Z", "m4.5 7.7 7.5 4.3 7.5-4.3M12 12v8.7M8.2 5l7.6 4.3");
export const CreditCard = /*#__PURE__*/ icon("CreditCard", box(3, 5, 18, 14, 4), "M3.3 10h17.4M7 15h3");
export const Wallet = /*#__PURE__*/ icon("Wallet", "M6.5 6.5H17a3.5 3.5 0 0 1 3.5 3.5v6.5A3.5 3.5 0 0 1 17 20H7a3.5 3.5 0 0 1-3.5-3.5V6.5a2.5 2.5 0 0 1 2.5-2.5h9.5a1.5 1.5 0 0 1 1.5 1.5v1", dot(16, 13.2));
export const Coins = /*#__PURE__*/ icon("Coins", c(9.5, 9.5, 6), "M16.9 9.2a6 6 0 1 1-7.7 7.7M9.5 7v5");
export const Receipt = /*#__PURE__*/ icon("Receipt", "M8 3.5h8a3 3 0 0 1 3 3V20l-2.3-1.5L14.3 20 12 18.5 9.7 20l-2.4-1.5L5 20V6.5a3 3 0 0 1 3-3Z", "M9 8.5h6M9 12.5h4");
export const Briefcase = /*#__PURE__*/ icon("Briefcase", box(3, 7, 18, 13, 4), "M8.5 7V5.5A2 2 0 0 1 10.5 3.5h3a2 2 0 0 1 2 2V7M3.3 12.5c5.5 2.3 11.9 2.3 17.4 0M12 13.3v1.9");
export const BarChart3 = /*#__PURE__*/ icon("BarChart3", `${box(4, 12, 4, 8, 1.6)}${box(10, 4, 4, 16, 1.6)}${box(16, 8.5, 4, 11.5, 1.6)}`);
export const ChartColumn = BarChart3;

// ── Git ──
export const GitBranch = /*#__PURE__*/ icon("GitBranch", `${PR}${c(18, 7, 2.3)}`, "M6 7.8v8.4M18 9.3c0 3.7-3 4.7-6 4.7-3.5 0-6 .5-6 2.2");
export const GitPullRequest = /*#__PURE__*/ icon("GitPullRequest", `${PR}${c(18, 18.5, 2.3)}`, "M6 7.8v8.4M18 16.2V9.5a4 4 0 0 0-4-4h-2M14.3 3 11.8 5.5 14.3 8");
export const GitPullRequestDraft = /*#__PURE__*/ icon("GitPullRequestDraft", `${PR}${c(18, 18.5, 2.3)}`, `M6 7.8v8.4${dot(18, 6)}${dot(18, 11.5)}`);
export const GitPullRequestClosed = /*#__PURE__*/ icon("GitPullRequestClosed", `${PR}${c(18, 18.5, 2.3)}`, "M6 7.8v8.4M18 16.2v-5M15.8 3.3l4.4 4.4M20.2 3.3l-4.4 4.4");
export const GitMerge = /*#__PURE__*/ icon("GitMerge", `${PR}${c(18, 14, 2.3)}`, "M6 7.8v8.4M6 7.8C6 11.8 9.5 14 15.7 14");
export const GitFork = /*#__PURE__*/ icon("GitFork", `${c(6, 5.5, 2.3)}${c(18, 5.5, 2.3)}${c(12, 18.5, 2.3)}`, "M6 7.8V9a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.8M12 12v4.2");
export const GitCommitHorizontal = /*#__PURE__*/ icon("GitCommitHorizontal", c(12, 12, 3.7), "M2.8 12h5.5M15.7 12h5.5");
