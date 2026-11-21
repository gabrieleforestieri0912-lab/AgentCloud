"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, MessageSquare } from "lucide-react";
import { useCart } from "./CartProvider";
import { useLanguage } from "./LanguageProvider";
import { useOwned } from "@/hooks/useOwned";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { createClient } from "@/lib/supabase/client";

export default function AddToCartButton({
 slug,
 compact = false,
 className = "",
}: {
 slug: string;
 compact?: boolean;
 className?: string;
}) {
 const { add, isInCart } = useCart();
 const { isOwned } = useOwned();
 const { isAdmin } = useIsAdmin();
 const { dict } = useLanguage();
 const router = useRouter();
 const [loading, setLoading] = useState(false);
 const [done, setDone] = useState(false);
 // Admin: accesso a tutti gli agenti — mostra sempre "Apri in chat",
 // mai il carrello/checkout (Stripe/PayPal solo per utenti normali).
 const owned = isOwned(slug) || isAdmin;
 const inCart = isInCart(slug);

 if (owned) {
 return (
 <Link
 href={`/chat?agent=${slug}`}
 className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 ${className} ${compact ? "!px-3 !py-1.5 !text-xs" : ""}`}
 >
 <MessageSquare size={15} />
 {dict.agentDetail.openInChat}
 </Link>
 );
 }

 async function handle() {
 if (inCart) return;
 // Utenti non loggati: rimanda al login invece di aggiungere al carrello
 // anonimo. Il `next` riporta l'utente alla pagina da cui è partito.
 try {
 const supabase = createClient();
 const { data } = await supabase.auth.getSession();
 if (!data.session) {
 const next =
 typeof window !== "undefined" ? window.location.pathname + window.location.search : "/agents";
 router.push(`/login?next=${encodeURIComponent(next)}`);
 return;
 }
 } catch {
 router.push("/login");
 return;
 }
 setLoading(true);
 const res = await add(slug);
 setLoading(false);
 if (res.ok) {
 setDone(true);
 setTimeout(() => setDone(false), 1800);
 }
 }

 if (inCart) {
 return (
 <span
 className={`inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-300 ${className} ${compact ? "!px-3 !py-1.5 !text-xs" : ""}`}
 >
 <Check size={15} className="text-emerald-400" />
 {dict.cartPage.inCart}
 </span>
 );
 }

 return (
 <button
 onClick={handle}
 disabled={loading}
 className={`group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/25 transition-colors duration-200 hover:shadow-xl hover:shadow-brand-500/30 active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100 ${className} ${compact ? "!px-3 !py-1.5 !text-xs" : ""}`}
 >
 {loading ? (
 <Loader2 size={15} className="animate-spin" />
 ) : done ? (
 <Check size={15} className="text-[var(--ink)]" />
 ) : (
 <ShoppingCart size={15} className="transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0" />
 )}
 {done ? dict.agentDetail.added : dict.agentDetail.addToCart}
 </button>
 );
}
