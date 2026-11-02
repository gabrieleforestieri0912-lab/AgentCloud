"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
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
    <div ref={ref} className="relative">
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
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {cartCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 animate-fade-in-up">
          <CartPreview onNavigate={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

