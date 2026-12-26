"use client";

/**
 * Popup a schermo intero con la sezione prezzi.
 *
 * Serve a chi è già autenticato: dalla dashboard non passa più dalla landing
 * (la home reindirizza a /dashboard), quindi il "Fai l'upgrade" del menu
 * account apre questo dialog, che rende lo stesso componente della landing
 * (`PricingPlans`). Un'unica sorgente per prezzi, toggle e CTA.
 */

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "@/components/icons";
import { overlay } from "@/lib/motion";
import { PricingPlans } from "./PricingSection";
import { pricingCopy } from "@/lib/i18n/pricing";
import { useLanguage } from "./LanguageProvider";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function PricingDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { dict, locale } = useLanguage();
  const copy = pricingCopy(locale);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Blocco dello scroll della pagina sotto, ripristinato alla chiusura.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Escape chiude; Tab resta dentro il dialog (è a schermo intero, ma il
  // focus non deve finire sul contenuto coperto dietro).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Focus sul pulsante di chiusura all'apertura, e ritorno al trigger alla
  // chiusura: senza, dopo l'Escape il focus restava perso nel body.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(id);
      previous?.focus?.();
    };
  }, [open]);

  const handleBackdrop = useCallback(() => onClose(), [onClose]);

  // `open` è sempre false durante il render sul server (lo stato vive nel
  // client): il portale non viene mai creato fuori dal browser.
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.badge} — ${copy.titleA} ${copy.titleB}`}
          className="fixed inset-0 z-dialog flex flex-col"
        >
          {/* Backdrop: clic fuori chiude. È un bottone solo per il pointer,
              non entra nel tab order (il dialog ha la sua X). */}
          <button
            type="button"
            aria-label={dict.common.close}
            tabIndex={-1}
            onClick={handleBackdrop}
            className="absolute inset-0 cursor-default overlay-mid backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            {...overlay(1, 0.22)}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden surface-base shadow-2xl"
          >
            {/* Barra superiore con la X, fissa sopra il contenuto che scorre */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-content flex justify-end bg-gradient-to-b from-neutral-950 via-neutral-950/80 to-transparent p-3 sm:p-4">
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={dict.common.close}
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                <X size={18} />
              </button>
            </div>

            {/* La sezione prezzi, identica alla landing, dentro lo scroll */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="pt-14">
                <PricingPlans className="pb-16 sm:pb-20" />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
