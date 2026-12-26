"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingCart } from "@/components/icons";
import { useCart } from "./CartProvider";
import CartPreview from "./CartPreview";
import { useLanguage } from "./LanguageProvider";

export default function CartButton({ className }: { className?: string }) {
 const { count: cartCount } = useCart();
 const { dict } = useLanguage();
 const [open, setOpen] = useState(false);
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
 if (!open) return;
 const onClick = (e: MouseEvent) => {
 if (ref.current && !ref.current.contains(e.target as Node)) {
 setOpen(false);
 }
 };
 const onKey = (e: KeyboardEvent) => {
 if (e.key === "Escape") setOpen(false);
 };
 document.addEventListener("mousedown", onClick);
 document.addEventListener("keydown", onKey);
 return () => {
 document.removeEventListener("mousedown", onClick);
 document.removeEventListener("keydown", onKey);
 };
 }, [open]);

 return (
 // Sul telefono il pannello si ancora alla barra, non al bottone: altrimenti
 // esce dal bordo sinistro. Vuoto, il carrello lascia posto agli altri menu
 // (si apre comunque da "Menu").
 <div ref={ref} className={`sm:relative ${cartCount === 0 ? "max-sm:hidden" : ""}`}>
 <button
 type="button"
 onClick={() => setOpen((v) => !v)}
 aria-label={dict.navbar.ariaCart}
 aria-expanded={open}
 className={
 className ??
 "relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:text-white"
 }
 >
 <ShoppingCart size={18} strokeWidth={1.75} />
 {cartCount > 0 && (
 <span className="absolute end-0 top-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand-500 px-1 text-[9px] font-semibold leading-none tabular-nums text-fixed-white ring-2 ring-[var(--surface)]">
 {cartCount}
 </span>
 )}
 </button>
 {open && (
 <div className="absolute end-0 top-full z-modal mt-2 w-80 max-sm:w-[calc(100vw-2rem)]">
 <CartPreview onNavigate={() => setOpen(false)} />
 </div>
 )}
 </div>
 );
}

