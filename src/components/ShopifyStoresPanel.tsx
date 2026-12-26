"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { storesCopy } from "@/lib/i18n/stores";

/** Negozi collegati: si sceglie quello in uso e, con il piano giusto, se ne aggiungono altri. */
export default function ShopifyStoresPanel({ shops, active, canAdd }: { shops: string[]; active: string; canAdd: boolean }) {
  const { locale } = useLanguage();
  const copy = storesCopy(locale);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function use(shop: string) {
    setBusy(true);
    setError(false);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "agentcloud_active_shop", value: shop }),
      });
      if (!res.ok) throw new Error(String(res.status));
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-line surface-glass-60 p-5 sm:p-6" aria-labelledby="stores-title">
      <h3 id="stores-title" className="text-sm font-bold text-[var(--ink)]">{copy.title}</h3>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.hint}</p>
      <ul className="mt-3 divide-y divide-[var(--line)]">
        {shops.map((shop) => (
          <li key={shop} className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0 truncate font-semibold text-[var(--ink)]">{shop}</span>
            {shop === active ? (
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">{copy.inUse}</span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void use(shop)}
                className="shrink-0 rounded-full border border-line px-3 py-1 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-50"
              >
                {copy.use}
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">{copy.error}</p>}
      {canAdd ? (
        <form action="/api/shopify/install" className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="returnTo" value="/dashboard/connections" />
          <input
            name="shop"
            required
            pattern="[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com"
            placeholder="nome.myshopify.com"
            title="nome.myshopify.com"
            aria-label={copy.address}
            className="min-w-0 flex-1 rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] outline-none focus:border-brand-500 sm:max-w-xs sm:text-sm"
          />
          <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover">
            {copy.connect}
          </button>
        </form>
      ) : (
        <Link href="/plans" className="mt-3 inline-block text-sm font-semibold text-brand-400 hover:underline">
          {copy.upgrade}
        </Link>
      )}
    </section>
  );
}
