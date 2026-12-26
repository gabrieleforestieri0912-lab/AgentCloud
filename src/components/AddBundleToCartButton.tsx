"use client";

import { useState } from "react";
import Link from "@/components/LocaleLink";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, MessageSquare } from "@/components/icons";
import { useCart } from "./CartProvider";
import { useLanguage } from "./LanguageProvider";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { createClient } from "@/lib/supabase/client";
import type { BundlePeriod } from "@/lib/bundles";

export default function AddBundleToCartButton({
 bundleSlug,
 period = "monthly",
 className = "",
}: {
 bundleSlug: string;
 period?: BundlePeriod;
 className?: string;
}) {
 const { addBundle, isBundleInCart } = useCart();
 const { dict } = useLanguage();
 const { isAdmin } = useIsAdmin();
 const router = useRouter();

 const [loading, setLoading] = useState(false);
 const [done, setDone] = useState(false);
 const inCart = isBundleInCart(bundleSlug);

 // Admin: accesso a tutti gli agenti — nessun carrello/checkout per i bundle,
 // rimanda diretto alla chat (Stripe/PayPal solo per utenti normali).
 if (isAdmin) {
 return (
 <Link
 href="/chat"
 className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 ${className}`}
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
 typeof window !== "undefined" ? window.location.pathname + window.location.search : "/bundles";
 router.push(`/login?next=${encodeURIComponent(next)}`);
 return;
 }
 } catch {
 router.push("/login");
 return;
 }
 setLoading(true);
 const res = await addBundle(bundleSlug, period);
 setLoading(false);
 if (res.ok) {
 setDone(true);
 setTimeout(() => setDone(false), 1800);
 }
 }

 if (inCart) {
 return (
 <span
 className={`inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-300 ${className}`}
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
 className={`o3d-button group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] disabled:opacity-60 ${className}`}
 >
 {loading ? (
 <Loader2 size={15} className="animate-spin" />
 ) : done ? (
 <Check size={15} className="text-[var(--ink)]" />
 ) : (
 <ShoppingCart size={15} className="transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0" />
 )}
 {done ? dict.agentDetail.added : dict.agentDetail.addBundleToCart}
 </button>
 );
}
