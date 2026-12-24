import Link from "@/components/LocaleLink";
import type { ReactNode } from "react";

/**
 * Bottone dell'interfaccia.
 *
 * Due varianti: `solid` (azzurro pieno con la costruzione 3D del brand) e
 * `outline` (contorno). Il bottone pieno eredita la grammatica 3D dei badge e
 * delle card: filo di luce in alto, parete estrusa, ombra a contatto.
 */
export default function Button({
  href,
  variant = "solid",
  size = "md",
  className = "",
  children,
  type = "button",
}: {
  /** Se presente rende un link, altrimenti un button. */
  href?: string;
  variant?: "solid" | "outline";
  size?: "md" | "lg";
  className?: string;
  children: ReactNode;
  type?: "button" | "submit";
}) {
  const sizes = {
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-sm",
  };
  const variants = {
    solid:
      "bg-brand-500 text-white shadow-lg shadow-brand-500/20 hover:bg-brand-400 o3d-button",
    outline:
      "border border-line surface-tint text-white hover:surface-tint-soft-hover",
  };
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors duration-200 active:scale-[0.98] disabled:opacity-60 ${sizes[size]} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes}>
      {children}
    </button>
  );
}
