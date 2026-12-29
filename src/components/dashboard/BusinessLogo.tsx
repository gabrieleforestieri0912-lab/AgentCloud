"use client";

import { useState } from "react";
import { Globe } from "@/components/icons";
import type { Business } from "@/lib/businesses";

/** Logo del sito dell'attività; finché non arriva, o se manca, il mappamondo come nel browser. */
export default function BusinessLogo({ business }: { business: Business }) {
  // `v` cambia con il sito: la cache del browser non mostra il logo vecchio.
  const src = business.website && `/api/businesses/logo?id=${business.id}&v=${encodeURIComponent(business.website)}`;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = src !== null && loadedSrc === src;
  return (
    <span
      aria-hidden="true"
      className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
        loaded ? "bg-white" : "surface-tint text-[var(--ink-muted)]"
      }`}
    >
      {!loaded && <Globe size={16} />}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- logo di siti terzi, dimensione fissa
        <img
          src={src}
          alt=""
          width={28}
          height={28}
          onLoad={() => setLoadedSrc(src)}
          className={loaded ? "h-full w-full object-contain" : "hidden"}
        />
      )}
    </span>
  );
}
